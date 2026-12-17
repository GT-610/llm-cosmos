import { memo, useMemo } from 'react';
import type { CSSProperties } from 'react';
import { mulberry32 } from '../lib/stageSpec';

interface StarDot {
  x: number;
  y: number;
  r: number;
  o: number;
  twinkle: boolean;
  delay: number;
  dur: number;
  hue: number;
}

interface Spark {
  x: number;
  y: number;
  s: number;
  delay: number;
}

function buildStars(): { stars: StarDot[]; sparks: Spark[] } {
  const rand = mulberry32(20261216);
  const stars: StarDot[] = [];
  for (let i = 0; i < 190; i++) {
    const depth = rand();
    stars.push({
      x: rand() * 1000,
      y: rand() * 1000,
      r: 0.35 + depth * depth * 1.55,
      o: 0.22 + rand() * 0.62,
      twinkle: rand() > 0.93,
      delay: rand() * 8,
      dur: 3 + rand() * 5,
      hue: rand() > 0.7 ? 1 : 0,
    });
  }
  const sparks: Spark[] = [];
  for (let i = 0; i < 9; i++) {
    sparks.push({
      x: 40 + rand() * 920,
      y: 40 + rand() * 920,
      s: 6 + rand() * 10,
      delay: rand() * 6,
    });
  }
  return { stars, sparks };
}

/** Full-page night sky: deterministic stars, a few sparkles, nebula haze and a faint chart grid. */
function StarfieldImpl() {
  const { stars, sparks } = useMemo(buildStars, []);
  return (
    <div className="starfield" aria-hidden="true">
      <svg className="starfield-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="star-glow">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#9fc4ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        {stars.map((s, i) => (
          <circle
            key={i}
            className={s.twinkle ? 'star star--twinkle' : 'star'}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={s.hue ? '#d7c5ff' : '#eaf2ff'}
            opacity={s.o}
            style={
              {
                '--star-delay': `${s.delay}s`,
                '--star-dur': `${s.dur}s`,
                '--star-o': s.o,
              } as CSSProperties
            }
          />
        ))}
        {sparks.map((s, i) => (
          <g key={i} className="spark" style={{ '--spark-delay': `${s.delay}s` } as CSSProperties}>
            <circle cx={s.x} cy={s.y} r={s.s * 1.7} fill="url(#star-glow)" opacity="0.5" />
            <path
              d={`M ${s.x} ${s.y - s.s} Q ${s.x + s.s * 0.16} ${s.y - s.s * 0.16} ${s.x + s.s} ${s.y} Q ${s.x + s.s * 0.16} ${s.y + s.s * 0.16} ${s.x} ${s.y + s.s} Q ${s.x - s.s * 0.16} ${s.y + s.s * 0.16} ${s.x - s.s} ${s.y} Q ${s.x - s.s * 0.16} ${s.y - s.s * 0.16} ${s.x} ${s.y - s.s} Z`}
              fill="#f4f7ff"
            />
          </g>
        ))}
      </svg>
      <div className="starfield-nebula" />
      <div className="starfield-grid" />
    </div>
  );
}

export const Starfield = memo(StarfieldImpl);
