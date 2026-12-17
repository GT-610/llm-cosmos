/**
 * Generates the README previews (docs/*.png) and the 1200×630 social card (public/og.png).
 *
 *   1. bun run build
 *   2. bun run preview        # or rely on an already running preview at BASE_URL
 *   3. bun run screenshots
 *
 * The script uses a locally installed Chrome/Edge if Playwright's bundled
 * Chromium revision is not present (set PW_CHROMIUM_PATH to override).
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Page } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/';
const ROOT = path.resolve(import.meta.dir, '..');
const DOCS = path.join(ROOT, 'docs');
const PUBLIC = path.join(ROOT, 'public');

const candidates = [
  process.env.PW_CHROMIUM_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  `${process.env.HOME ?? ''}/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter((p): p is string => Boolean(p));

const executablePath = candidates.find((p) => fs.existsSync(p));

async function settleFonts(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
}

/** Wait until the DeepSeek comet is near perihelion (bright tail, fast HUD). */
async function waitForPerihelion(page: Page) {
  await page.waitForFunction(
    () => {
      const el = document.querySelector('[data-testid="hud-status"]');
      return !!el && (el.textContent ?? '').includes('近日点');
    },
    undefined,
    { timeout: 30_000 },
  );
  await page.waitForTimeout(120);
}

async function takePreviews(browser: import('@playwright/test').Browser) {
  fs.mkdirSync(DOCS, { recursive: true });

  // ---- desktop, deep-space observatory ----
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const dpage = await desktop.newPage();
  await dpage.goto(BASE, { waitUntil: 'networkidle' });
  await settleFonts(dpage);
  await waitForPerihelion(dpage);
  await dpage.screenshot({ path: path.join(DOCS, 'preview-desktop.png') });

  // Capture just the stage card for the social card composition.
  const stageShot = await dpage.locator('.stage-card').screenshot();

  // ---- desktop, hand-drawn original ----
  await dpage.goto(`${BASE}#stage=here&theme=paper`, { waitUntil: 'networkidle' });
  await settleFonts(dpage);
  await waitForPerihelion(dpage);
  await dpage.screenshot({ path: path.join(DOCS, 'preview-paper.png') });
  await desktop.close();

  // ---- phone, observatory (full page, retina) ----
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mpage = await phone.newPage();
  await mpage.goto(BASE, { waitUntil: 'networkidle' });
  await settleFonts(mpage);
  await waitForPerihelion(mpage);
  await mpage.screenshot({ path: path.join(DOCS, 'preview-mobile.png'), fullPage: true });

  // ---- phone, paper, with a bottom sheet open ----
  await mpage.goto(`${BASE}#stage=here&theme=paper`, { waitUntil: 'networkidle' });
  await settleFonts(mpage);
  await mpage.getByTestId('stage-node-outer-aphelion').click();
  await mpage.getByTestId('observation-drawer').waitFor();
  await mpage.waitForTimeout(450);
  await mpage.screenshot({ path: path.join(DOCS, 'preview-mobile-paper.png') });
  await phone.close();

  return stageShot;
}

