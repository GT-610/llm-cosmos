import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import {
  COMET_PERIOD,
  QWEN_BODIES,
  STAGE_NODES,
  type StageId,
  type Theme,
} from '../data/nodes';
import {
  LAYOUTS,
  cometPoint,
  cometTailAngle,
  eccentricity,
  ellipsePath,
  ellipsePoint,
  ellipseTangentAngle,
} from '../lib/orbits';
import type { LayoutId } from '../lib/orbits';
import { STAGE_SPECS, type NodeSpot, type StageSpec, pinPositionFor } from '../lib/stageSpec';
import { BrandIcon } from './BrandIcon';

interface OrbitStageProps {
  layoutId: LayoutId;
  theme: Theme;
  selected: StageId;
  onSelect: (id: StageId) => void;
  playing: boolean;
  speed: number;
  /** Current viewBox (zoom + pan aware), computed by the parent. */
  viewBox: string;
  zoomed: boolean;
  onWheelZoom: (direction: number) => void;
  onPanBy: (dx: number, dy: number) => void;
}

function isActivationKey(e: ReactKeyboardEvent): boolean {
  return e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar';
}

/** Highlight the brand token at the start of a line, e.g. GPT / Claude / Gemini / deepseek. */
function lineWithBrandToken(line: string) {
  const m = line.match(/^(GPT|Claude|Gemini|deepseek)/);
  if (!m) return line;
  return (
    <>
      <tspan className="tok">{m[0]}</tspan>
      {line.slice(m[0].length)}
    </>
  );
}

function LabelLines({
  lines,
  x,
  y,
  size,
  lh,
  anchor,
  className,
  highlight = true,
}: {
  lines: string[];
  x: number;
  y: number;
  size: number;
  lh: number;
  anchor: 'start' | 'middle' | 'end';
  className?: string;
  highlight?: boolean;
}) {
  return (
    <text
      className={`node-label${className ? ` ${className}` : ''}`}
      fontSize={size}
      textAnchor={anchor}
      aria-hidden="true"
    >
      {lines.map((line, i) => (
        <tspan key={i} x={x} y={y + i * lh}>
          {highlight ? lineWithBrandToken(line) : line}
        </tspan>
      ))}
    </text>
  );
}

/* ------------------------------------------------------------------ */
/*  Grok satellite — hand-built vector satellite                       */
/* ------------------------------------------------------------------ */

