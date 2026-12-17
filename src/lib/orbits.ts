/**
 * Shared orbit math. Desktop uses a 1200 × 900 viewBox, mobile a dedicated
 * 720 × 1540 viewBox with its own (larger) type. Both use clockwise motion:
 * top → right → bottom → left on the inner/middle rings, and
 * perihelion → top → aphelion → bottom on the DeepSeek ellipse.
 */

export interface Ellipse {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** Degrees, clockwise on screen. */
  rot: number;
}

export type LayoutId = 'desktop' | 'mobile';

export interface Layout {
  id: LayoutId;
  viewBox: { w: number; h: number; minX?: number; minY?: number };
  inner: Ellipse;
  mid: Ellipse;
  outer: Ellipse;
  /** Where the pin sits when the user has not selected a node. */
  here: { x: number; y: number };
}

export const LAYOUTS: Record<LayoutId, Layout> = {
  desktop: {
    id: 'desktop',
    viewBox: { w: 1200, h: 900 },
    inner: { cx: 470, cy: 490, rx: 104, ry: 90, rot: 0 },
    mid: { cx: 470, cy: 490, rx: 270, ry: 218, rot: 0 },
    outer: { cx: 600, cy: 505, rx: 505, ry: 315, rot: 20 },
    here: { x: 470 + 104 * Math.SQRT1_2, y: 490 - 90 * Math.SQRT1_2 },
  },
  mobile: {
    id: 'mobile',
    // The portrait drawing is cropped tightly around the diagram (340..1460).
    // The outer orbit is stored as a wide ellipse rotated 90° so rx is always
    // the semi-major axis and Kepler's equation stays well-defined.
    viewBox: { w: 720, h: 1120, minY: 340 },
    inner: { cx: 360, cy: 900, rx: 96, ry: 86, rot: 0 },
    mid: { cx: 360, cy: 900, rx: 250, ry: 240, rot: 0 },
    outer: { cx: 360, cy: 900, rx: 520, ry: 324, rot: 90 },
    here: { x: 360 + 96 * Math.SQRT1_2, y: 900 - 86 * Math.SQRT1_2 },
  },
};

export function ellipsePoint(e: Ellipse, theta: number): { x: number; y: number } {
  const r = (e.rot * Math.PI) / 180;
  const x = e.rx * Math.cos(theta);
  const y = e.ry * Math.sin(theta);
  return {
    x: e.cx + x * Math.cos(r) - y * Math.sin(r),
    y: e.cy + x * Math.sin(r) + y * Math.cos(r),
  };
}

/** SVG path for an ellipse (using two arcs), rotated around its own centre. */
export function ellipsePath(e: Ellipse): string {
  const r = (e.rot * Math.PI) / 180;
  const dx = e.rx * Math.cos(r);
  const dy = e.rx * Math.sin(r);
  return [
    `M ${(e.cx - dx).toFixed(2)} ${(e.cy - dy).toFixed(2)}`,
    `A ${e.rx} ${e.ry} ${e.rot} 1 1 ${(e.cx + dx).toFixed(2)} ${(e.cy + dy).toFixed(2)}`,
    `A ${e.rx} ${e.ry} ${e.rot} 1 1 ${(e.cx - dx).toFixed(2)} ${(e.cy - dy).toFixed(2)}`,
    'Z',
  ].join(' ');
}

export const CARDINAL = {
  top: -Math.PI / 2,
  right: 0,
  bottom: Math.PI / 2,
  left: Math.PI,
} as const;

export const OUTER_PERI_ANGLE = Math.PI;

/** Eccentricity of the DeepSeek ellipse. */
export function eccentricity(e: Ellipse): number {
  return Math.sqrt(1 - (e.ry * e.ry) / (e.rx * e.rx));
}

/** Solve Kepler's equation E − e·sin E = M with Newton–Raphson. */
export function solveKepler(M: number, e: number): number {
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 10; i++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    const d = f / fp;
    E -= d;
    if (Math.abs(d) < 1e-10) break;
  }
  return E;
}

/**
 * DeepSeek comet position at mean anomaly M. The perihelion is on the left
 * (theta = π), the aphelion on the right. Increasing M moves the comet
 * left → top → right → bottom, i.e. clockwise on screen.
 */
export function cometPoint(
  e: Ellipse,
  M: number,
): { x: number; y: number; theta: number; speed: number } {
  const ecc = eccentricity(e);
  const E = solveKepler(M, ecc);
  const theta = OUTER_PERI_ANGLE + E;
  const p = ellipsePoint(e, theta);
  const speed = (1 + ecc * Math.cos(E)) / Math.sqrt(1 - ecc * ecc);
  return { ...p, theta, speed };
}

/** Reverse tangent direction at theta for the comet tail (screen space, degrees). */
export function cometTailAngle(e: Ellipse, theta: number): number {
  const r = (e.rot * Math.PI) / 180;
  const dx = -e.rx * Math.sin(theta);
  const dy = e.ry * Math.cos(theta);
  const x = dx * Math.cos(r) - dy * Math.sin(r);
  const y = dx * Math.sin(r) + dy * Math.cos(r);
  return Math.atan2(-y, -x) * (180 / Math.PI);
}

export function polarToPercent(layout: Layout, p: { x: number; y: number }) {
  return { left: `${(p.x / layout.viewBox.w) * 100}%`, top: `${(p.y / layout.viewBox.h) * 100}%` };
}

export const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

/** Screen-space tangent direction (degrees) of an ellipse at parameter theta. */
export function ellipseTangentAngle(e: Ellipse, theta: number): number {
  const r = (e.rot * Math.PI) / 180;
  const dx = -e.rx * Math.sin(theta);
  const dy = e.ry * Math.cos(theta);
  const x = dx * Math.cos(r) - dy * Math.sin(r);
  const y = dx * Math.sin(r) + dy * Math.cos(r);
  return Math.atan2(y, x) * (180 / Math.PI);
}
