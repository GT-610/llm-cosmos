# Third-party notices · 第三方声明

LLM Cosmos is a parody. The names, logos and model names shown in the
instrument belong to their respective owners and are used here for commentary
and humour only. Nothing in this repository implies endorsement by, or an
official connection with, any of those companies.

## Brand marks

The model marks in `src/assets/brands/` come from
[`@lobehub/icons-static-svg`](https://github.com/lobehub/lobe-icons) (v1.107.0),
used under the MIT License — Copyright (c) 2023 LobeHub.

- `openai.svg`, `grok.svg`, `claude.svg`, `deepseek.svg`, `gemini.svg`, `qwen.svg`

OpenAI, ChatGPT, Claude, Anthropic, Gemini, Google, DeepSeek, Qwen, Alibaba,
Grok and xAI are trademarks of their respective owners.
The Qwen mark is lightly recoloured for legibility on the dark sky (the original
royal blue is kept in the hand-drawn theme).

## Fonts (self-hosted, character-sliced subsets)

All four families are licensed under the SIL Open Font License 1.1. They are
bundled locally as four WOFF2 subsets in `src/assets/fonts/` — sliced to the
characters this page uses by `scripts/subset-fonts.ts` (HarfBuzz via
[`subset-font`](https://github.com/papandreou/subset-font), BSD-3-Clause) from the
canonical Google Fonts TTFs in
[google/fonts](https://github.com/google/fonts). The app makes no third-party
font requests at runtime. The subset files remain under the OFL like their
sources.

| Family | Source file | Copyright | Licence |
| --- | --- | --- | --- |
| Space Grotesk Variable | `ofl/spacegrotesk/SpaceGrotesk[wght].ttf` | The Space Grotesk Project Authors | SIL OFL 1.1 |
| JetBrains Mono Variable | `ofl/jetbrainsmono/JetBrainsMono[wght].ttf` | The JetBrains Mono Project Authors | SIL OFL 1.1 |
| Noto Sans SC Variable | `ofl/notosanssc/NotoSansSC[wght].ttf` | The Noto Sans SC Project Authors | SIL OFL 1.1 |
| ZCOOL KuaiLe | `ofl/zcoolkuaile/ZCOOLKuaiLe-Regular.ttf` | Copyright 2018 The ZCOOL KuaiLe Project Authors (https://github.com/googlefonts/zcool-kuaile) | SIL OFL 1.1 |

## Services

| Service | What it does | Notes |
| --- | --- | --- |
| [Vercount](https://vercount.one) ([source](https://github.com/EvanNotFound/vercount), GPL-3.0) | Site-wide page views and unique visitors shown in the footer | We only load their hosted script (`events.vercount.one/js`); no Vercount code is vendored or redistributed here. It sends the referring domain and browser details on each count, is skipped on local/private hosts, and removes itself when blocked. Drop `VisitCounter` to opt out. |

## Libraries

| Library | Licence | Use |
| --- | --- | --- |
| [React](https://react.dev) | MIT | UI runtime |
| [Lucide](https://lucide.dev) (`lucide-react`) | ISC, © Lucide Contributors | UI icons |
| [Vite](https://vite.dev) | MIT | Build tooling |
| [Bun](https://bun.sh) | MIT | Package manager & scripts |
| [Playwright](https://playwright.dev) | Apache-2.0 | End-to-end tests (dev only) |
| [Wrangler](https://developers.cloudflare.com/workers/wrangler/) | MIT | Cloudflare deployment (dev only) |
| [subset-font](https://github.com/papandreou/subset-font) | BSD-3-Clause | Font subsetting script (dev only) |

The full licence texts are shipped inside each package in `node_modules/`.