function Satellite(props: { x: number; y: number; layoutId: LayoutId }) {
  const scale = props.layoutId === 'mobile' ? 1.08 : 1;
  return (
    <g transform={`translate(${props.x} ${props.y}) scale(${scale})`}>
      <g className="grok-sat-float">
        <g transform="rotate(-14)">
          <rect className="sat-wing" x="-73" y="-15" width="43" height="30" rx="3.5" />
          <rect className="sat-wing" x="30" y="-15" width="43" height="30" rx="3.5" />
          <g className="sat-grid">
            <line x1="-58.5" y1="-15" x2="-58.5" y2="15" />
            <line x1="-44.5" y1="-15" x2="-44.5" y2="15" />
            <line x1="-73" y1="0" x2="-30" y2="0" />
            <line x1="44.5" y1="-15" x2="44.5" y2="15" />
            <line x1="58.5" y1="-15" x2="58.5" y2="15" />
            <line x1="30" y1="0" x2="73" y2="0" />
          </g>
          <rect className="sat-boom" x="-31" y="-3" width="62" height="6" rx="3" />
          <rect className="sat-body" x="-17" y="-22" width="34" height="44" rx="8" />
          <line className="sat-seam" x1="-17" y1="8" x2="17" y2="8" />
          <circle className="sat-eye" cx="0" cy="-9" r="3.2" />
          <rect className="sat-vent" x="-8" y="14" width="16" height="3" rx="1.5" />
          <line className="sat-stem" x1="0" y1="-22" x2="0" y2="-34" />
          <path className="sat-dish" d="M -15 -40 Q 0 -51 15 -40 Q 0 -28 -15 -40 Z" />
          <circle className="sat-dish-tip" cx="0" cy="-43" r="2" />
        </g>
        <g className="sat-signal">
          <path d="M -18 -50 Q -8 -65 6 -68" />
          <path d="M -28 -44 Q -14 -70 10 -76" />
          <path d="M -38 -38 Q -19 -76 14 -85" />
        </g>
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */

function OrbitStageImpl({
  layoutId,
  theme,
  selected,
  onSelect,
  playing,
  speed,
  viewBox,
  zoomed,
  onWheelZoom,
  onPanBy,
}: OrbitStageProps) {
  const layout = LAYOUTS[layoutId];
  const spec: StageSpec = STAGE_SPECS[layoutId];

  const cometRef = useRef<SVGGElement | null>(null);
  const tailRef = useRef<SVGGElement | null>(null);
  const hudSpeedRef = useRef<HTMLSpanElement | null>(null);
  const hudStatusRef = useRef<HTMLSpanElement | null>(null);
  const mRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const lastHudRef = useRef({ speed: '', status: '' });

  const ecc = eccentricity(layout.outer);
  const periSpeed = Math.sqrt((1 + ecc) / (1 - ecc));
  const apheSpeed = Math.sqrt((1 - ecc) / (1 + ecc));

  const applyComet = useCallback(
    (m: number) => {
      const g = cometRef.current;
      if (!g) return;
      const e = layout.outer;
      const p = cometPoint(e, m);
      const tailDeg = cometTailAngle(e, p.theta);
      g.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
      const t = Math.max(0, Math.min(1, (p.speed - apheSpeed) / (periSpeed - apheSpeed)));
      const sx = 0.55 + 0.72 * t;
      // The tail is drawn towards −x; align −x with the anti-velocity direction.
      tailRef.current?.setAttribute(
        'transform',
        `rotate(${(tailDeg - 180).toFixed(2)}) scale(${sx.toFixed(3)} 1)`,
      );
      if (tailRef.current) tailRef.current.style.opacity = `${(0.52 + 0.48 * t).toFixed(3)}`;
      if (cometRef.current) cometRef.current.style.setProperty('--comet-heat', t.toFixed(3));

      const speedText = `×${p.speed.toFixed(2)}`;
      const statusText = t > 0.8 ? '近日点 · 疾驰' : t < 0.2 ? '远日点 · 慢滑' : '轨道途中 · 巡游';
      if (hudSpeedRef.current && lastHudRef.current.speed !== speedText) {
        hudSpeedRef.current.textContent = speedText;
        lastHudRef.current.speed = speedText;
      }
      if (hudStatusRef.current && lastHudRef.current.status !== statusText) {
        hudStatusRef.current.textContent = statusText;
        lastHudRef.current.status = statusText;
      }
      if (hudStatusRef.current) {
        hudStatusRef.current.dataset.state = t > 0.8 ? 'peri' : t < 0.2 ? 'aphe' : 'cruise';
      }
    },
    [layout.outer, periSpeed, apheSpeed],
  );

  // Repaint the comet whenever geometry changes (layout switch, first render).
  useEffect(() => {
    applyComet(mRef.current);
  }, [applyComet]);

  // The clock: only schedules frames while playing.
  useEffect(() => {
    if (!playing) {
      lastFrameRef.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = Math.min(0.12, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      mRef.current = (mRef.current + dt * speed * ((2 * Math.PI) / COMET_PERIOD)) % (2 * Math.PI);
      applyComet(mRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, applyComet]);

  /* ---------------- pin ---------------- */
  const [pinPos, setPinPos] = useState<{ x: number; y: number }>(() =>
    selected === 'here' ? { x: spec.here.x, y: spec.here.y - 23 } : pinPositionFor(spec, selected),
  );

  useEffect(() => {
    setPinPos(selected === 'here' ? { x: spec.here.x, y: spec.here.y - 23 } : pinPositionFor(spec, selected));
  }, [selected, spec]);

  /* ---------------- pointer pan / ctrl-wheel zoom ---------------- */
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const cbRef = useRef({ onWheelZoom, onPanBy, zoomed, viewBox });
  cbRef.current = { onWheelZoom, onPanBy, zoomed, viewBox };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (ev: WheelEvent) => {
      if (!(ev.ctrlKey || ev.metaKey)) return;
      ev.preventDefault();
      const dir = ev.deltaY < 0 ? 1.15 : 1 / 1.15;
      cbRef.current.onWheelZoom(dir);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const onPointerDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    dragRef.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, moved: false };
  };

  const onPointerMove = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== ev.pointerId) return;
    const dx = ev.clientX - d.x;
    const dy = ev.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      d.moved = true;
      try {
        ev.currentTarget.setPointerCapture(ev.pointerId);
      } catch {
        /* pointer capture is a nice-to-have */
      }
    }
    d.x = ev.clientX;
    d.y = ev.clientY;
    const rect = ev.currentTarget.getBoundingClientRect();
    const [vx, vy, vw, vh] = cbRef.current.viewBox.split(' ').map(Number);
    void vx;
    void vy;
    const kx = vw / rect.width;
    const ky = vh / rect.height;
    cbRef.current.onPanBy(-dx * kx, -dy * ky);
  };

  const endDrag = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== ev.pointerId) return;
    if (d.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
    dragRef.current = null;
    if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
      ev.currentTarget.releasePointerCapture(ev.pointerId);
    }
  };

  const onStageClickCapture = (ev: ReactMouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      ev.stopPropagation();
      ev.preventDefault();
      suppressClickRef.current = false;
    }
  };

  const selectFromKey = (ev: ReactKeyboardEvent<SVGGElement>, id: StageId) => {
    if (isActivationKey(ev)) {
      ev.preventDefault();
      ev.stopPropagation();
      onSelect(id);
    }
  };

  /** Pointer clicks drop focus so the global Space shortcut (play/pause) works right afterwards. */
  const clickNode = (ev: ReactMouseEvent<SVGGElement>, id: StageId) => {
    onSelect(id);
    if (ev.detail > 0) {
      // Drop keyboard focus after pointer selection so Space plays/pauses again.
      const active = document.activeElement as (Element & { blur?: () => void }) | null;
      if (active && typeof active.blur === 'function') active.blur();
    }
  };

  /* ---------------- derived decoration ---------------- */
  const arrows = useMemo(() => {
    const make = (e: typeof layout.inner, angles: number[], size: number) =>
      angles.map((a) => {
        const p = ellipsePoint(e, a);
        const deg = ellipseTangentAngle(e, a);
        return { x: p.x, y: p.y, deg, size };
      });
    return {
      inner: make(layout.inner, spec.arrows.inner, 6),
      mid: make(layout.mid, spec.arrows.mid, 7),
      outer: make(layout.outer, spec.arrows.outer, 8),
    };
  }, [layout, spec]);

  const orbitNodeIds = Object.keys(spec.nodes) as StageId[];
  const nodePadding = layoutId === 'mobile' ? 7 : 5;

  return (
    <div
      ref={viewportRef}
      className={`stage-viewport${zoomed ? ' is-zoomed' : ''}`}
      data-testid="stage-viewport"
      data-layout={layoutId}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={onStageClickCapture}
      style={{ touchAction: zoomed ? 'none' : 'pan-y' }}
    >
      <svg
        className="stage"
        data-theme={theme}
        data-playing={playing}
        data-layout={layoutId}
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={`AI 大模型天体运行仪，${layoutId === 'desktop' ? '桌面' : '手机'}轨道图`}
      >
        <defs>
          <filter id="soft-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="paper-wobble" x="-4%" y="-4%" width="108%" height="108%">
            <feTurbulence type="fractalNoise" baseFrequency="0.009 0.02" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id="orbit-outer" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86a8ff" />
            <stop offset="48%" stopColor="#6fd6ff" />
            <stop offset="100%" stopColor="#b193ff" />
          </linearGradient>
          <linearGradient id="orbit-mid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8fc7ff" />
            <stop offset="100%" stopColor="#b49bff" />
          </linearGradient>
          <linearGradient id="orbit-inner" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d2ddff" />
            <stop offset="100%" stopColor="#93b8ff" />
          </linearGradient>
          <linearGradient id="comet-tail-grad" gradientUnits="userSpaceOnUse" x1="-170" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#5f8bff" stopOpacity="0" />
            <stop offset="35%" stopColor="#6da4ff" stopOpacity="0.42" />
            <stop offset="72%" stopColor="#7cd6ff" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#d7ecff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="comet-tail-core-grad" gradientUnits="userSpaceOnUse" x1="-90" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#bfe6ff" stopOpacity="0" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id="comet-aura-grad">
            <stop offset="0%" stopColor="#eaf6ff" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#8fd2ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#5c7dff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="grok-glow-grad">
            <stop offset="0%" stopColor="#c9b8ff" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#c9b8ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ---------- orbits ---------- */}
        <g className="orbits" filter={theme === 'paper' ? 'url(#paper-wobble)' : undefined}>
          <path className="orbit orbit--outer" d={ellipsePath(layout.outer)} />
          <path className="orbit orbit--mid" d={ellipsePath(layout.mid)} />
          <path className="orbit orbit--inner" d={ellipsePath(layout.inner)} />
        </g>
        <g className="orbit-halos" aria-hidden="true">
          <path className="orbit-halo orbit-halo--outer" d={ellipsePath(layout.outer)} />
          <path className="orbit-halo orbit-halo--mid" d={ellipsePath(layout.mid)} />
          <path className="orbit-halo orbit-halo--inner" d={ellipsePath(layout.inner)} />
        </g>
        <g className="orbit-flows" aria-hidden="true">
          <path className="orbit-flow orbit-flow--outer" d={ellipsePath(layout.outer)} />
          <path className="orbit-flow orbit-flow--mid" d={ellipsePath(layout.mid)} />
          <path className="orbit-flow orbit-flow--inner" d={ellipsePath(layout.inner)} />
        </g>
        <g className="orbit-arrows" aria-hidden="true" filter={theme === 'paper' ? 'url(#paper-wobble)' : undefined}>
          {(['inner', 'mid', 'outer'] as const).map((k) =>
            arrows[k].map((a, i) => (
              <path
                key={`${k}-${i}`}
                className={`orbit-arrow orbit-arrow--${k}`}
                d={`M ${-a.size} ${-a.size * 0.82} Q ${-a.size * 0.1} ${-a.size * 0.1} ${a.size * 0.72} 0 Q ${-a.size * 0.1} ${a.size * 0.1} ${-a.size} ${a.size * 0.82}`}
                transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.deg.toFixed(1)})`}
              />
            )),
          )}
        </g>

        {/* ---------- titles / annotations inside the diagram ---------- */}
        <g className="orbit-title-group" aria-hidden="true">
          <text className="orbit-title" x={spec.spin.x} y={spec.spin.y} textAnchor="middle" fontSize={spec.spin.size}>
            自转
          </text>
          {layoutId === 'desktop' && (
            <text className="orbit-title-sub" x={spec.spin.x} y={spec.spin.y + 29} textAnchor="middle">
              SELF-SPIN
            </text>
          )}
          <g transform={`translate(${spec.revolution.x} ${spec.revolution.y}) rotate(${spec.revolution.rot})`}>
            <text className="orbit-title orbit-title--small" textAnchor="middle" fontSize={spec.revolution.size}>
              公转
            </text>
          </g>
        </g>

        {/* ---------- DeepSeek comet ---------- */}
        <g ref={cometRef} className="comet" data-testid="comet">
          <g className="comet-head">
            <circle className="comet-aura" r="34" fill="url(#comet-aura-grad)" />
            <circle className="comet-core" r="6.4" fill="#ffffff" />
            <path
              className="comet-spike"
              d="M 0 -17 L 1.8 -1.8 L 17 0 L 1.8 1.8 L 0 17 L -1.8 1.8 L -17 0 L -1.8 -1.8 Z"
              fill="#ffffff"
            />
          </g>
          <g ref={tailRef} className="comet-tail">
            <path
              className="comet-tail-main"
              d="M 0 0 C -34 -15 -90 -13 -168 0 C -90 13 -34 15 0 0 Z"
              fill="url(#comet-tail-grad)"
            />
            <path
              className="comet-tail-core"
              d="M 0 0 C -18 -5 -44 -4 -82 0 C -44 4 -18 5 0 0 Z"
              fill="url(#comet-tail-core-grad)"
            />
            <circle className="tail-spark" cx="-36" cy="-11" r="2.2" fill="#cfeaff" opacity=".75" />
            <circle className="tail-spark" cx="-64" cy="7" r="1.5" fill="#cfeaff" opacity=".6" />
            <circle className="tail-spark" cx="-100" cy="-3" r="1.3" fill="#e2d3ff" opacity=".55" />
            <circle className="tail-spark" cx="-126" cy="-6" r="1" fill="#e2d3ff" opacity=".45" />
          </g>
          {theme === 'paper' && <BrandIcon brand="deepseek" size={38} x={-20} y={-22} className="comet-whale" />}
        </g>

        {/* ---------- asteroid belt debris ---------- */}
        <g className="debris" aria-hidden="true">
          {spec.debris.map((d, i) => (
            <circle key={i} className="debris-dot" cx={d.x} cy={d.y} r={d.r} opacity={d.o} />
          ))}
        </g>

        {/* ---------- Qwen asteroid belt ---------- */}
        <g className="qwen-belt">
          <text
            className="belt-title"
            x={spec.beltTitle.x}
            y={spec.beltTitle.y}
            fontSize={spec.beltTitle.size}
            textAnchor="middle"
            aria-hidden="true"
          >
            千问小行星带
          </text>
          {spec.qwen.map((q, i) => {
            const meta = QWEN_BODIES.find((b) => b.id === q.id);
            const isSel = selected === q.id;
            return (
              <g
                key={q.id}
                className={`qwen-item${isSel ? ' is-selected' : ''}`}
                onClick={(ev) => clickNode(ev, q.id)}
                onKeyDown={(ev) => selectFromKey(ev, q.id)}
              >
                {/* Floating visual lives OUTSIDE the button group so its animation never jitters the hit target. */}
                <g
                  className="qwen-float qwen-visual"
                  aria-hidden="true"
                  style={{ '--float-delay': `${(i * 0.9).toFixed(2)}s` } as CSSProperties}
                >
                  <circle className="qwen-glow" r={q.r + 11} />
                  <circle className="node-badge-bg qwen-badge" r={q.r} />
                  <BrandIcon brand="qwen" size={q.r * 1.36} x={-q.r * 0.68} y={-q.r * 0.68} />
                </g>
                {/* The button group holds only the badge-sized hit area: labels are siblings. */}
                <g
                  className="stage-node qwen-node"
                  data-testid={meta?.testId ?? q.id}
                  data-selected={isSel ? 'true' : undefined}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`千问小行星带 ${meta?.size ?? q.id}，查看观测日志`}
                >
                  <circle className="qwen-hit" cx={q.x} cy={q.y} r={q.r + 8} fill="transparent" pointerEvents="all" />
                  <circle className="node-focus-ring" cx={q.x} cy={q.y} r={q.r + nodePadding} />
                </g>
                <text
                  className="node-label qwen-label"
                  x={q.labelX}
                  y={q.labelY}
                  fontSize={q.labelSize}
                  textAnchor={q.labelAnchor ?? 'start'}
                  aria-hidden="true"
                >
                  {meta?.label ?? q.id}
                </text>
              </g>
            );
          })}
        </g>

        {/* ---------- Grok satellite ---------- */}
        {(() => {
          const isSel = selected === 'grok';
          return (
            <g
              className={`grok-item${isSel ? ' is-selected' : ''}`}
              onClick={(ev) => clickNode(ev, 'grok')}
              onKeyDown={(ev) => selectFromKey(ev, 'grok')}
            >
              <g className="grok-visual" aria-hidden="true">
                <circle className="grok-halo" cx={spec.grok.x} cy={spec.grok.y} r={76} fill="url(#grok-glow-grad)" />
                <Satellite x={spec.grok.x} y={spec.grok.y} layoutId={layoutId} />
              </g>
              <g
                className="stage-node grok-node"
                data-testid="grok-satellite"
                data-selected={isSel ? 'true' : undefined}
                role="button"
                tabIndex={0}
                aria-pressed={isSel}
                aria-label="Grok观测卫星 @Grok is this true? 点击接受事实核查"
              >
                <circle className="grok-hit" cx={spec.grok.x} cy={spec.grok.y} r={70} fill="transparent" pointerEvents="all" />
                <circle className="node-focus-ring" cx={spec.grok.x} cy={spec.grok.y} r={66} />
              </g>
              <text
                className="node-label grok-title"
                x={spec.grok.x}
                y={spec.grok.titleY}
                textAnchor="middle"
                fontSize={spec.grok.titleSize}
                aria-hidden="true"
              >
                Grok观测卫星
              </text>
              <text
                className="node-label grok-sub"
                x={spec.grok.x}
                y={spec.grok.subY}
                textAnchor="middle"
                fontSize={spec.grok.subSize}
                aria-hidden="true"
              >
                @Grok is this true?
              </text>
            </g>
          );
        })()}

        {/* ---------- orbit nodes (inner / mid / outer) ---------- */}
        {STAGE_NODES.filter((n) => orbitNodeIds.includes(n.id)).map((node) => {
          const spot: NodeSpot = spec.nodes[node.id];
          if (!spot) return null;
          const isSel = selected === node.id;
          const isDeep = node.accent === 'deepseek';
          const iconSize = isDeep ? spot.r * 1.34 : spot.r * 1.16;
          return (
            <g
              key={node.id}
              className={`node-wrap node-wrap--${node.accent}`}
              onClick={(ev) => clickNode(ev, node.id)}
              onKeyDown={(ev) => selectFromKey(ev, node.id)}
            >
              {/* Button group = badge-sized hit area only, so labels never inflate (or steal) clicks. */}
              <g
                className={`stage-node stage-node--${node.accent}`}
                data-testid={`stage-node-${node.id}`}
                data-selected={isSel ? 'true' : undefined}
                role="button"
                tabIndex={0}
                aria-pressed={isSel}
                aria-label={`${node.kicker}：${node.label}`}
              >
                <circle className="node-glow" cx={spot.x} cy={spot.y} r={spot.r + 16} />
                <circle className="node-badge-bg" cx={spot.x} cy={spot.y} r={spot.r} />
                <BrandIcon
                  brand={node.brand}
                  size={iconSize}
                  x={spot.x - iconSize / 2}
                  y={spot.y - iconSize / 2}
                />
                <circle className="node-focus-ring" cx={spot.x} cy={spot.y} r={spot.r + nodePadding} />
              </g>
              <LabelLines
                lines={spot.lines}
                x={spot.label.x}
                y={spot.label.y}
                size={spot.label.size}
                lh={spot.label.lh}
                anchor={spot.label.anchor}
                className={`node-label--${node.accent} node-label--${node.id}`}
              />
            </g>
          );
        })}

        {/* ---------- "you are here" marker (always at the same point) ---------- */}
        {(() => {
          const isHere = selected === 'here';
          return (
            <g
              className={`here-wrap${isHere ? ' is-here' : ''}`}
              onClick={(ev) => clickNode(ev, 'here')}
              onKeyDown={(ev) => selectFromKey(ev, 'here')}
            >
              {/* Button group = pin/beacon only; the caption is a sibling so the hit box stays small. */}
              <g
                className={`here-anchor${isHere ? ' is-here' : ''}`}
                data-testid="stage-node-here"
                role="button"
                tabIndex={0}
                aria-pressed={isHere}
                aria-label="你现在处于这里，查看观测日志"
                transform={`translate(${spec.here.x} ${spec.here.y})`}
              >
                {isHere ? (
                  <g className="here-pin">
                    <path
                      className="pin-glyph"
                      d="M0 0 C -2.6 -6 -11.5 -13.4 -11.5 -22.6 A 11.5 11.5 0 1 1 11.5 -22.6 C 11.5 -13.4 2.6 -6 0 0 Z"
                      strokeWidth="1.6"
                    />
                    <circle className="pin-hole" cx="0" cy="-22.6" r="4.2" />
                  </g>
                ) : (
                  <g className="here-beacon">
                    <circle className="beacon-ring" r="11" />
                    <circle className="beacon-dot" r="4.2" />
                  </g>
                )}
                <circle className="node-focus-ring" r={30} />
              </g>
              <text
                className="here-label"
                x={spec.hereLabel.x}
                y={spec.hereLabel.y}
                textAnchor={spec.hereLabel.anchor}
                fontSize={spec.hereLabel.size}
                aria-hidden="true"
              >
                你现在处于这里
              </text>
            </g>
          );
        })()}

        {/* ---------- the moving pin: CSS-transform transition between targets ---------- */}
        <g
          ref={undefined}
          className="moving-pin"
          data-testid="pin"
          aria-hidden="true"
          style={{
            transform: `translate(${pinPos.x}px, ${pinPos.y}px)`,
            opacity: selected === 'here' ? 0 : 1,
          }}
        >
          <path
            className="pin-glyph"
            d="M0 26 C -2.8 19 -12 10.5 -12 0 A12 12 0 1 1 12 0 C12 10.5 2.8 19 0 26 Z"
            strokeWidth="1.5"
          />
          <circle className="pin-hole" cx="0" cy="0" r="4.6" />
        </g>
      </svg>

      {/* ---------- in-stage HUD ---------- */}
      <div className="stage-hud" aria-hidden="true">
        <div className="hud-live">
          <span className="hud-dot" />
          LIVE ORBIT FEED
        </div>
        <div className="hud-readout">
          <span className="hud-caption">DEEPSEEK COMET</span>
          <span className="hud-value">
            <span ref={hudSpeedRef} className="hud-speed" data-testid="hud-speed">
              ×1.00
            </span>
            <span className="hud-unit">轨道速度</span>
          </span>
          <span ref={hudStatusRef} className="hud-state" data-state="cruise" data-testid="hud-status">
            轨道途中 · 巡游
          </span>
        </div>
      </div>
      <div className="stage-coords" aria-hidden="true">
        <span>EPOCH 2026.12</span>
        <span className="coords-sep">/</span>
        <span>LLM-01 · {layoutId === 'desktop' ? '1200 × 900' : '720 × 1540'}</span>
      </div>
    </div>
  );
}

export const OrbitStage = memo(OrbitStageImpl);
