[English](README.en-US.md)

# llm-cosmos

**AI 大模型天体运行仪** —— 一张会转的 AI 圈梗图。GPT、Claude、Gemini、DeepSeek、Qwen 和 Grok 观测卫星被装进同一张荒诞星图：自转、公转、小行星带，以及一颗永远在反问的卫星。

![深空天文台 · 桌面端](docs/preview-desktop.png)

> 纯属娱乐，不代表对各模型的真实评价。
>
> 观测日志与 Fact-Check 里引用的 2026 年 12 月圈内新闻、跑分和吐槽，出处与日期都记在 [docs/log-sources.md](docs/log-sources.md)。源码在 [GT-610/llm-cosmos](https://github.com/GT-610/llm-cosmos)。

## 可以玩什么

- **两套主题，一键切换**：默认是深蓝星海、发光轨道和玻璃 HUD 的「深空天文台」；也可以切到暖白纸面、手写字体和手绘抖动线条的「原版手绘梗图」。两套主题都保留品牌色图标。
- **点任意天体，看它的观测日志**：内圈自转、中圈公转、DeepSeek 周期的近日点与远日点、Grok 观测卫星、千问小行星带上的五块碎石，共 16 个目标外加默认的「你现在处于这里」。点中的节点会被图钉盖住，观测侧栏（手机上是底部抽屉）同步更新。
- **Grok 观测卫星**：每点一次都换一条 Fact-Check，侧栏里还可以按「再问一次」。答案每次都不一样，但语气永远那么自信。
- **千问小行星带**：0.8B / 4B / 9B / 27B / 35B-A3B，由小到大斜着排开，各自有自己的日志，还会轻轻漂浮。
- **DeepSeek 周期**：彗星按开普勒方程绕行，近日点加速长尾、远日点减速短尾；左上 HUD 会实时显示「近日点 · 疾驰」或「远日点 · 慢滑」以及当前轨道速度（×2.86 ↔ ×0.35）。
- **暂停、倍速、缩放、平移**：`Space` 暂停/播放；`1×` 正常、`5×` 加速、`100×` 的「AI圈一天人间一年」；缩放按 25% 步进，最大 400%，**只有 `Ctrl` / `⌘` + 滚轮才会缩放**，放大后可以直接拖动画面。
- **把这一刻分享出去**：当前阶段和主题都在 URL hash 里（如 `#stage=inner-top&theme=paper`），复制链接即可复现同一张星图。
- **页脚**：指向 [GitHub 源码](https://github.com/GT-610/llm-cosmos) 的入口，以及一枚由 [Vercount](https://vercount.one) 提供的全站访问量 / 独立访客计数。

## 快速开始

```bash
bun install          # 只需要 Bun，不用 npm / Node
bun run dev          # 开发服务器，默认 http://localhost:5173
bun run build        # 类型检查 + 产物到 dist/
bun run preview      # 本地预览构建产物：http://127.0.0.1:4173
```

仓库把包管理器固定为 Bun（`packageManager: bun@1.4.5`）。

## 操作速查

| 操作 | 方式 |
| --- | --- |
| 选择观测目标 | 点击 / 轻触天体，或聚焦节点后按 `Enter`、`Space` |
| 播放 / 暂停 | 左下角播放键，或页面空白处按 `Space` |
| 时间流速 | `1× 正常` · `5× 加速` · `100× AI圈一天人间一年` |
| 缩放 | `＋` / `－` 按钮、`Ctrl`（`⌘`）+ 滚轮；`重置视野` 回到 100% |
| 平移 | 放大后按住画面拖动 |
| 回到初始位置 | 点「你现在处于这里」，或点观测日志里的「回到『你现在处于这里』」 |
| 关闭手机抽屉 | `Esc`、右上角 × 或点遮罩 |

## 分享链接与状态

- 地址形如 `…/#stage=mid-top&theme=paper`。`stage` 取值为 `here`、`inner-top` 等 17 个观测目标；`theme` 为 `observatory` 或 `paper`。
- 访问时 hash 优先；hash 缺省时才读取 `localStorage` 里记住的上一个主题，再缺省就回到深空主题。
- 状态变化会用 `history.replaceState` 写回 hash，所以直接复制地址栏就是当前视图；「分享这一刻」会把这个地址放进剪贴板（并给出 toast 提示）。
- 截图/无障碍：节点是 `role="button"` + `aria-pressed`，全部可 Tab 聚焦，有可见焦点环；定位变化会写入 `aria-live` 播报区。

## 响应式与动效

- `> 1000px` 用桌面轨道图（1200×900 viewBox）+ 右侧 372px 吸顶日志栏；`≤ 1000px` 换成专门的竖屏轨道图（720×1120 viewBox）和底部抽屉，抽屉打开时锁定页面滚动、关闭后把焦点还给原来的控件。
- 手机上的按钮与输入控件最小 44px，正文不会横向溢出。
- 彗星由 `requestAnimationFrame` + 开普勒方程驱动；**暂停时不再调度帧**，同时 CSS 的轨道流光、卫星信号、千问漂浮也都会停住。
- `prefers-reduced-motion: reduce` 时默认以暂停态载入（仍可手动播放），星点闪烁、抽屉等动画会关闭。

## 赞助

如果这张星图让你笑了一下，可以在这里请作者喝杯咖啡：<https://gt610.dpdns.org/sponsor/>

页脚和顶栏的「♥ 赞助」都指向同一个地址；仓库侧边栏的 **Sponsor** 按钮来自 [.github/FUNDING.yml](.github/FUNDING.yml)。赞助完全自愿，不影响任何功能。

## 页脚与访问统计

页脚右侧有四件东西：Vercount 计数器、GitHub 源码链接、赞助入口、和项目标识。

- 计数器在页面**空闲后**才注入 `https://events.vercount.one/js`，不参与首屏竞争；脚本 8 秒内没有回数字（被广告拦截器、内网 DNS 或离线挡住）就自动隐藏，不会留下一个坏掉的「—」。
- 在 `localhost`、`127.0.0.1`、`.local` 和私有网段下**不会发起请求**：Vercount 按域名计数，本地访问会落到一个公共桶里，显示的数字和本站无关，所以本地直接不显示。
- 它是一个第三方服务：每次计数会向 `events.vercount.one` 发送请求（包含来源域名与浏览器信息，服务方文档提到会做 UA 检测与指纹风控）。不想被统计，用 uBlock 加一条 `||events.vercount.one^` 即可，计数器会自动隐藏，其它功能不受影响。
- 不需要计数时，删掉 [src/components/VisitCounter.tsx](src/components/VisitCounter.tsx) 和 `App.tsx` 里的那一行引用即可。e2e 里该域名被本地桩替代，测试不会打到外网。

## 性能

第一版做出来之后，专门回头做了一轮优化，功能、无障碍与 11 个 e2e 断言都保持不变。下面是同一台机器、同一个本地预览的无缓存 Chrome 对比：

| 项目 | 优化前 | 优化后 |
| --- | --- | --- |
| 冷加载（深空主题）总传输 | ~1.08 MB / 21 个请求 | ~0.44 MB / 7 个请求 |
| 首次字体请求 | 17 个 woff2 / ~902 kB | 3 个 woff2 / ~329 kB（切到手绘再加载 91 kB） |
| CSS（未压缩） | 235 kB（其中 195 kB 是 @font-face） | 40 kB（gzip 9.5 kB） |
| 带 CSS 动画的元素 | 146 个 | 约 38 个 |
| 大面积 `backdrop-filter` / `mix-blend-mode` | 7 处 | 0 |

- **按需字体子集**：`bun run fonts`（[scripts/subset-fonts.ts](scripts/subset-fonts.ts)）收集 `src/**` 与 `index.html` 中实际出现的字符，用 HarfBuzz（[subset-font](https://github.com/papandreou/subset-font)）把 Google Fonts 的原始可变字体切成 4 个 woff2 放进 `src/assets/fonts/`。发版后不再依赖 Fontsource 的三百分块；大改文案后重跑一次即可。
- **玻璃感不一定靠实时模糊**：侧栏、dock、主题切换、打开日志按钮和抽屉遮罩的底色改成不透明的面板色；纸面纹理与星空颗粒这两层全屏 `mix-blend-mode` 直接移除；星空与舞台卡片加上 `contain`，把重绘关在自己的盒子里。
- **只让该动的东西动**：190 颗星里只有约 13 颗在闪，其余保持静态；CSS 动画元素从 146 个降到 38 个；暂停时 rAF 计时器不再调度，CSS 动画停在 `animation-play-state: paused`。
- **React 渲染隔离**：`Starfield`、`OrbitStage`、`ObservationPanel`、`BrandIcon` 都用 `memo` 包住，Toast、日志、抽屉等状态变化不再让整张星图重跑；`aria-live` 播报改成派生值，每次选择少一轮 `setState`。
- 用 `knip` 清了十多个未使用的导出、依赖与死 CSS 规则（如 `THEMES`、`CARDINAL`、`usePrefersReducedMotion`、`BRAND_LABEL`、未用的颜色变体）。

## 测试

```bash
bun run build
bun run preview      # 一个终端；e2e 若发现 4173 已有预览会直接复用
bun run test:e2e     # 11 个 Playwright 用例
bun run screenshots  # 重新生成 docs/ 预览图与 public/og.png（需要预览服务在跑）
bun run fonts        # 文案有大改时，重新生成 4 个字体子集（会下载原始字体到 .cache/）
```

- e2e 覆盖：默认状态、17 个目标各自的日志、图钉移动与 hash 同步、Grok 随机重摇、主题/深链/hashchange/刷新恢复、分享复制、播放暂停与开普勒速度曲线、缩放与 Ctrl+滚轮/拖动平移、键盘与 `aria-live`、手机抽屉与滚动锁、44px 触控目标、reduced motion。
- Playwright 需要的 Chromium 版本若本机没有，`playwright.config.ts` 会自动尝试本机的 Chrome / Edge / Chromium；也可用环境变量 `PW_CHROMIUM_PATH` 指定。

## 部署到 Cloudflare

项目已配好 [Workers Static Assets](wrangler.jsonc)（纯静态、无 Worker 脚本；`not_found_handling: "single-page-application"`）：

```bash
bun run deploy              # build 后用本地 Wrangler 上传
bun run deploy:dry-run      # 只校验配置并打包，不上传
```

也可以走 Cloudflare Pages：构建命令 `bun run build`，输出目录 `dist`；在构建环境里设置 `BUN_VERSION=1.4.5`（或使用支持 Bun 的构建镜像）。

### 线上实例与自定义域名

- 线上地址：<https://llm-cosmos.gt610.dpdns.org/>
- 发布用的共享资源：`dist/`（12 个文件，约 1.3 MB），Wrangler 名称 `llm-cosmos`。

绑定自定义域名（Cloudflare 控制台）：**Workers & Pages → llm-cosmos → Settings → Domains & Routes → Add → Custom domain**，填域名后 Cloudflare 会自动建 DNS 记录和证书。用 Wrangler 的话，可以在 `wrangler.jsonc` 里加：

```jsonc
"routes": [{ "pattern": "cosmos.example.com", "custom_domain": true }]
```

换域名后记得同步改 `.env.production` 里的 `SITE_URL`，或构建时用环境变量覆盖：

```bash
SITE_URL=https://cosmos.example.com bun run build
```

`SITE_URL` 会写进 `<link rel="canonical">`、`og:url`、绝对地址的 `og:image` / `twitter:image`——X、Facebook 这类爬虫不认相对路径；不设置时构建会退回根相对路径并去掉 canonical，避免指向不属于你的域名。

> 如果开了 WAF / 托管质询：真实浏览器能自动过，但 **X、Slack 等链接预览爬虫可能拿到 403**，`og:image` 就不会显示。需要的话给 Worker 路由加一条 Skip 规则，或对该路由放宽 Security Level。

- [Cloudflare Workers · Static Assets 的 SPA 路由](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)
- [Cloudflare Pages · Build image / Bun 版本](https://developers.cloudflare.com/pages/configuration/build-image/)

线上实例已经部署在 Cloudflare Workers，源码仓库是 [GT-610/llm-cosmos](https://github.com/GT-610/llm-cosmos)。

## 项目结构

```text
src/
  data/nodes.ts        17 个观测目标、品牌、轨道阶段、速度预设
  data/logs.ts         17 篇观测日志、15 条 Fact-Check（素材出处见 docs/log-sources.md）
  lib/orbits.ts        桌面/手机两套椭圆几何、开普勒方程、彗尾角度
  lib/stageSpec.ts     每个布局的节点坐标、标签折行、吉克卫星/小行星带参数
  components/          OrbitStage（SVG 星图）、ObservationPanel、MobileSheet、Starfield、VisitCounter 等
  hooks/               useMediaQuery / useStageViewport（viewBox 缩放平移）
  index.css            两套主题的全部样式（纯 CSS）
  assets/fonts/        4 个按字符切片的 WOFF2 子集（bun run fonts 生成）
scripts/screenshots.ts 预览图与 og.png 生成脚本
scripts/subset-fonts.ts 字体子集脚本
tests/cosmos.spec.ts   Playwright 端到端测试
public/                favicon、manifest、robots、og.png、_headers
wrangler.jsonc         Cloudflare Workers Static Assets 配置
```

## 许可

代码以 [MIT](LICENSE) 许可开源，© 2026 GT610。字体（SIL OFL 1.1）、[Lobe Icons](https://github.com/lobehub/lobe-icons)（MIT）等第三方组件的许可与商标说明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

模型名称与商标归各自所有者；本项目是玩梗作品，**纯属娱乐，不代表对各模型的真实评价**。
