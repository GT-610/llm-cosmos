[中文](README.md)

# llm-cosmos

**An orrery for the AI world** — a spin on the AI-circle meme. GPT, Claude, Gemini, DeepSeek, Qwen and the Grok observation satellite all live on one absurd star chart: self-spin, revolution, an asteroid belt, and a satellite that never stops asking questions.

![Deep-space observatory · desktop](docs/preview-desktop.png)

> Just for fun. Not an actual assessment of any model.
>
> The December 2026 launches, benchmarks and complaints quoted in the logs and fact-checks are dated and linked in [docs/log-sources.md](docs/log-sources.md). Source code lives at [GT-610/llm-cosmos](https://github.com/GT-610/llm-cosmos).

## What you can do

- **Two themes, one click apart.** The default *Deep-space Observatory* has glowing orbits, a night sky and glassy HUD readouts; switch to the *Original Hand-drawn Meme* for warm paper, handwritten type and hand-wobbled ink lines. Brand colours stay put in both.
- **Click any body for its observation log.** Four self-spin stages, four revolution stages, DeepSeek's perihelion and aphelion, the Grok satellite and five Qwen asteroid fragments — 16 targets plus the default "you are here" spot. The chosen node gets covered by a moving pin, and the sidebar (a bottom sheet on phones) updates.
- **Grok observation satellite.** Every tap throws a new Fact-Check; the panel also has "再问一次" (ask again). The verdict changes, the confidence never wavers.
- **Qwen asteroid belt.** 0.8B / 4B / 9B / 27B / 35B-A3B float diagonally, each with its own log and a gentle drift.
- **The DeepSeek comet** follows Kepler's equation: fast with a long tail near perihelion, slow and short near aphelion. A live HUD shows "近日点 · 疾驰" / "远日点 · 慢滑" and the current orbital speed (×2.86 ↔ ×0.35).
- **Play/pause, time warp, zoom, pan.** `Space` toggles playback; `1×`, `5×` and `100×` are the speed presets (`100×` is labelled "AI圈一天人间一年"); zoom up to 400% with **Ctrl/⌘ + wheel only**, and drag once zoomed.
- **Share the moment.** Stage and theme live in the URL hash (e.g. `#stage=inner-top&theme=paper`), so copying the link reproduces the same sky.
- **Footer**: a link to the [source on GitHub](https://github.com/GT-610/llm-cosmos) and a site-wide visit / visitor counter powered by [Vercount](https://vercount.one).

## Quick start

```bash
bun install          # Bun only — no npm / Node needed
bun run dev          # dev server, http://localhost:5173
bun run build        # typecheck + output to dist/
bun run preview      # preview the build at http://127.0.0.1:4173
```

The package manager is pinned to Bun (`packageManager: bun@1.4.5`).

## Controls

| Action | How |
| --- | --- |
| Pick a target | Click / tap a body, or focus a node and press `Enter` / `Space` |
| Play / pause | The play button, or `Space` on the page background |
| Time warp | `1× 正常`, `5× 加速`, `100× AI圈一天人间一年` |
| Zoom | `＋` / `－`, or Ctrl (⌘) + wheel; reset returns to 100% |
| Pan | Drag while zoomed in |
| Back to the start | Click "你现在处于这里" (you are here), or the "back to here" button in the log |
| Close the mobile drawer | `Esc`, the × button, or the backdrop |

## Links and state

- The URL looks like `…/#stage=mid-top&theme=paper`. `stage` is one of 17 targets (`here`, `inner-top`, …); `theme` is `observatory` or `paper`.
- Hash beats everything. Missing hash values fall back to the last theme remembered in `localStorage`, and finally to the deep-space theme.
- Every change is written back to the hash with `history.replaceState`, so the address bar always reflects the view. **Share this moment** copies that URL to the clipboard and raises a toast.
- Accessibility: nodes are `role="button"` with `aria-pressed`, reachable by Tab with a visible focus ring; selection changes are announced through an `aria-live` region.

## Responsive layout and motion

- Above 1000px the app shows the desktop diagram (1200×900 viewBox) plus a sticky 372px log sidebar. At 1000px and below it switches to a dedicated portrait diagram (720×1120 viewBox) and a bottom sheet; while the sheet is open page scrolling is locked, and focus returns to the opener when it closes.
- On phones, buttons and inputs are at least 44px tall, and nothing overflows horizontally.
- The comet is driven by `requestAnimationFrame` and Kepler's equation. **While paused no frames are scheduled**, and the CSS orbit flows, satellite signal and Qwen drift all pause too.
- With `prefers-reduced-motion: reduce` the app loads paused by default (play still works), and twinkling stars / sheet animations are turned off.

## Sponsorship

If this star chart made you smile, you can buy the author a coffee: <https://gt610.dpdns.org/sponsor/>

The "♥ 赞助" entry in the header and the footer both point there; the **Sponsor** button on the repository comes from [.github/FUNDING.yml](.github/FUNDING.yml). Sponsoring is entirely optional and changes nothing about the app.

## Footer and visit counter

The right side of the footer holds four things: the Vercount counter, the GitHub source link, the sponsor entry, and the project stamp.

- The counter injects `https://events.vercount.one/js` only after the page goes **idle**, so it never competes with first paint. If no number arrives within about 8 seconds (ad blocker, private DNS, offline) it removes itself rather than leaving a broken "—".
- On `localhost`, `127.0.0.1`, `.local` and private ranges it **does not fire at all**: Vercount keys counters by hostname, and local traffic lands in a shared bucket whose numbers have nothing to do with your site.
- It is a third-party service: each count sends a request to `events.vercount.one` (including the referring domain and browser details; their docs mention user-agent checks and fingerprint-based abuse control). To opt out, add a uBlock rule for `||events.vercount.one^` — the counter hides itself and nothing else changes.
- To drop counting entirely, delete [src/components/VisitCounter.tsx](src/components/VisitCounter.tsx) and its one usage in `App.tsx`. In e2e the domain is stubbed locally, so tests never touch the network.

## Performance

After the first working version, there was a deliberate optimisation pass — features, accessibility and the 11 e2e cases stayed the same. Same machine, same local preview, uncached Chrome, before → after:

| Metric | Before | After |
| --- | --- | --- |
| Cold-load transfer (deep-space theme) | ~1.08 MB / 21 requests | ~0.44 MB / 7 requests |
| First font requests | 17 woff2 files / ~902 kB | 3 woff2 files / ~329 kB (91 kB more when switching to paper) |
| CSS (uncompressed) | 235 kB (195 kB of it `@font-face`) | 40 kB (gzip 9.5 kB) |
| CSS-animated elements | 146 | about 38 |
| Large `backdrop-filter` / `mix-blend-mode` layers | 7 | 0 |

- **Font subsets on demand**: `bun run fonts` ([scripts/subset-fonts.ts](scripts/subset-fonts.ts)) collects every character actually present in `src/**` and `index.html`, then uses HarfBuzz ([subset-font](https://github.com/papandreou/subset-font)) to slice the original Google Fonts variable fonts into four woff2 files under `src/assets/fonts/`. Fontsource's 300 chunks are gone; re-run after a large copy change.
- **Glass does not need a live blur**: the sidebar, dock, theme switch, open-log button and sheet backdrop now use opaque panel colours; both full-screen `mix-blend-mode` layers (paper grain, starfield grain) were removed; the starfield and the stage card use `contain` so their repaints stay inside their own box.
- **Only animate what must move**: just ~13 of the 190 stars twinkle now, the rest are static; CSS-animated elements dropped from 146 to 38; while paused the rAF clock is not rescheduled and CSS animations sit at `animation-play-state: paused`.
- **React render isolation**: `Starfield`, `OrbitStage`, `ObservationPanel` and `BrandIcon` are memoised, so toast / log / sheet state changes never re-render the whole chart; the `aria-live` announcement is derived instead of stored, saving one `setState` per selection.
- Knip cleaned out a dozen unused exports, dependencies and dead CSS rules (e.g. `THEMES`, `CARDINAL`, `usePrefersReducedMotion`, `BRAND_LABEL`, unused colour variants).

## Tests

```bash
bun run build
bun run preview      # in one terminal; e2e reuses a preview already on 4173
bun run test:e2e     # 11 Playwright cases
bun run screenshots  # regenerate docs/ previews and public/og.png (needs the preview server)
bun run fonts        # rebuild the four font subsets after a big copy change (downloads sources into .cache/)
```

- e2e covers: default state, every target's log, pin movement + hash sync, Grok re-rolls, theme/deep link/hashchange/reload, share copy, play/pause + the Kepler speed curve, zoom with Ctrl+wheel only, drag-pan, keyboard and `aria-live`, the mobile sheet + scroll lock, 44px touch targets and reduced motion.
- If the Chromium revision Playwright expects is missing locally, `playwright.config.ts` falls back to an installed Chrome / Edge / Chromium; set `PW_CHROMIUM_PATH` to force one.

## Deploying to Cloudflare

[Workers Static Assets](wrangler.jsonc) is configured (static only, no Worker script; `not_found_handling: "single-page-application"`):

```bash
bun run deploy              # build, then upload with the local Wrangler CLI
bun run deploy:dry-run      # validate and bundle without uploading
```

Cloudflare Pages works too: build command `bun run build`, output directory `dist`, and `BUN_VERSION=1.4.5` in the build environment.

### Live instance and custom domains

- Live: <https://llm-cosmos.gt610.dpdns.org/>
- Shared assets: `dist/` (12 files, ~1.3 MB); the Wrangler name is `llm-cosmos`.

To bind a custom domain, open **Workers & Pages → llm-cosmos → Settings → Domains & Routes → Add → Custom domain** in the dashboard; Cloudflare creates the DNS record and certificate. With Wrangler, add to `wrangler.jsonc`:

```jsonc
"routes": [{ "pattern": "cosmos.example.com", "custom_domain": true }]
```

After changing domains, update `SITE_URL` in `.env.production`, or override it for one build:

```bash
SITE_URL=https://cosmos.example.com bun run build
```

`SITE_URL` fills `<link rel="canonical">`, `og:url` and absolute `og:image` / `twitter:image` URLs — X and Facebook do not resolve relative paths. Without it the build falls back to root-relative paths and drops the canonical link rather than pointing at a host you do not own.

> If you keep a WAF / managed challenge in front: real browsers pass automatically, but **link-preview crawlers (X, Slack) may receive 403**, which hides `og:image`. Add a Skip rule for the Worker route, or relax the Security Level for it.

- [Cloudflare Workers · Static Assets single-page application routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)
- [Cloudflare Pages · Build image / Bun version](https://developers.cloudflare.com/pages/configuration/build-image/)

The live instance runs on Cloudflare Workers; the source repository is [GT-610/llm-cosmos](https://github.com/GT-610/llm-cosmos).

## Project layout

```text
src/
  data/nodes.ts        17 targets, brands, orbital stages, speed presets
  data/logs.ts         17 observation logs, 15 fact-checks (sources in docs/log-sources.md)
  lib/orbits.ts        desktop / phone ellipse geometry, Kepler solver, tail angle
  lib/stageSpec.ts     per-layout coordinates, label wraps, Grok + Qwen belt specs
  components/          OrbitStage (SVG chart), ObservationPanel, MobileSheet, Starfield, VisitCounter…
  hooks/               useMediaQuery / useStageViewport (viewBox zoom & pan)
  index.css            all styles for both themes (plain CSS)
  assets/fonts/        four character-sliced WOFF2 subsets (built by bun run fonts)
scripts/screenshots.ts preview + og.png generator
scripts/subset-fonts.ts font subsetting script
tests/cosmos.spec.ts   Playwright end-to-end tests
public/                favicon, manifest, robots, og.png, _headers
wrangler.jsonc         Cloudflare Workers Static Assets config
```

## License

Code is released under the [MIT](LICENSE) license, © 2026 GT610. Third-party licences and trademark notes — fonts (SIL OFL 1.1), [Lobe Icons](https://github.com/lobehub/lobe-icons) (MIT) and others — are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Model names and marks belong to their owners. This is a parody project, **just for fun, not an actual assessment of any model**.
