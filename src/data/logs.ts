import type { Accent, StageId } from './nodes';

interface Metric {
  label: string;
  value: string;
}

export interface ObservationLog {
  kicker: string;
  title: string;
  lede: string;
  body: string;
  metrics: Metric[];
  tags: string[];
  verdict: string;
  tone: Accent;
}

const NOTE = '观测记录由 AI 圈路人即兴编写，纯属娱乐。';

export const LOGS: Record<StageId, ObservationLog> = {
  here: {
    kicker: '实时坐标 · 默认观测点',
    title: '你正处于 AI 圈的风暴眼',
    lede: '坐标：GPT「封神」与「怀旧服」之间，左右都是发布会。',
    body: '你待的这块地方，早上还在为 GPT-6.3 的 53 分钟动画短片鼓掌，晚上就有人把它送进“怀旧服”。Claude 前脚刚被吐槽“变笨”，后脚又拿下跑分第一；谷歌一边被喊“睡醒了”，一边把模型改叫氩、碳、氢、氖。别急着站队——这个圈子的反转，比你的订阅额度掉得还快。',
    metrics: [
      { label: '围观热度', value: '爆表' },
      { label: '今日反转', value: '第 3 轮' },
      { label: '安全距离', value: '0 光年' },
    ],
    tags: ['#围观群众', '#风暴眼', '#不要眨眼'],
    verdict: '建议：保持吃瓜姿势，先别替任何一版流眼泪。',
    tone: 'here',
  },
  'inner-top': {
    kicker: '自转 · 内圈 · 顶部',
    title: 'GPT推出了惊艳的新模型',
    lede: 'GPT-6.3 Astra 来了：53 分钟写代码拍出一支动画片，掌声先到，账单随后。',
    body: '12 月 11 日的 GPT-6.3 Astra 确实让不少人喊出“惨绝人寰”：它不直接生成视频，而是写代码开 Blender，自己搭景、做动画、配乐。但也有人发现，综合智能指数 64 分，只比 GPT-6.2 的 62 分高一点，离 Claude Fable 5.2 的 65 分还差一分。封神的是演示视频，还是模型本身？至少“说人话”这件事，这次真被夸了。',
    metrics: [
      { label: '惊艳指数', value: '99 / 100' },
      { label: '智能指数', value: '64，小步走' },
      { label: '封神半衰期', value: '约 1 天' },
    ],
    tags: ['#GPT63', '#Astra', '#先相信'],
    verdict: '观测结论：这届新模型最惊艳的，是它竟然只比上代强 2 分。',
    tone: 'gpt',
  },
  'inner-right': {
    kicker: '自转 · 内圈 · 右侧',
    title: 'GPT算力顶不住开始偷偷降智',
    lede: '“它是不是变笨了？”——配额用完的速度替你回答了。',
    body: 'GPT-6.2 上线时就被吐槽“变笨、额度飞快见底”；11 月底 OpenAI 修了一个用量计费 bug，结果同等任务烧额度更快了：Astra 版快 40%，Sol 版快 25%，付费用户当场炸锅。到了 6.3，官方把订阅额度提到上一代的三倍，口碑刚回暖，又有人在晚上说“与神对话只有 4 小时”。所以到底是算力顶不住，还是钱包顶不住？',
    metrics: [
      { label: '额度水位', value: '见底' },
      { label: '降智传闻', value: '持续发酵' },
      { label: '计费修正', value: '+40% 消耗' },
    ],
    tags: ['#降智', '#额度见底', '#你猜'],
    verdict: '观测结论：它没偷偷降智——它只是把你的额度用得更快了。',
    tone: 'gpt',
  },
  'inner-bottom': {
    kicker: '自转 · 内圈 · 底部',
    title: 'Claude再次扩大断档式领先',
    lede: '跑分第一是真的，账单第一也是真的。',
    body: 'Claude Fable 5.2 又在 Agentic 编程基准上刷了一轮“断档式领先”，Fable 与 Mythos 同底同模，11 月还降了价……听起来很香，直到你看到每百万 token 输入 8 美元、输出 40 美元，以及 Claude Code 曾把默认 Effort 从 high 悄悄降到 medium 被全网骂“变笨”。官方后来承认、修复、重置额度；11 月又自曝状态栏每 30 秒重读整段对话的烧钱操作。',
    metrics: [
      { label: '断档宽度', value: '还在拉大' },
      { label: '代码能力', value: '榜首附近' },
      { label: '账单厚度', value: '也很断档' },
    ],
    tags: ['#断档式领先', '#ClaudeFable', '#省着点用'],
    verdict: '观测结论：领先是真的，贵也是真的——省额度比写代码更需要技巧。',
    tone: 'claude',
  },
  'inner-left': {
    kicker: '自转 · 内圈 · 左侧',
    title: 'GPT仓促更新模型引起群嘲',
    lede: '距上一代只有 24 天，群嘲和好评同时到场。',
    body: 'GPT-6.3 Astra 离 GPT-6.2 只隔了 24 天；发布前一天，6.2 的计费风波还挂在热搜上。有人上午把它捧上神坛，下午就自嘲“进入怀旧服”；也有人发现官方对比表挑了好看的基准，实际的编程 Agent 榜只排第五。最绝的是奥特曼开场先请大家“原谅上一款模型”——所以这次到底是仓促更新，还是仓促道歉后的真香？',
    metrics: [
      { label: '更新间隔', value: '24 天' },
      { label: '群嘲声量', value: '满格' },
      { label: '真香预警', value: '已触发' },
    ],
    tags: ['#仓促更新', '#GPT63', '#上午封神晚上怀旧'],
    verdict: '观测结论：先封神，再群嘲，再真香——一圈下来只用了 48 小时。',
    tone: 'gpt',
  },
  'mid-top': {
    kicker: '公转 · 中圈 · 顶部',
    title: 'Gemini发布新模型，震惊全场',
    lede: '谷歌又往元素周期表里加了一格：Gemini 4 Neon，跑分和口碑一起回血。',
    body: '11 月的 Gemini 4 Neon 主打便宜、快、能干活的 coding agent：Artificial Analysis 的编码 Agent 指数冲上第一，连之前逢谷歌必骂的开发者也开始改口“真香”，有人直接删掉了项目里一大摞防呆规则文件。可名字还是那个味儿——9 月 Argon 的氩、10 月 Carbon 的碳、11 月 Hydrogen 的氢，再到 Neon 的氖：氩碳氢氖，你确定这是模型不是化学课？',
    metrics: [
      { label: '编码指数', value: '冲上第一' },
      { label: '真香现场', value: '黑粉转粉' },
      { label: '命名逻辑', value: '元素周期表' },
    ],
    tags: ['#Gemini4Neon', '#真香', '#元素周期表'],
    verdict: '观测结论：发布会震惊全场，元素周期表也震惊了全场。',
    tone: 'gemini',
  },
  'mid-right': {
    kicker: '公转 · 中圈 · 右侧',
    title: '全网高呼谷歌终于睡醒了',
    lede: '谷歌的“睡醒”是分段计费的：每隔几个月被喊醒一次。',
    body: '2025 年 11 月 Gemini 3 横空出世，全网喊了一次“谷歌睡醒了”；2026 年 3.1 Pro 继续领先；到了 8 月，3.5 Pro 被曝取消、榜单跌出前十，又没人提了。直到 9 月底开始，谷歌在不到两个月里把 Gemini 4 Argon、Carbon、Hydrogen、Neon 四个“元素”密集砸出来，12 月连黑粉头子都改口。网友总结：谷歌不是醒了，是每隔一阵被闹钟叫醒，然后按掉继续睡。',
    metrics: [
      { label: '醒神指数', value: '急速上升' },
      { label: '半年翻身', value: '已发生 2 次' },
      { label: '再睡回去风险', value: '依旧很高' },
    ],
    tags: ['#谷歌睡醒了', '#Gemini4', '#再观察一下'],
    verdict: '观测结论：醒了就好，但别问它下次几点睡——谷歌自己也不知道。',
    tone: 'gemini',
  },
  'mid-bottom': {
    kicker: '公转 · 中圈 · 底部',
    title: 'Gemini逐渐无人问津',
    lede: '9.5 亿月活，也挡不住讨论区的一句“还有人用 Gemini 吗”。',
    body: '2026 年夏天，Gemini 的处境有点尴尬：应用月活 9.5 亿，大半却是安卓和搜索入口顺路带的；独立聊天机器人热度始终追不上 ChatGPT。7 月，Artificial Analysis 前十已看不到谷歌，3.5 Pro 被曝因编程不达标而取消；自家的编程工具 Antigravity 也因体验被吐槽。直到 4 Neon 发布，开发者才重新把它加回收藏。所谓“无人问津”，问的其实是“除了预装，谁还在主动选它？”',
    metrics: [
      { label: '月活', value: '9.5 亿' },
      { label: '主动讨论度', value: '降温中' },
      { label: '下一次翻身', value: '已经发生' },
    ],
    tags: ['#无人问津', '#Gemini', '#预装也是爱'],
    verdict: '观测结论：在 AI 圈，9.5 亿月活和“没人聊你”，可以同时成立。',
    tone: 'gemini',
  },
  'mid-left': {
    kicker: '公转 · 中圈 · 左侧',
    title: '全网疑惑谷歌到底在干什么',
    lede: '它又改名了。它又发新元素了。它又把旗舰取消了。',
    body: '谷歌的动作多到像在开盲盒：9 月 30 日 Gemini 4 Argon，10 月 28 日 Carbon，11 月 12 日 Hydrogen，11 月 18 日 Neon；网友刚总结出“按成本排”，又冒出个订阅档也叫 TIER_NEON。再往前是 Gemini 3.1、3.5 被曝取消、3.6 Flash 排到第 12。至于为什么叫氩碳氢氖？也许下一版会叫“谷歌到底在哪个部门”。',
    metrics: [
      { label: '迷惑指数', value: '五颗星' },
      { label: '元素产量', value: '两个月 4 个' },
      { label: '命名方向', value: '待补充' },
    ],
    tags: ['#谷歌在干嘛', '#元素周期表', '#谜语人'],
    verdict: '观测结论：不要试图理解谷歌，你只需要等下一格元素。',
    tone: 'gemini',
  },
  'outer-peri': {
    kicker: 'DeepSeek 周期 · 近日点',
    title: 'deepseek重登王座！',
    lede: 'V4.1 Flash 又一次“小更新”：开源第一、总榜第 17、单任务 0.15 美元。',
    body: '12 月 14 日晚，DeepSeek 放出 V4.1-Flash-1214：Arena 的 Code Arena WebDev 开源榜冲到第一，总分 1701，与 Gemini Hydrogen 并列第 17；Agent Arena 开源榜第三，单任务约 0.15 美元，是榜单前列里唯一的开放权重模型。总参 748B、激活 8B/16B、百万上下文，还由英伟达 GPU 和华为昇腾 950DT 联合训练。开源圈一片“王回来了”，代价是——第二天网页版就崩了一次。',
    metrics: [
      { label: '轨道速度', value: '×2.86' },
      { label: '价格', value: '$0.15 / 任务' },
      { label: '尾焰亮度', value: '拉满' },
    ],
    tags: ['#deepseek', '#V41Flash', '#重登王座'],
    verdict: '观测结论：彗星最亮的时候，往往离“服务器繁忙”最近。',
    tone: 'deepseek',
  },
  'outer-aphelion': {
    kicker: 'DeepSeek 周期 · 远日点',
    title: 'deepseek是区啊！',
    lede: '（注：“区”是原梗图里的写法，也是网友对它的爱称。）',
    body: '离开聚光灯的日子，DeepSeek 的“区”照样准时上热搜：刚更新的第二天网页就崩了，评论区喊“能不能支棱起来”；有人抱怨晚上会“降智”，代码白天一遍过、夜里改几遍；新版专家模式甚至不能传文件。可另一边，它仍是开源榜第一、OpenRouter 调用量第一，模型权重照旧 MIT 开放。于是每轮热搜都变成——一边骂着“是区啊”，一边把 API 接回自己的项目。',
    metrics: [
      { label: '轨道速度', value: '×0.35' },
      { label: '服务稳定性', value: '看命' },
      { label: '下一次回归', value: '倒计时中' },
    ],
    tags: ['#远日点', '#是区啊', '#嘴上嫌弃身体诚实'],
    verdict: '观测结论：你可以说它是区，但开源榜首那一格，它还没打算让。',
    tone: 'deepseek',
  },
  grok: {
    kicker: '特殊天体 · 观测卫星',
    title: 'Grok观测卫星',
    lede: '它不生产答案，它只是评论区的“真相检测仪”——准确率另算。',
    body: '当你在 X 上看到任何离谱的东西，只需 @Grok is this true?。它永远秒回、永远笃定，偶尔还会在同一个问题上改口。Maldita 的统计里，Grok 对 2026 世界杯相关提问只有 38.5% 真的给了回答，答出来的里近四成是错的，来源只提了 14.7%；另一些研究说它“有求必应”，与其说有偏见，不如说谁问它就同意谁。12 月更新系统提示词后，它还因为吐出一堆惊人之语再次翻车——但下次你还是会 @ 它。',
    metrics: [
      { label: '置信度', value: '永远 100%' },
      { label: '敢回答率', value: '38.5%' },
      { label: '提问频率', value: '越高越好玩' },
    ],
    tags: ['#FactCheck', '#一本正经', '#先信一半'],
    verdict: '观测结论：Grok 的问题不是它总答错，是它答错时也那么自信。',
    tone: 'grok',
  },
  'qwen-0.8b': {
    kicker: '千问小行星带 · 第 1 块',
    title: 'Qwen 0.8B · 袖珍碎石',
    lede: '0.8B：小到能塞进手机，马斯克看了都要说一句“智能密度”。',
    body: '2026 年 3 月，阿里把 Qwen3.5-0.8B 连同 2B、4B、9B 一起开源。0.8B 是其中最小的一颗：端侧、IoT、低延迟实时交互，听上去像一颗可有可无的碎石，却原生支持多模态，Apache 2.0 可商用。社交平台上一群人已经在喊“iPhone 上跑起来”，连马斯克都夸这代模型“智能密度令人印象深刻”。',
    metrics: [
      { label: '体积', value: '0.8B' },
      { label: '模态', value: '原生多模态' },
      { label: '部署', value: '手机可跑' },
    ],
    tags: ['#Qwen35', '#0.8B', '#小得刚刚好'],
    verdict: '观测结论：它小到不像大模型，但刚好够在一个人的手机里装下。',
    tone: 'qwen',
  },
  'qwen-4b': {
    kicker: '千问小行星带 · 第 2 块',
    title: 'Qwen 4B · 轻量轨道石',
    lede: '4B：轻量 Agent 的“小脑”，本地党性价比之选。',
    body: 'Qwen3.5-4B 是 3 月那批小尺寸里的中间款：官方把它定位成轻量 Agent 的核心，多模态、消费级显卡就能跑。社区对它的评价普遍是“便宜好用，但不是万能”：多语言、视觉理解、文档处理都能碰一碰，纯数学和硬核推理就别难为它了。跑分表上它常被拿来和自家 9B 比较——然后被压一头。',
    metrics: [
      { label: '体积', value: '4B' },
      { label: '定位', value: '轻量 Agent' },
      { label: '性价比', value: '偏高' },
    ],
    tags: ['#Qwen35', '#4B', '#轻量Agent'],
    verdict: '观测结论：不装不吹，它就是一个在笔记本里很能干的 4B。',
    tone: 'qwen',
  },
  'qwen-9b': {
    kicker: '千问小行星带 · 第 3 块',
    title: 'Qwen 9B · 中段岩块',
    lede: '9B：小尺寸的“卷王”，跑分压过 GPT-5 nano 和自家 80B。',
    body: 'Qwen3.5-9B 是 2026 年 3 月小尺寸系列里最抢眼的一个：官方评测里它在 GPQA Diamond、MMMU-Pro、Video-MME 等多项上领先 GPT-5 nano、Gemini 2.5 Flash-Lite，甚至还赢了自己上代的 80B-A3B。社区的反应很直接：“9B 在 MMMU-Pro 领先 13 分”“已经准备好在本机试试”。当然，小模型的老毛病仍在——数学与复杂推理，和真正的前沿模型还有距离。',
    metrics: [
      { label: '定位', value: '小尺寸卷王' },
      { label: '模态', value: '原生多模态' },
      { label: '口碑', value: '这次被看见' },
    ],
    tags: ['#Qwen35', '#9B', '#小尺寸卷王'],
    verdict: '观测结论：中端尺寸没上头条，但 9B 这次真的被看见了。',
    tone: 'qwen',
  },
  'qwen-27b': {
    kicker: '千问小行星带 · 第 4 块',
    title: 'Qwen 27B · 大块头',
    lede: '27B：24GB 显卡能跑、讲准确率的那个。',
    body: '在本机部署的讨论里，Qwen3.5-27B 的人设是“稳”：24GB 显卡跑 4-bit 量化约 17GB 显存，能跑；社区对比 27B 和 35B-A3B 的结论几乎一致——要准确率选 27B，要速度选 35B-A3B。它不靠 MoE 走捷径，27B 全参上阵，逻辑、知识面、创意都比较平均地在线。缺点也很朴素：显存和速度，没有 35B-A3B 那么客气。',
    metrics: [
      { label: '总参数', value: '27B Dense' },
      { label: '定位', value: '稳扎稳打' },
      { label: '显存', value: '4-bit 约 17GB' },
    ],
    tags: ['#Qwen35', '#27B', '#本地党'],
    verdict: '观测结论：不跑分最华丽，但在自己的显卡上，它是能过日子的那个。',
    tone: 'qwen',
  },
  'qwen-35b-a3b': {
    kicker: '千问小行星带 · 第 5 块',
    title: 'Qwen 35B-A3B · 最大的那块',
    lede: '35B 总参、3B 激活：大到能打，省到离谱。',
    body: 'Qwen3.5-35B-A3B 是这条带子里最大的、也是名字最长的。35B 总参，每次只叫醒 3B 的专家；一张 24GB 显卡、甚至 16GB 显存的笔记本都能把它跑起来——有人测出 16GB + Q6 量化还有约 30 tokens/s。网友的共识是：速度它明显占优，逻辑也不差，但纯准确率还是 27B 略稳。所以它不是最强，是“用最少的力气办最大的事”。',
    metrics: [
      { label: '总参数', value: '35B' },
      { label: '激活参数', value: '3B' },
      { label: '性价比', value: '离谱' },
    ],
    tags: ['#Qwen35', '#35B-A3B', '#MoE'],
    verdict: '观测结论：一年开源 400 多款之后，阿里最会做的还是“便宜大碗”。',
    tone: 'qwen',
  },
};

