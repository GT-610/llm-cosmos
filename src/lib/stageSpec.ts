import type { StageId } from '../data/nodes';
import type { LayoutId } from './orbits';

export type LabelAnchor = 'start' | 'middle' | 'end';

export interface NodeSpot {
  x: number;
  y: number;
  r: number;
  lines: string[];
  label: { x: number; y: number; anchor: LabelAnchor; size: number; lh: number };
}

export interface QwenSpot {
  id: StageId;
  x: number;
  y: number;
  r: number;
  labelX: number;
  labelY: number;
  labelSize: number;
  /** Defaults to 'start' (label to the right of the body). */
  labelAnchor?: LabelAnchor;
}

export interface StageSpec {
  nodes: Record<string, NodeSpot>;
  grok: { x: number; y: number; titleY: number; subY: number; titleSize: number; subSize: number };
  qwen: QwenSpot[];
  beltTitle: { x: number; y: number; size: number };
  spin: { x: number; y: number; size: number };
  revolution: { x: number; y: number; size: number; rot: number };
  here: { x: number; y: number };
  hereLabel: { x: number; y: number; anchor: LabelAnchor; size: number };
  arrows: { inner: number[]; mid: number[]; outer: number[] };
  debris: { x: number; y: number; r: number; o: number }[];
}