async function makeSocialCard(browser: import('@playwright/test').Browser, stageShot: Buffer) {
  const cover = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const page = await cover.newPage();
  const shot = `data:image/png;base64,${stageShot.toString('base64')}`;

  const starDots = [
    'radial-gradient(1.5px 1.5px at 18% 22%, rgba(255,255,255,.8), transparent 100%)',
    'radial-gradient(1px 1px at 42% 12%, rgba(205,225,255,.7), transparent 100%)',
    'radial-gradient(1.3px 1.3px at 72% 30%, rgba(255,255,255,.55), transparent 100%)',
    'radial-gradient(1px 1px at 58% 78%, rgba(210,215,255,.55), transparent 100%)',
    'radial-gradient(1.2px 1.2px at 86% 82%, rgba(255,255,255,.5), transparent 100%)',
    'radial-gradient(1px 1px at 10% 70%, rgba(190,215,255,.6), transparent 100%)',
    'radial-gradient(1px 1px at 30% 48%, rgba(255,255,255,.4), transparent 100%)',
    'radial-gradient(1.4px 1.4px at 90% 54%, rgba(210,200,255,.5), transparent 100%)',
  ].join(',');

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; width: 1200px; height: 630px; overflow: hidden; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif;
    color: #eef3ff;
    background:
      radial-gradient(ellipse 70% 90% at 8% 0%, rgba(64, 100, 255, 0.42), transparent 60%),
      radial-gradient(ellipse 60% 80% at 92% 14%, rgba(150, 92, 255, 0.32), transparent 62%),
      radial-gradient(ellipse 70% 70% at 50% 116%, rgba(25, 160, 220, 0.26), transparent 62%),
      #050816;
  }
  .og { position: relative; width: 1200px; height: 630px; overflow: hidden; }
  .stars { position: absolute; inset: 0; background-image: ${starDots}; }
  .left { position: absolute; left: 62px; top: 70px; width: 540px; z-index: 2; }
  .eyebrow { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 14px; letter-spacing: .3em; color: #8fb6ff; }
  h1 { margin: 16px 0 0; font-size: 74px; line-height: .98; letter-spacing: .015em; font-weight: 800;
       background: linear-gradient(94deg, #ffffff 8%, #a8ceff 55%, #cdb3ff 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .sub { margin: 18px 0 0; font-size: 33px; font-weight: 600; letter-spacing: .06em; color: #e6eeff; }
  .desc { margin: 20px 0 0; font-size: 18px; line-height: 1.75; color: #a9b9d8; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 26px; }
  .chip { padding: 7px 13px; border-radius: 999px; border: 1px solid rgba(130,160,255,.32); background: rgba(120,150,255,.10);
          font-size: 14px; color: #cfdcff; letter-spacing: .02em; }
  .foot { position: absolute; left: 62px; bottom: 38px; font-family: ui-monospace, Menlo, monospace; font-size: 12px; letter-spacing: .1em; color: #7185ad; z-index: 2; }
  .right { position: absolute; right: -92px; top: 64px; width: 730px; transform: rotate(-5deg); z-index: 1; }
  .right img { display: block; width: 100%; border-radius: 26px; border: 1px solid rgba(140,170,255,.3); box-shadow: 0 40px 90px rgba(0, 0, 0, .65); }
  .glow { position: absolute; right: 110px; top: -120px; width: 460px; height: 460px; border-radius: 50%; background: rgba(110,140,255,.22); filter: blur(80px); }
</style>
</head>
<body>
  <div class="og">
    <div class="stars"></div>
    <div class="glow"></div>
    <div class="right"><img src="${shot}" alt="LLM Cosmos 深空天文台界面" /></div>
    <div class="left">
      <div class="eyebrow">A REVOLVING MAP OF THE AI UNIVERSE</div>
      <h1>LLM<br/>COSMOS</h1>
      <div class="sub">AI 大模型天体运行仪</div>
      <p class="desc">一张会转的 AI 圈梗图。<br/>自转、公转、千问小行星带，<br/>还有一颗永远在反问的 Grok 观测卫星。</p>
      <div class="chips"><span class="chip">17 个观测目标</span><span class="chip">深空天文台</span><span class="chip">原版手绘梗图</span><span class="chip">可分享坐标</span></div>
    </div>
    <div class="foot">纯属娱乐，不代表对各模型的真实评价 · MIT · Built with Bun</div>
  </div>
</body>
</html>`;

  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(PUBLIC, 'og.png') });
  await cover.close();
}

const browser = await chromium.launch({
  headless: true,
  ...(executablePath ? { executablePath } : {}),
});
try {
  const stageShot = await takePreviews(browser);
  await makeSocialCard(browser, stageShot);
  console.log('Wrote docs/preview-desktop.png, docs/preview-paper.png, docs/preview-mobile.png, docs/preview-mobile-paper.png and public/og.png');
} finally {
  await browser.close();
}
