import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  ChevronRight,
  CodeXml,
  Heart,
  Minus,
  Pause,
  PenLine,
  Play,
  Plus,
  Scan,
  Share2,
  Telescope,
} from 'lucide-react';
import { OrbitStage } from './components/OrbitStage';
import { ObservationPanel, stageTitle } from './components/ObservationPanel';
import { MobileSheet } from './components/MobileSheet';
import { Starfield } from './components/Starfield';
import { VisitCounter } from './components/VisitCounter';
import { FACT_CHECKS } from './data/logs';
import {
  QWEN_BODIES,
  SPEEDS,
  STAGE_IDS,
  STAGE_NODE_MAP,
  isStageId,
  type StageId,
  type Theme,
} from './data/nodes';
import type { LayoutId } from './lib/orbits';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useStageViewport } from './hooks/useStageViewport';

const THEME_KEY = 'llm-cosmos:theme';
const REPO_URL = 'https://github.com/GT-610/llm-cosmos';
const SPONSOR_URL = 'https://gt610.dpdns.org/sponsor/';
const COMPACT_QUERY = '(max-width: 1000px)';

interface ViewState {
  stage: StageId;
  theme: Theme;
}

function isTheme(v: string | null): v is Theme {
  return v === 'observatory' || v === 'paper';
}

function parseHash(): { stage?: StageId; theme?: Theme } {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const stage = params.get('stage');
  const theme = params.get('theme');
  return {
    stage: stage && isStageId(stage) ? stage : undefined,
    theme: isTheme(theme) ? theme : undefined,
  };
}

function readSavedTheme(): Theme | undefined {
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return isTheme(v) ? v : undefined;
  } catch {
    return undefined;
  }
}

function initialView(): ViewState {
  const fromHash = parseHash();
  return {
    stage: fromHash.stage ?? 'here',
    theme: fromHash.theme ?? readSavedTheme() ?? 'observatory',
  };
}

function stageAnnouncement(id: StageId): string {
  if (id === 'here') return '已定位到：你现在处于这里。';
  if (id === 'grok') return '已定位到：Grok观测卫星。';
  if (id.startsWith('qwen-')) {
    const q = QWEN_BODIES.find((b) => b.id === id);
    return `已定位到：千问小行星带 ${q?.label ?? ''}。`;
  }
  const node = STAGE_NODE_MAP.get(id);
  return `已定位到：${node ? `${node.kicker}，${node.label}` : id}。`;
}

function BrandMark() {
  return (
    <svg className="brandmark" viewBox="0 0 48 48" aria-hidden="true">
      <circle className="bm-ring" cx="24" cy="24" r="20.5" />
      <ellipse className="bm-orbit" cx="24" cy="24" rx="23" ry="8.4" transform="rotate(-28 24 24)" />
      <circle className="bm-sun" cx="24" cy="24" r="6.6" />
      <circle className="bm-planet" cx="39.5" cy="11.5" r="3.4" />
      <circle className="bm-planet bm-planet--small" cx="8.5" cy="37.5" r="2" />
    </svg>
  );
}

function fallbackCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const isCompact = useMediaQuery(COMPACT_QUERY);
  const layoutId: LayoutId = isCompact ? 'mobile' : 'desktop';

  const [view, setView] = useState<ViewState>(initialView);
  const [playing, setPlaying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [speed, setSpeed] = useState<number>(1);
  const [factIndex, setFactIndex] = useState<number>(() => Math.floor(Math.random() * FACT_CHECKS.length));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const viewport = useStageViewport(layoutId);
  const { zoom, viewBox, zoomBy, zoomIn, zoomOut, reset, panBy, isZoomed } = viewport;

  /* ---------- URL hash <-> state ---------- */
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('stage', view.stage);
    params.set('theme', view.theme);
    const nextHash = `#${params.toString()}`;
    if (window.location.hash !== nextHash) {
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
      } catch {
        window.location.hash = nextHash;
      }
    }
    try {
      window.localStorage.setItem(THEME_KEY, view.theme);
    } catch {
      /* storage can be blocked by privacy settings */
    }
  }, [view]);

  useEffect(() => {
    const applyHash = () => {
      const fromHash = parseHash();
      setView((v) => ({
        stage: fromHash.stage ?? 'here',
        theme: fromHash.theme ?? v.theme,
      }));
    };
    window.addEventListener('hashchange', applyHash);
    window.addEventListener('popstate', applyHash);
    return () => {
      window.removeEventListener('hashchange', applyHash);
      window.removeEventListener('popstate', applyHash);
    };
  }, []);

  /* ---------- document-level theme ---------- */
  useEffect(() => {
    document.documentElement.dataset.theme = view.theme;
    document.documentElement.style.colorScheme = view.theme === 'paper' ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', view.theme === 'paper' ? '#f2ebdb' : '#050816');
  }, [view.theme]);

  /* ---------- sheet behaviour ---------- */
  useEffect(() => {
    if (!isCompact && sheetOpen) setSheetOpen(false);
  }, [isCompact, sheetOpen]);

  useEffect(() => {
    if (!(isCompact && sheetOpen)) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isCompact, sheetOpen]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        setSheetOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  /* ---------- global space bar = play / pause ---------- */
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code !== 'Space' && ev.key !== ' ') return;
      if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const target = ev.target as Element | null;
      if (target && typeof target.closest === 'function') {
        if (target.closest('button, a, input, textarea, select, [role="button"], [role="dialog"], [contenteditable="true"]')) {
          return;
        }
      }
      ev.preventDefault();
      setPlaying((p) => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ---------- toast ---------- */
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  /* ---------- actions ---------- */
  const rollFact = useCallback(() => {
    setFactIndex((current) => {
      const total = FACT_CHECKS.length;
      if (total <= 1) return current;
      let next = Math.floor(Math.random() * (total - 1));
      if (next >= current) next += 1;
      return next % total;
    });
  }, []);

  const selectStage = useCallback(
    (id: StageId) => {
      setView((v) => (v.stage === id ? v : { ...v, stage: id }));
      if (id === 'grok') rollFact();
      if (isCompact) setSheetOpen(true);
    },
    [isCompact, rollFact],
  );

  const backToHere = useCallback(() => {
    setView((v) => ({ ...v, stage: 'here' }));
    if (isCompact) setSheetOpen(true);
  }, [isCompact]);

  const changeTheme = useCallback((theme: Theme) => {
    setView((v) => (v.theme === theme ? v : { ...v, theme }));
  }, []);

  const share = useCallback(async () => {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#stage=${view.stage}&theme=${view.theme}`;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = fallbackCopy(url);
    setToast(ok ? '分享链接已复制到剪贴板' : '复制失败，请手动复制地址栏链接');
  }, [view]);

  const themeStyle = { '--view-factor': isZoomed ? 1 : 0 } as CSSProperties;
  const announcement =
    view.stage === 'here'
      ? '已定位到：你现在处于这里。正在显示默认观测日志。'
      : stageAnnouncement(view.stage);

  return (
    <div
      className="app"
      data-theme={view.theme}
      data-playing={playing}
      data-stage={view.stage}
      data-speed={speed}
      style={themeStyle}
    >
      <Starfield />

      <header className="topbar">
        <div className="brandlock">
          <BrandMark />
          <div className="brandlock-text">
            <h1 className="brand-title">
              <span className="brand-en">LLM COSMOS</span>
              <span className="brand-cn">AI 大模型天体运行仪</span>
            </h1>
            <p className="brand-tagline">一张会转的 AI 圈梗图 · 16 个观测目标 · 点击天体开始吃瓜</p>
          </div>
        </div>

        <div className="topbar-actions">
          <a
            className="sponsor-pill"
            data-testid="sponsor-topbar"
            href={SPONSOR_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Heart size={13} aria-hidden="true" />
            <span>赞助</span>
          </a>

          <div className="theme-switch" role="group" aria-label="视觉主题">
            <button
              type="button"
              className="theme-option"
              data-testid="theme-observatory"
              aria-pressed={view.theme === 'observatory'}
              aria-label="深空天文台主题"
              onClick={() => changeTheme('observatory')}
            >
              <Telescope size={15} aria-hidden="true" />
              <span className="theme-label-long">深空天文台</span>
              <span className="theme-label-short">深空</span>
            </button>
            <button
              type="button"
              className="theme-option"
              data-testid="theme-paper"
              aria-pressed={view.theme === 'paper'}
              aria-label="原版手绘梗图主题"
              onClick={() => changeTheme('paper')}
            >
              <PenLine size={15} aria-hidden="true" />
              <span className="theme-label-long">原版手绘梗图</span>
              <span className="theme-label-short">手绘</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="stage-column" aria-label="轨道舞台">
          <div className="stage-card">
            <OrbitStage
              layoutId={layoutId}
              theme={view.theme}
              selected={view.stage}
              onSelect={selectStage}
              playing={playing}
              speed={speed}
              viewBox={viewBox}
              zoomed={isZoomed}
              onWheelZoom={zoomBy}
              onPanBy={panBy}
            />
          </div>

          <div className="dock" role="toolbar" aria-label="运行与视野控制">
            <div className="dock-group dock-transport">
              <button
                type="button"
                className="play-button"
                data-testid="play-pause"
                aria-label={playing ? '暂停天体运行' : '播放天体运行'}
                aria-pressed={playing}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              </button>
              <div className="transport-copy">
                <span className="transport-state">{playing ? '运行中' : '已暂停'}</span>
                <span className="transport-hint">
                  <kbd>Space</kbd> 切换
                </span>
              </div>
            </div>

            <div className="dock-group dock-speed" role="group" aria-label="时间流速">
              {SPEEDS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  className="speed-option"
                  data-testid={s.testId}
                  aria-pressed={speed === s.value}
                  aria-label={`${s.label} 速度，${s.sub}`}
                  onClick={() => setSpeed(s.value)}
                >
                  <span className="speed-main">{s.label}</span>
                  <span className="speed-sub">{s.sub}</span>
                </button>
              ))}
            </div>

            <div className="dock-group dock-zoom" role="group" aria-label="视野缩放">
              <button
                type="button"
                className="icon-button"
                data-testid="zoom-out"
                aria-label="缩小视野"
                onClick={zoomOut}
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <output className="zoom-value" data-testid="zoom-value" aria-label="当前缩放百分比">
                {Math.round(zoom * 100)}%
              </output>
              <button
                type="button"
                className="icon-button"
                data-testid="zoom-in"
                aria-label="放大视野"
                onClick={zoomIn}
              >
                <Plus size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button icon-button--reset"
                data-testid="zoom-reset"
                aria-label="重置视野"
                title="重置视野"
                onClick={reset}
              >
                <Scan size={16} aria-hidden="true" />
              </button>
            </div>

            <button type="button" className="share-button" data-testid="share-button" onClick={share}>
              <Share2 size={16} aria-hidden="true" />
              <span>分享这一刻</span>
            </button>
          </div>

          <div className="stage-footnote">
            <span>点击任意天体，读取它的观测日志。</span>
            <span className="footnote-extra">
              放大后拖动画面 · <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + 滚轮缩放
            </span>
          </div>

          <button type="button" className="open-log compact-only" data-testid="open-log" onClick={() => setSheetOpen(true)}>
            <Telescope size={16} aria-hidden="true" />
            <span className="open-log-text">
              查看当前观测日志 <span className="open-log-title">{stageTitle(view.stage)}</span>
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </section>

        {!isCompact && (
          <aside className="sidebar" data-testid="observation-panel" aria-label="天文观测日志">
            <ObservationPanel
              stage={view.stage}
              factIndex={factIndex}
              onRefreshFact={rollFact}
              onBackToHere={backToHere}
            />
            <p className="sidebar-hint">
              观测编号 No.{String(STAGE_IDS.indexOf(view.stage) + 1).padStart(2, '0')} / {STAGE_IDS.length} · 字体与图标
              仅用于玩梗
            </p>
          </aside>
        )}
      </main>

      <footer className="footer">
        <span className="footer-disclaimer">纯属娱乐，不代表对各模型的真实评价</span>
        <div className="footer-meta">
          <VisitCounter />
          <a
            className="footer-link"
            data-testid="repo-link"
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <CodeXml size={12} aria-hidden="true" />
            <span>GitHub 源码</span>
            <span className="sr-only">（在新窗口打开）</span>
          </a>
          <a
            className="footer-link footer-link--sponsor"
            data-testid="sponsor-link"
            href={SPONSOR_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Heart size={11} aria-hidden="true" />
            <span>赞助</span>
            <span className="sr-only">（在新窗口打开）</span>
          </a>
          <span className="footer-brand">LLM COSMOS · MIT · Built with Bun</span>
        </div>
      </footer>

      {isCompact && sheetOpen && (
        <MobileSheet onClose={() => setSheetOpen(false)} labelledBy="log-title">
          <ObservationPanel
            stage={view.stage}
            factIndex={factIndex}
            onRefreshFact={rollFact}
            onBackToHere={backToHere}
            inSheet
            onClose={() => setSheetOpen(false)}
          />
        </MobileSheet>
      )}

      <div className="toast-region" aria-live="polite" role="status">
        {toast && (
          <div className="toast" data-testid="toast">
            {toast}
          </div>
        )}
      </div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      <span className="sr-only" data-layout-marker={layoutId}>
        {layoutId === 'mobile' ? '手机竖屏轨道图' : '桌面轨道图'}
      </span>
    </div>
  );
}