/** Small deterministic PRNG so the asteroid debris (and stars) never shuffle between renders. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeDebris(
  seed: number,
  from: [number, number],
  to: [number, number],
  count: number,
  spread: number,
): StageSpec['debris'] {
  const rand = mulberry32(seed);
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const out: StageSpec['debris'] = [];
  for (let i = 0; i < count; i++) {
    const t = 0.04 + rand() * 0.86;
    const off = (rand() * 2 - 1) * spread;
    out.push({
      x: from[0] + dx * t + nx * off,
      y: from[1] + dy * t + ny * off,
      r: 1 + rand() * rand() * 3.6,
      o: 0.25 + rand() * 0.5,
    });
  }
  return out;
}

const DEG = Math.PI / 180;

export const STAGE_SPECS: Record<LayoutId, StageSpec> = {
  desktop: {
    nodes: {
      'inner-top': {
        x: 470, y: 400, r: 24,
        lines: ['GPT推出了', '惊艳的新模型'],
        label: { x: 470, y: 338, anchor: 'middle', size: 21, lh: 25 },
      },
      'inner-right': {
        x: 574, y: 490, r: 24,
        lines: ['GPT算力', '顶不住', '开始偷偷', '降智'],
        label: { x: 602, y: 456, anchor: 'start', size: 19.2, lh: 24.5 },
      },
      'inner-bottom': {
        x: 470, y: 580, r: 24,
        lines: ['Claude再次扩大', '断档式领先'],
        label: { x: 470, y: 632, anchor: 'middle', size: 21, lh: 25 },
      },
      'inner-left': {
        x: 366, y: 490, r: 24,
        lines: ['GPT仓促', '更新模型', '引起群嘲'],
        label: { x: 336, y: 466, anchor: 'end', size: 21, lh: 25 },
      },
      'mid-top': {
        x: 470, y: 272, r: 26,
        lines: ['Gemini发布新模型，', '震惊全场'],
        label: { x: 470, y: 209, anchor: 'middle', size: 23.5, lh: 27 },
      },
      'mid-right': {
        x: 740, y: 490, r: 26,
        lines: ['全网高呼谷歌', '终于睡醒了'],
        label: { x: 778, y: 483, anchor: 'start', size: 23.5, lh: 27 },
      },
      'mid-bottom': {
        x: 470, y: 708, r: 26,
        lines: ['Gemini逐渐', '无人问津'],
        label: { x: 470, y: 761, anchor: 'middle', size: 23.5, lh: 27 },
      },
      'mid-left': {
        x: 200, y: 490, r: 26,
        lines: ['全网疑惑', '谷歌到底', '在干什么'],
        label: { x: 234, y: 336, anchor: 'start', size: 23.5, lh: 27 },
      },
      'outer-peri': {
        x: 125, y: 332, r: 30,
        lines: ['deepseek', '重登王座！'],
        label: { x: 190, y: 262, anchor: 'start', size: 28, lh: 31 },
      },
      'outer-aphelion': {
        x: 1075, y: 678, r: 30,
        lines: ['deepseek是区啊！'],
        label: { x: 900, y: 740, anchor: 'middle', size: 27, lh: 34 },
      },
    },
    grok: { x: 818, y: 304, titleY: 386, subY: 412, titleSize: 23.5, subSize: 17 },
    qwen: [
      { id: 'qwen-0.8b', x: 590, y: 782, r: 12, labelX: 610, labelY: 789, labelSize: 19 },
      { id: 'qwen-4b', x: 632, y: 742, r: 15, labelX: 655, labelY: 749, labelSize: 19 },
      { id: 'qwen-9b', x: 676, y: 700, r: 19, labelX: 702, labelY: 707, labelSize: 19 },
      { id: 'qwen-27b', x: 722, y: 655, r: 22, labelX: 751, labelY: 662, labelSize: 19 },
      { id: 'qwen-35b-a3b', x: 780, y: 603, r: 27, labelX: 815, labelY: 610, labelSize: 19 },
    ],
    beltTitle: { x: 800, y: 797, size: 31 },
    spin: { x: 470, y: 506, size: 46 },
    revolution: { x: 654, y: 332, size: 30, rot: 37 },
    here: { x: 470 + 104 * Math.SQRT1_2, y: 490 - 90 * Math.SQRT1_2 },
    hereLabel: { x: 561, y: 410, anchor: 'start', size: 18 },
    arrows: {
      inner: [-45, 45, 135, 225],
      mid: [-45, 45, 135, 225],
      outer: [212, 243, 273, 313, 351].map((d) => d * DEG),
    },
    debris: makeDebris(2031, [575, 792], [790, 592], 34, 20),
  },
  mobile: {
    nodes: {
      'inner-top': {
        x: 360, y: 814, r: 28,
        lines: ['GPT推出了', '惊艳的新模型'],
        label: { x: 360, y: 736, anchor: 'middle', size: 29, lh: 34 },
      },
      'inner-right': {
        x: 452, y: 900, r: 28,
        lines: ['GPT算力', '顶不住', '开始偷偷', '降智'],
        label: { x: 485, y: 880, anchor: 'start', size: 24, lh: 28 },
      },
      'inner-bottom': {
        x: 360, y: 986, r: 28,
        lines: ['Claude再次扩大', '断档式领先'],
        label: { x: 360, y: 1050, anchor: 'middle', size: 29, lh: 34 },
      },
      'inner-left': {
        x: 268, y: 900, r: 28,
        lines: ['GPT仓促', '更新模型', '引起群嘲'],
        label: { x: 235, y: 862, anchor: 'end', size: 25, lh: 27 },
      },
      'mid-top': {
        x: 360, y: 660, r: 30,
        lines: ['Gemini发布新模型，', '震惊全场'],
        label: { x: 360, y: 581, anchor: 'middle', size: 32, lh: 36 },
      },
      'mid-right': {
        x: 614, y: 900, r: 30,
        lines: ['全网高呼', '谷歌终于', '睡醒了'],
        label: { x: 568, y: 1018, anchor: 'middle', size: 29.5, lh: 32 },
      },
      'mid-bottom': {
        x: 360, y: 1140, r: 30,
        lines: ['Gemini逐渐', '无人问津'],
        label: { x: 360, y: 1204, anchor: 'middle', size: 30, lh: 34 },
      },
      'mid-left': {
        x: 100, y: 888, r: 30,
        lines: ['全网疑惑谷歌', '到底在干什么'],
        label: { x: 172, y: 792, anchor: 'middle', size: 30, lh: 34 },
      },
      'outer-peri': {
        x: 360, y: 380, r: 34,
        lines: ['deepseek', '重登王座！'],
        label: { x: 360, y: 452, anchor: 'middle', size: 32, lh: 34 },
      },
      'outer-aphelion': {
        x: 360, y: 1420, r: 34,
        lines: ['deepseek是区啊！'],
        label: { x: 300, y: 1282, anchor: 'middle', size: 30, lh: 36 },
      },
    },
    grok: { x: 548, y: 680, titleY: 808, subY: 842, titleSize: 26, subSize: 18 },
    qwen: [
      { id: 'qwen-0.8b', x: 458, y: 1292, r: 12, labelX: 476, labelY: 1299, labelSize: 25 },
      { id: 'qwen-4b', x: 488, y: 1252, r: 15, labelX: 509, labelY: 1259, labelSize: 25 },
      { id: 'qwen-9b', x: 520, y: 1206, r: 18, labelX: 543, labelY: 1213, labelSize: 25 },
      { id: 'qwen-27b', x: 550, y: 1160, r: 21, labelX: 577, labelY: 1167, labelSize: 25 },
      {
        id: 'qwen-35b-a3b', x: 590, y: 1108, r: 25, labelX: 552, labelY: 1118, labelSize: 25,
        labelAnchor: 'end',
      },
    ],
    beltTitle: { x: 330, y: 1332, size: 34 },
    spin: { x: 360, y: 922, size: 42 },
    revolution: { x: 200, y: 724, size: 32, rot: -27 },
    here: { x: 360 + 96 * Math.SQRT1_2, y: 900 - 86 * Math.SQRT1_2 },
    hereLabel: { x: 404, y: 866, anchor: 'middle', size: 21 },
    arrows: {
      inner: [-45, 45, 135, 225],
      mid: [-45, 45, 135, 225],
      outer: [225, 315, 45, 135].map((d) => d * DEG),
    },
    debris: makeDebris(4107, [455, 1300], [610, 1085], 26, 18),
  },
};

/** Where the moving pin's bulb centre should land for a stage. */
export function pinPositionFor(spec: StageSpec, id: StageId): { x: number; y: number } {
  if (id === 'here') return spec.here;
  if (id === 'grok') return { x: spec.grok.x, y: spec.grok.y };
  const qb = spec.qwen.find((q) => q.id === id);
  if (qb) return { x: qb.x, y: qb.y };
  const n = spec.nodes[id];
  return { x: n.x, y: n.y };
}
