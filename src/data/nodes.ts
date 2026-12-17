export type Brand = 'openai' | 'claude' | 'gemini' | 'deepseek' | 'qwen' | 'grok';

export type Accent = 'here' | 'gpt' | 'claude' | 'gemini' | 'deepseek' | 'qwen' | 'grok';

export type StageId =
  | 'here'
  | 'inner-top'
  | 'inner-right'
  | 'inner-bottom'
  | 'inner-left'
  | 'mid-top'
  | 'mid-right'
  | 'mid-bottom'
  | 'mid-left'
  | 'outer-peri'
  | 'outer-aphelion'
  | 'grok'
  | 'qwen-0.8b'
  | 'qwen-4b'
  | 'qwen-9b'
  | 'qwen-27b'
  | 'qwen-35b-a3b';

export interface StageNode {
  id: StageId;
  /** The exact copy from the original meme. Do not "fix" the wording. */
  label: string;
  /** Line breaks used on the desktop stage. */
  lines: string[];
  brand: Brand;
  accent: Accent;
  /** Which orbit this node belongs to. */
  orbit: 'here' | '自转' | '公转' | 'DeepSeek 周期' | '观测卫星' | '千问小行星带';
  title: string;
  kicker: string;
  testId?: string;
}

export const STAGE_IDS: StageId[] = [
  'here',
  'inner-top',
  'inner-right',
  'inner-bottom',
  'inner-left',
  'mid-top',
  'mid-right',
  'mid-bottom',
  'mid-left',
  'outer-peri',
  'outer-aphelion',
  'grok',
  'qwen-0.8b',
  'qwen-4b',
  'qwen-9b',
  'qwen-27b',
  'qwen-35b-a3b',
];

export const STAGE_NODES: StageNode[] = [
  {
    id: 'inner-top',
    label: 'GPT推出了惊艳的新模型',
    lines: ['GPT推出了', '惊艳的新模型'],
    brand: 'openai',
    accent: 'gpt',
    orbit: '自转',
    kicker: '自转 · 内圈 · 顶部',
    title: 'GPT推出了惊艳的新模型',
  },
  {
    id: 'inner-right',
    label: 'GPT算力顶不住开始偷偷降智',
    lines: ['GPT算力顶不住', '开始偷偷降智'],
    brand: 'openai',
    accent: 'gpt',
    orbit: '自转',
    kicker: '自转 · 内圈 · 右侧',
    title: 'GPT算力顶不住开始偷偷降智',
  },
  {
    id: 'inner-bottom',
    label: 'Claude再次扩大断档式领先',
    lines: ['Claude再次扩大', '断档式领先'],
    brand: 'claude',
    accent: 'claude',
    orbit: '自转',
    kicker: '自转 · 内圈 · 底部',
    title: 'Claude再次扩大断档式领先',
  },
  {
    id: 'inner-left',
    label: 'GPT仓促更新模型引起群嘲',
    lines: ['GPT仓促更新模型', '引起群嘲'],
    brand: 'openai',
    accent: 'gpt',
    orbit: '自转',
    kicker: '自转 · 内圈 · 左侧',
    title: 'GPT仓促更新模型引起群嘲',
  },
  {
    id: 'mid-top',
    label: 'Gemini发布新模型，震惊全场',
    lines: ['Gemini发布新模型，', '震惊全场'],
    brand: 'gemini',
    accent: 'gemini',
    orbit: '公转',
    kicker: '公转 · 中圈 · 顶部',
    title: 'Gemini发布新模型，震惊全场',
  },
  {
    id: 'mid-right',
    label: '全网高呼谷歌终于睡醒了',
    lines: ['全网高呼谷歌', '终于睡醒了'],
    brand: 'gemini',
    accent: 'gemini',
    orbit: '公转',
    kicker: '公转 · 中圈 · 右侧',
    title: '全网高呼谷歌终于睡醒了',
  },
  {
    id: 'mid-bottom',
    label: 'Gemini逐渐无人问津',
    lines: ['Gemini逐渐', '无人问津'],
    brand: 'gemini',
    accent: 'gemini',
    orbit: '公转',
    kicker: '公转 · 中圈 · 底部',
    title: 'Gemini逐渐无人问津',
  },
  {
    id: 'mid-left',
    label: '全网疑惑谷歌到底在干什么',
    lines: ['全网疑惑', '谷歌到底', '在干什么'],
    brand: 'gemini',
    accent: 'gemini',
    orbit: '公转',
    kicker: '公转 · 中圈 · 左侧',
    title: '全网疑惑谷歌到底在干什么',
  },
  {
    id: 'outer-peri',
    label: 'deepseek重登王座！',
    lines: ['deepseek重登王座！'],
    brand: 'deepseek',
    accent: 'deepseek',
    orbit: 'DeepSeek 周期',
    kicker: 'DeepSeek 周期 · 近日点',
    title: 'deepseek重登王座！',
  },
  {
    id: 'outer-aphelion',
    label: 'deepseek是区啊！',
    lines: ['deepseek是区啊！'],
    brand: 'deepseek',
    accent: 'deepseek',
    orbit: 'DeepSeek 周期',
    kicker: 'DeepSeek 周期 · 远日点',
    title: 'deepseek是区啊！',
  },
  {
    id: 'grok',
    label: 'Grok观测卫星',
    lines: ['Grok观测卫星'],
    brand: 'grok',
    accent: 'grok',
    orbit: '观测卫星',
    kicker: '特殊天体 · 观测卫星',
    title: 'Grok观测卫星',
    testId: 'grok-satellite',
  },
];

export interface QwenBody {
  id: StageId;
  size: string;
  label: string;
  testId: string;
}

export const QWEN_BODIES: QwenBody[] = [
  { id: 'qwen-0.8b', size: '0.8B', label: '0.8B', testId: 'qwen-node-0.8b' },
  { id: 'qwen-4b', size: '4B', label: '4B', testId: 'qwen-node-4b' },
  { id: 'qwen-9b', size: '9B', label: '9B', testId: 'qwen-node-9b' },
  { id: 'qwen-27b', size: '27B', label: '27B', testId: 'qwen-node-27b' },
  { id: 'qwen-35b-a3b', size: '35B-A3B', label: '35B-A3B', testId: 'qwen-node-35b-a3b' },
];

export const STAGE_NODE_MAP = new Map<StageId, StageNode>(STAGE_NODES.map((n) => [n.id, n]));

export function isStageId(value: string | null | undefined): value is StageId {
  return !!value && (STAGE_IDS as string[]).includes(value);
}

export const THEMES = ['observatory', 'paper'] as const;
export type Theme = (typeof THEMES)[number];

export const SPEEDS = [
  { value: 1, label: '1×', sub: '正常', testId: 'speed-1' },
  { value: 5, label: '5×', sub: '加速', testId: 'speed-5' },
  { value: 100, label: '100×', sub: 'AI圈一天人间一年', testId: 'speed-100' },
] as const;

/** Mean-anomaly period of the DeepSeek comet at 1× speed, in seconds. */
export const COMET_PERIOD = 88;
