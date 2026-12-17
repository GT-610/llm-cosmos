import { memo } from 'react';
import { BadgeCheck, Info, LocateFixed, RefreshCw, Telescope } from 'lucide-react';
import { FACT_CHECKS, LOGS, OBSERVATION_NOTE } from '../data/logs';
import { QWEN_BODIES, STAGE_IDS, STAGE_NODE_MAP, type Brand, type StageId } from '../data/nodes';
import { BrandIcon } from './BrandIcon';

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function stageBrand(id: StageId): Brand | null {
  if (id === 'here') return null;
  if (id === 'grok') return 'grok';
  if (id.startsWith('qwen-')) return 'qwen';
  return STAGE_NODE_MAP.get(id)?.brand ?? null;
}

export function stageTitle(id: StageId): string {
  if (id === 'here') return '你正处于 AI 圈的风暴眼';
  if (id === 'grok') return 'Grok观测卫星';
  if (id.startsWith('qwen-')) return QWEN_BODIES.find((q) => q.id === id)?.label ?? 'Qwen';
  return STAGE_NODE_MAP.get(id)?.label ?? '';
}

interface ObservationPanelProps {
  stage: StageId;
  factIndex: number;
  onRefreshFact: () => void;
  onBackToHere: () => void;
  /** Rendered inside the mobile bottom sheet (affects paddings only). */
  inSheet?: boolean;
  onClose?: () => void;
}

function ObservationPanelImpl({
  stage,
  factIndex,
  onRefreshFact,
  onBackToHere,
  inSheet = false,
  onClose,
}: ObservationPanelProps) {
  const log = LOGS[stage];
  const brand = stageBrand(stage);
  const index = STAGE_IDS.indexOf(stage);
  const fact = FACT_CHECKS[factIndex % FACT_CHECKS.length];
  const isGrok = stage === 'grok';

  return (
    <article className={`log${inSheet ? ' log--sheet' : ''}`} aria-labelledby="log-title">
      <header className="log-top">
        <span className="log-chip">
          <Telescope size={14} strokeWidth={1.8} aria-hidden="true" />
          天文观测日志
        </span>
        <span className="log-index">
          No. <b>{pad2(index + 1)}</b>
          <span className="log-index-total"> / {pad2(STAGE_IDS.length)}</span>
        </span>
      </header>

      <div className="log-reveal" key={stage}>
        <div className="log-heading">
          {brand ? (
            <span className="log-brandmark" aria-hidden="true">
              <BrandIcon brand={brand} size={26} />
            </span>
          ) : (
            <span className="log-brandmark log-brandmark--you" aria-hidden="true">
              <LocateFixed size={22} strokeWidth={1.9} />
            </span>
          )}
          <div className="log-heading-text">
            <p className="log-kicker">{log.kicker}</p>
            <h2 id="log-title" className="log-title">
              {log.title}
            </h2>
          </div>
        </div>

        <p className="log-lede">{log.lede}</p>
        <p className="log-body">{log.body}</p>

        {isGrok ? (
          <>
            <div className="fact-card" data-testid="fact-card">
              <div className="fact-head">
                <span className="fact-badge">
                  <BadgeCheck size={15} strokeWidth={2} aria-hidden="true" />
                  FACT-CHECK
                </span>
                <span className="fact-q">@Grok is this true?</span>
              </div>
              <p className="fact-verdict">{fact.verdict}</p>
              <p className="fact-body">{fact.body}</p>
              <div className="fact-foot">
                <span className="fact-conf">{fact.confidence}</span>
                <span className="fact-cite">{fact.citation}</span>
              </div>
            </div>
            <button type="button" className="fact-refresh" data-testid="grok-refresh" onClick={onRefreshFact}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>再问一次</span>
              <span className="fact-refresh-note">卫星说它这次一定认真</span>
            </button>
          </>
        ) : (
          <>
            <dl className="log-metrics">
              {log.metrics.map((m) => (
                <div className="log-metric" key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
            <div className="log-tags">
              {log.tags.map((t) => (
                <span className="log-tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
          </>
        )}

        <blockquote className="log-verdict">{log.verdict}</blockquote>

        <p className="log-note">
          <Info size={13} aria-hidden="true" />
          {OBSERVATION_NOTE}
        </p>

        <div className="log-actions">
          {stage !== 'here' && (
            <button type="button" className="log-back" data-testid="back-to-here" onClick={onBackToHere}>
              <LocateFixed size={14} aria-hidden="true" />
              回到「你现在处于这里」
            </button>
          )}
          {inSheet && onClose && (
            <button type="button" className="log-back" onClick={onClose}>
              收起简报
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export const ObservationPanel = memo(ObservationPanelImpl);