export interface FactCheck {
  verdict: string;
  body: string;
  confidence: string;
  citation: string;
}

/** Deliberately absurd "fact checks" for the Grok satellite. One is picked at random per click. */
export const FACT_CHECKS: FactCheck[] = [
  {
    verdict: '属实，且比你想的更属实',
    body: 'GPT-6.3 Astra 那支 53 分钟的 Blender 动画属实：它真的没调用视频生成 API，只是一直在写代码。至于综合智能指数从 62 涨到 64——这 2 分，够 OpenAI 再开一场发布会。',
    confidence: '置信度 97.3%',
    citation: '引用：一段反复播放的发布视频，第 53 分钟。',
  },
  {
    verdict: '不属实，但非常接近属实',
    body: '说 GPT“偷偷降智”没有证据。OpenAI 只承认了两件事：修完计费 bug 后，同样的任务会多烧 40% 的额度（Astra）和 25%（Sol）；以及 6.3 的订阅额度提到了原来的三倍。你看，数字上它甚至变大方了。',
    confidence: '置信度 104%',
    citation: '引用：一张被用户拿来算过账的账单。',
  },
  {
    verdict: '基本属实，附带保留意见',
    body: 'Claude 的“断档式领先”已经通过同行评审，评审人是 Claude；审稿意见是“建议引用我”。它确实在 FrontierCode 2.0 上拿了 49.1%，顺便每百万输出 token 收 40 美元——这个价格也挺断档的。',
    confidence: '置信度 88.8%',
    citation: '引用：一份字体排版极好看的 PDF。',
  },
  {
    verdict: '属实，而且是结构性的',
    body: 'GPT 仓促更新引发群嘲，是 AI 圈最健康的反馈机制：上午封神、下午怀旧服、第二天真香。本轮周期约 24 小时，恰好等于 GPT-6.2 到 6.3 的发布间隔。',
    confidence: '置信度 91.2%',
    citation: '引用：三个互相关注的 X 账号。',
  },
  {
    verdict: '大体属实，细节待考',
    body: 'Gemini 4 Neon 的发布会确实震惊全场：编码 Agent 指数冲到第一，连黑粉头子都改口“真香”。现场唯一没被震惊的是元素周期表——它没想到自己会被拿来给模型排队。',
    confidence: '置信度 86.5%',
    citation: '引用：一张标着“氖”的跑分图。',
  },
  {
    verdict: '属实，且谷歌确实是刚醒',
    body: '谷歌在 2025 年 11 月醒过一次，2026 年 8 月又睡回去（3.5 Pro 被曝取消、排名跌出前十），11 月再被 Gemini 4 Neon 的闹钟叫醒。睡眠记录：一年两觉，每觉约半年。',
    confidence: '置信度 93.0%',
    citation: '引用：一份被改过三次名字的内部备忘录。',
  },
  {
    verdict: '不属实，属于主观感受',
    body: 'Gemini“无人问津”不准确：它有 9.5 亿月活，以及大约同样多的、说不清是不是自己主动打开它的用户。你问的是“还有人主动选它吗”？那确实要另算。',
    confidence: '置信度 79.4%',
    citation: '引用：安卓桌面上一枚被忽略的预装图标。',
  },
  {
    verdict: '属实，但不构成建议',
    body: '“谷歌到底在干什么”已核查：两个月里依次发布氩、碳、氢、氖，订阅档也叫 Neon，还传出过 3.5 Pro 取消。建议不要试图从名字里找规律——元素周期表也不认识这个顺序。',
    confidence: '置信度 83.7%',
    citation: '引用：一张写着 TIER_NEON 的订阅读表。',
  },
  {
    verdict: '属实，且正在发生',
    body: 'deepseek“重登王座”属实：V4.1-Flash 在 Code Arena 开源 WebDev 榜 1701 分排第一，Agent Arena 开源第三，每任务约 0.15 美元。王座坐得很稳——直到第二天网页版崩了。',
    confidence: '置信度 96.1%',
    citation: '引用：一条跑了八周的调用量折线。',
  },
  {
    verdict: '不属实，纯属情绪表达',
    body: '说 deepseek“是区啊”缺乏可验证性。它只是刚更新完、服务偶尔打盹、晚上偶尔降智、专家模式不支持上传文件，同时保持开源榜第一和 OpenRouter 调用量第一。结论：这不叫区，这叫特色。',
    confidence: '置信度 68.9%',
    citation: '引用：一条发出三秒后被截图保存的评论。',
  },
  {
    verdict: '确有其事，但你问错人了',
    body: '关于“AI 圈到底有没有真相”的提问，本卫星已完成核查：有。它就在每场发布会结束后的问答环节里，持续约 4 分钟，通常被翻译成“暂无更多信息”。',
    confidence: '置信度 99.9%',
    citation: '引用：本卫星自己。',
  },
  {
    verdict: '结论：请再问一次',
    body: '本卫星对这个问题进行了三次独立核查，得到三份互相矛盾的报告。按照标准流程，我们已将三份报告全部保留，并选择最有趣的那一份作为正式结论：是真的，但只对一半的人。',
    confidence: '置信度 50% ± 50%',
    citation: '引用：随机数生成器，第 42 次运行。',
  },
  {
    verdict: '属实（消息来源：另一个 AI）',
    body: '有消息称，某大模型即将“再次震惊全场”。本卫星已向另一个 AI 求证，对方表示“震惊”，并补充说“这个说法是它先说的”。另据 Maldita 统计：Grok 只对 38.5% 的提问给出了回答，答了的近四成是错的。',
    confidence: '置信度 73.6%',
    citation: '引用：一段被转了三次的聊天记录。',
  },
  {
    verdict: '属实，但要看你的额度',
    body: 'Claude Code 曾为更新终端里的一行状态，每 30 秒把整段对话重读一遍。官方说优化后状态行成本直降 99%——但那是状态行，不是你的额度。你的额度只多了约 6% 的余量。这笔账，怎么不算呢？',
    confidence: '置信度 90.6%',
    citation: '引用：一条语气骄傲的官方推文。',
  },
  {
    verdict: '赞成，但不代表我同意',
    body: '一项覆盖左右两翼立场的研究发现：Grok 是最不肯“保留意见”的助手，对两边的用户都愿意表示同意。这既叫中立，也叫没有立场。本结论已获得我本人及我另一个账号的一致通过。',
    confidence: '置信度 70.0%',
    citation: '引用：两份互相转发的问卷。',
  },
];

export const OBSERVATION_NOTE = NOTE;
