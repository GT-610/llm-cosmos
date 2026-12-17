import { useEffect, useRef, useState } from 'react';
import { Eye } from 'lucide-react';

/**
 * Third-party visitor counter (Vercount, https://vercount.one).
 *
 * Vercount finds the elements below by id and overwrites their text with the
 * current numbers, so the ids are part of its public contract and cannot be
 * renamed. The script is injected once the page is idle: it is pure decoration
 * and must never compete with the first paint.
 *
 * Everything is best effort — if the request is blocked (ad blocker, offline,
 * privacy DNS) the counter removes itself instead of showing a broken "—".
 */

const SCRIPT_SRC = 'https://events.vercount.one/js';
const SCRIPT_FLAG = 'data-vercount';
const POLL_INTERVAL = 700;
const POLL_TRIES = 14;

type Status = 'pending' | 'ready' | 'unavailable';

/**
 * Vercount scopes counters by hostname. On localhost / private addresses it
 * falls back to a shared bucket, which reports numbers that have nothing to do
 * with this site — so we simply do not ask in those environments.
 */
function isCountableHost(host: string): boolean {
  if (!host) return false;
  if (host === 'localhost' || host.endsWith('.local')) return false;
  if (host.startsWith('127.') || host === '::1' || host === '[::1]') return false;
  if (/^(10|192\.168)\./.test(host)) return false;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return false;
  if (/^169\.254\./.test(host)) return false;
  return true;
}

function scheduleIdle(task: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(task, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, 1200);
  return () => window.clearTimeout(id);
}

export function VisitCounter() {
  const [status, setStatus] = useState<Status>('pending');
  const hostRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!isCountableHost(window.location.hostname)) {
      setStatus('unavailable');
      return;
    }

    let cancelled = false;
    let pollTimer = 0;
    let tries = 0;

    const read = () =>
      (hostRef.current?.querySelector('#vercount_value_site_pv')?.textContent ?? '').trim();

    const poll = () => {
      if (cancelled) return;
      if (/^\d[\d,.\s]*$/.test(read())) {
        setStatus('ready');
        return;
      }
      if (++tries >= POLL_TRIES) {
        setStatus('unavailable');
        return;
      }
      pollTimer = window.setTimeout(poll, POLL_INTERVAL);
    };

    const cancelIdle = scheduleIdle(() => {
      if (cancelled) return;
      if (!document.querySelector(`script[${SCRIPT_FLAG}]`)) {
        const script = document.createElement('script');
        script.src = SCRIPT_SRC;
        script.async = true;
        script.setAttribute(SCRIPT_FLAG, '');
        script.addEventListener('error', () => {
          if (!cancelled) setStatus('unavailable');
        });
        document.head.appendChild(script);
      }
      poll();
    });

    return () => {
      cancelled = true;
      cancelIdle();
      window.clearTimeout(pollTimer);
    };
  }, []);

  if (status === 'unavailable') return null;

  return (
    <span
      ref={hostRef}
      className="visit-counter"
      data-testid="visit-counter"
      data-state={status}
      title="全站访问量 · 独立访客（Vercount 提供）"
    >
      <Eye size={11} aria-hidden="true" />
      <span className="visit-item">
        <span className="visit-label">访问</span>
        <b id="vercount_value_site_pv" className="visit-value">
          —
        </b>
      </span>
      <span className="visit-sep" aria-hidden="true">
        ·
      </span>
      <span className="visit-item">
        <span className="visit-label">访客</span>
        <b id="vercount_value_site_uv" className="visit-value">
          —
        </b>
      </span>
      <span className="sr-only">数据由第三方服务 Vercount 统计</span>
    </span>
  );
}
