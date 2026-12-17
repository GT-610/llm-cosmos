import { expect, test, type Page } from '@playwright/test';
import { FACT_CHECKS, LOGS } from '../src/data/logs';
import { STAGE_IDS, SPEEDS } from '../src/data/nodes';

/**
 * Keep the suite hermetic: the footer counter talks to events.vercount.one, so
 * every test answers that request locally instead of hitting the network.
 */
test.beforeEach(async ({ page }) => {
  await page.route('**/events.vercount.one/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/javascript',
      body: '/* vercount stubbed in e2e */',
    }),
  );
});

/** Collect console errors and page errors for the lifetime of a test. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

async function hashParams(page: Page): Promise<URLSearchParams> {
  return new URLSearchParams(new URL(page.url()).hash.replace(/^#/, ''));
}

const QWEN_IDS = [
  'qwen-0.8b',
  'qwen-4b',
  'qwen-9b',
  'qwen-27b',
  'qwen-node-35b-a3b'.replace('qwen-node-', 'qwen-node-'),
];
void QWEN_IDS;

const QWEN_TEST_IDS = ['qwen-node-0.8b', 'qwen-node-4b', 'qwen-node-9b', 'qwen-node-27b', 'qwen-node-35b-a3b'];

test.describe('LLM Cosmos · desktop', () => {
  test('defaults to the observatory, the here log, and every original target', async ({ page }) => {
    const errors = watchErrors(page);
    const vercountRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('events.vercount.one')) vercountRequests.push(req.url());
    });
    await page.goto('/');
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'observatory');
    await expect.poll(async () => (await hashParams(page)).get('stage')).toBe('here');
    await expect.poll(async () => (await hashParams(page)).get('theme')).toBe('observatory');

    await expect(page).toHaveTitle(/LLM Cosmos/);
    await expect(page.locator('h1')).toContainText('LLM COSMOS');
    await expect(page.locator('h1')).toContainText('AI 大模型天体运行仪');
    await expect(page.getByTestId('stage-node-here')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.log-title')).toHaveText(LOGS.here.title);
    await expect(page.getByTestId('observation-panel')).toBeVisible();

    // 4 inner + 4 mid + 2 outer + here; one Grok satellite; five Qwen asteroids.
    await expect(page.locator('[data-testid^="stage-node-"]')).toHaveCount(11);
    await expect(page.getByTestId('grok-satellite')).toHaveCount(1);
    await expect(page.locator('[data-testid^="qwen-node-"]')).toHaveCount(5);
    for (const id of QWEN_TEST_IDS) await expect(page.getByTestId(id)).toBeVisible();

    // The required copy is intact — including the original "区".
    await expect(page.locator('.stage .node-label--outer-aphelion')).toContainText('deepseek是区啊！');
    await expect(page.locator('.stage')).toContainText('deepseek重登王座！');
    await expect(page.locator('.stage')).toContainText('千问小行星带');
    await expect(page.locator('.stage')).toContainText('Grok观测卫星');
    await expect(page.locator('.stage')).toContainText('@Grok is this true?');
    await expect(page.locator('.stage')).toContainText('你现在处于这里');
    await expect(page.locator('.qwen-label')).toHaveText(['0.8B', '4B', '9B', '27B', '35B-A3B']);

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('纯属娱乐，不代表对各模型的真实评价');
    expect(bodyText).not.toContain('0.5B');
    expect(bodyText).not.toContain('72B');
    expect(bodyText).toContain('AI圈一天人间一年');

    for (const s of SPEEDS) {
      await expect(page.getByTestId(s.testId)).toContainText(s.label);
      await expect(page.getByTestId(s.testId)).toContainText(s.sub);
    }
    await expect(page.getByTestId('speed-1')).toHaveAttribute('aria-pressed', 'true');

    // Footer: open-source link + the third-party visitor counter.
    const repoLink = page.getByTestId('repo-link');
    await expect(repoLink).toHaveAttribute('href', 'https://github.com/GT-610/llm-cosmos');
    await expect(repoLink).toHaveAttribute('target', '_blank');
    await expect(repoLink).toHaveAttribute('rel', /noopener/);
    // Sponsorship: the header pill and the footer link point at the same page.
    const sponsorPill = page.getByTestId('sponsor-topbar');
    await expect(sponsorPill).toBeVisible();
    await expect(sponsorPill).toHaveAttribute('href', 'https://gt610.dpdns.org/sponsor/');
    await expect(sponsorPill).toHaveAttribute('rel', /noopener/);
    const sponsorLink = page.getByTestId('sponsor-link');
    await expect(sponsorLink).toHaveAttribute('href', 'https://gt610.dpdns.org/sponsor/');
    await expect(sponsorLink).toContainText('赞助');

    // The counter is hostname-gated: on 127.0.0.1 it must not render and must
    // not call out to Vercount (local traffic would land in a shared bucket).
    await expect(page.getByTestId('visit-counter')).toHaveCount(0);
    expect(await page.evaluate(() => location.hostname)).toBe('127.0.0.1');
    expect(vercountRequests).toEqual([]);

    expect(errors).toEqual([]);
  });

  test('every target moves the pin, updates the URL hash and shows its own log', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    const pin = page.getByTestId('pin');
    const pinTransform = () =>
      pin.evaluate((el) => (el as SVGGElement).style.transform ?? getComputedStyle(el).transform);

    const firstTransform = await pinTransform();
    const targets: { testId: string; stage: string; title: string }[] = [
      ...STAGE_IDS.filter((id) => id !== 'here' && id !== 'grok' && !id.startsWith('qwen-')).map((id) => ({
        testId: `stage-node-${id}`,
        stage: id,
        title: LOGS[id].title,
      })),
      ...QWEN_TEST_IDS.map((testId, i) => {
        const id = STAGE_IDS.filter((s) => s.startsWith('qwen-'))[i];
        return { testId, stage: id, title: LOGS[id].title };
      }),
    ];

    for (const t of targets) {
      await page.getByTestId(t.testId).click();
      await expect(page.locator('.log-title')).toHaveText(t.title);
      await expect.poll(async () => (await hashParams(page)).get('stage')).toBe(t.stage);
      await expect(page.getByTestId(t.testId)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.log-index b')).toHaveText(String(STAGE_IDS.indexOf(t.stage as never) + 1).padStart(2, '0'));
    }

    const movedTransform = await pinTransform();
    expect(movedTransform).not.toBe(firstTransform);
    await expect.poll(() => pin.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');

    // Grok has its own fact-check log.
    await page.getByTestId('grok-satellite').click();
    await expect(page.getByTestId('grok-satellite')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.log-title')).toHaveText(LOGS.grok.title);
    await expect(page.getByTestId('fact-card')).toBeVisible();
    await expect.poll(async () => (await hashParams(page)).get('stage')).toBe('grok');

    // Selecting the "here" anchor brings the default log back and hides the travelling pin.
    await page.getByTestId('stage-node-here').click();
    await expect(page.locator('.log-title')).toHaveText(LOGS.here.title);
    await expect(page.getByTestId('stage-node-here')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => pin.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
    expect(errors).toEqual([]);
  });

  test('Grok re-rolls a different fact check on every click and on "再问一次"', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await page.getByTestId('grok-satellite').click();
    const verdict = page.locator('.fact-verdict');
    await expect(verdict).toBeVisible();
    const seen: string[] = [await verdict.innerText()];
    for (let i = 0; i < 5; i++) {
      await page.getByTestId('grok-satellite').click();
      await expect.poll(() => verdict.innerText()).not.toBe(seen[seen.length - 1]);
      seen.push(await verdict.innerText());
    }
    for (let i = 0; i < 3; i++) {
      await page.getByTestId('grok-refresh').click();
      await expect.poll(() => verdict.innerText()).not.toBe(seen[seen.length - 1]);
      seen.push(await verdict.innerText());
    }
    for (const v of seen) expect(FACT_CHECKS.map((f) => f.verdict)).toContain(v);
    expect(errors).toEqual([]);
  });

  test('theme switch, hash deep links, hashchange and reload persistence', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await page.getByTestId('theme-paper').click();
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'paper');
    await expect(page.getByTestId('theme-paper')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('theme-observatory')).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => (await hashParams(page)).get('theme')).toBe('paper');
    expect(await page.evaluate(() => localStorage.getItem('llm-cosmos:theme'))).toBe('paper');

    // A hashchange in the same tab switches both stage and theme without a reload.
    await page.evaluate(() => {
      window.location.hash = '#stage=mid-bottom&theme=observatory';
    });
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'observatory');
    await expect(page.locator('.log-title')).toHaveText(LOGS['mid-bottom'].title);
    await expect(page.getByTestId('stage-node-mid-bottom')).toHaveAttribute('aria-pressed', 'true');

    // Partial hash: only the stage is replaced, the current theme stays.
    await page.evaluate(() => {
      window.location.hash = '#stage=qwen-9b';
    });
    await expect(page.locator('.log-title')).toHaveText(LOGS['qwen-9b'].title);

    // Reload restores the shared state from the hash (hash beats saved theme).
    await page.goto('/#stage=outer-aphelion&theme=paper');
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'paper');
    await expect(page.locator('.log-title')).toHaveText(LOGS['outer-aphelion'].title);
    await expect(page.getByTestId('stage-node-outer-aphelion')).toHaveAttribute('aria-pressed', 'true');

    // Unknown values fall back safely: stage → here, theme → saved preference (paper), else observatory.
    await page.goto('/#stage=made-up&theme=neon');
    await expect(page.locator('.log-title')).toHaveText(LOGS.here.title);
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'paper');
    await page.evaluate(() => localStorage.removeItem('llm-cosmos:theme'));
    await page.goto('/?fresh=1#stage=made-up&theme=neon');
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'observatory');
    expect(errors).toEqual([]);
  });

  test('share button copies the exact hash URL', async ({ page, context }) => {
    const errors = watchErrors(page);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#stage=mid-top&theme=paper');
    await page.getByTestId('share-button').click();
    await expect(page.getByTestId('toast')).toBeVisible();
    await expect(page.getByTestId('toast')).toContainText('分享链接已复制');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(page.url());
    expect(copied).toContain('#stage=mid-top&theme=paper');
    expect(errors).toEqual([]);
  });

  test('play/pause, speed presets, HUD and the Kepler speed curve', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    const comet = page.getByTestId('comet');
    const position = () => comet.evaluate((el) => getComputedStyle(el).transform);

    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'true');
    const t0 = await position();
    await page.waitForTimeout(200);
    const t1 = await position();
    expect(t1).not.toBe(t0);

    // Pause: the comet stops and CSS ambient animations pause as well.
    await page.getByTestId('play-pause').click();
    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'false');
    await expect(page.getByTestId('play-pause')).toHaveAttribute('aria-label', '播放天体运行');
    await page.waitForTimeout(120);
    const p0 = await position();
    await page.waitForTimeout(350);
    expect(await position()).toBe(p0);
    expect(await page.locator('.orbit-flow--outer').evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
    expect(await page.locator('.qwen-float').first().evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');

    // Speeds.
    await page.getByTestId('speed-5').click();
    await expect(page.locator('.app')).toHaveAttribute('data-speed', '5');
    await expect(page.getByTestId('speed-5')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('speed-100').click();
    await expect(page.locator('.app')).toHaveAttribute('data-speed', '100');
    await expect(page.getByTestId('speed-1')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('speed-100')).toContainText('AI圈一天人间一年');

    // Resume at 100×: the comet must sweep from perihelion (fast) to aphelion
    // (slow) and back. At 100× the extremes only last a few frames, so polling
    // from the test process is a race — record every HUD mutation in the page
    // instead and assert the extremes were observed.
    const hudSpeed = page.getByTestId('hud-speed');
    const hudStatus = page.getByTestId('hud-status');
    await expect(hudStatus).toContainText('近日点');
    await expect(hudSpeed).toHaveText(/^×2\.\d+$/);

    await page.getByTestId('play-pause').click();
    const samples = await page.evaluate(
      () =>
        new Promise<{ statuses: string[]; speeds: number[] }>((resolve) => {
          const statusEl = document.querySelector('[data-testid="hud-status"]')!;
          const speedEl = document.querySelector('[data-testid="hud-speed"]')!;
          const statuses = new Set<string>();
          const speeds = new Set<number>();
          const record = () => {
            statuses.add((statusEl.textContent ?? '').trim());
            const n = Number((speedEl.textContent ?? '').replace(/[^\d.]/g, ''));
            if (Number.isFinite(n)) speeds.add(Math.round(n * 100) / 100);
          };
          record();
          const observer = new MutationObserver(record);
          observer.observe(document.querySelector('.stage-hud')!, {
            subtree: true,
            characterData: true,
            childList: true,
          });
          // One orbit at 100× is 0.88s, so 3s sees several.
          setTimeout(() => {
            observer.disconnect();
            record();
            resolve({ statuses: [...statuses], speeds: [...speeds] });
          }, 3000);
        }),
    );

    expect(samples.statuses.some((s) => s.includes('近日点'))).toBe(true);
    expect(samples.statuses.some((s) => s.includes('远日点'))).toBe(true);
    expect(Math.max(...samples.speeds)).toBeGreaterThan(2.5);
    expect(Math.min(...samples.speeds)).toBeLessThan(0.4);
    expect(await page.locator('.orbit-flow--outer').evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('running');

    // 1× is the normal pace: slower than 5×, which is slower than 100×.
    await page.getByTestId('speed-1').click();
    await expect(page.locator('.app')).toHaveAttribute('data-speed', '1');
    expect(errors).toEqual([]);
  });

  test('zoom buttons, Ctrl+wheel only zoom, dragging pans without selecting', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    const svg = page.locator('svg.stage');
    const zoomValue = page.getByTestId('zoom-value');
    const vb = async () => (await svg.getAttribute('viewBox'))!.split(/\s+/).map(Number);
    const initial = await vb();

    await expect(zoomValue).toHaveText('100%');
    await page.getByTestId('zoom-in').click();
    await expect(zoomValue).toHaveText('125%');
    const z1 = await vb();
    expect(z1[2]).toBeCloseTo(initial[2] / 1.25, 1);

    await page.getByTestId('zoom-in').click();
    await expect(zoomValue).toHaveText('156%');
    await page.getByTestId('zoom-out').click();
    await expect(zoomValue).toHaveText('125%');
    await page.getByTestId('zoom-reset').click();
    await expect(zoomValue).toHaveText('100%');
    expect(await vb()).toEqual(initial);

    // Ctrl + wheel zooms.
    const box = (await svg.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -240);
    await page.keyboard.up('Control');
    await expect.poll(async () => await zoomValue.innerText()).not.toBe('100%');
    const zoomed = await zoomValue.innerText();
    expect(parseInt(zoomed, 10)).toBeGreaterThan(100);

    // An ordinary wheel is not hijacked: zoom stays put and the page scrolls instead.
    await page.evaluate(() => window.scrollTo(0, 0));
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 420);
    await page.waitForTimeout(250);
    await expect(zoomValue).toHaveText(zoomed);
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(scrollAfter).toBeGreaterThan(scrollBefore);

    // Reset, zoom to 200% and drag to pan; the selected stage must not change.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByTestId('zoom-reset').click();
    await page.getByTestId('zoom-in').click();
    await page.getByTestId('zoom-in').click();
    await page.getByTestId('zoom-in').click();
    await expect(zoomValue).toHaveText('195%');
    const beforeDrag = await vb();
    const b2 = (await svg.boundingBox())!;
    const sx = b2.x + b2.width * 0.55;
    const sy = b2.y + b2.height * 0.5;
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx - 70, sy - 40, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(120);
    const afterDrag = await vb();
    expect(afterDrag[0]).not.toBeCloseTo(beforeDrag[0], 1);
    expect(afterDrag[1]).not.toBeCloseTo(beforeDrag[1], 1);
    await expect(page.locator('.app')).toHaveAttribute('data-stage', 'here');
    await expect(page.locator('.log-title')).toHaveText(LOGS.here.title);

    await page.getByTestId('zoom-reset').click();
    await expect(zoomValue).toHaveText('100%');
    await expect.poll(async () => (await vb())[0]).toBeCloseTo(initial[0], 1);
    expect(errors).toEqual([]);
  });

  test('keyboard: Enter activates a stage node, Space toggles playback and does not double-fire buttons', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    const node = page.getByTestId('stage-node-mid-left');
    await node.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.log-title')).toHaveText(LOGS['mid-left'].title);
    await expect(node).toHaveAttribute('aria-pressed', 'true');

    // Space on a focused role=button node selects it (and never toggles playback).
    const playingBefore = await page.locator('.app').getAttribute('data-playing');
    await page.keyboard.press('Space');
    await expect(page.locator('.app')).toHaveAttribute('data-playing', playingBefore ?? 'true');
    await expect(page.locator('.log-title')).toHaveText(LOGS['mid-left'].title);

    // Space on the page background toggles the run state.
    await page.locator('.brand-title').click();
    await page.keyboard.press('Space');
    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'false');
    await page.keyboard.press('Space');
    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'true');

    // Space on the play button only fires once.
    await page.getByTestId('play-pause').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'false');
    await page.keyboard.press('Space');
    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'true');

    // The live region announces the current target.
    await expect(page.locator('.sr-only[aria-live="polite"][aria-atomic="true"]')).toContainText('已定位到');
    expect(errors).toEqual([]);
  });
});

test.describe('LLM Cosmos · mobile bottom sheet', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('uses the portrait diagram, hides the sidebar and opens a drawer for a node', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await expect(page.locator('svg.stage')).toHaveAttribute('data-layout', 'mobile');
    await expect(page.getByTestId('observation-panel')).toHaveCount(0);
    await expect(page.getByTestId('observation-drawer')).toHaveCount(0);
    await expect(page.locator('.open-log')).toBeVisible();
    await expect(page.locator('.brand-title')).toContainText('LLM COSMOS');

    await page.getByTestId('stage-node-inner-top').click();
    const drawer = page.getByTestId('observation-drawer');
    await expect(drawer).toBeVisible();
    await expect(drawer).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('.log-title')).toHaveText(LOGS['inner-top'].title);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await expect.poll(async () => (await hashParams(page)).get('stage')).toBe('inner-top');

    // Focus moves into the sheet.
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-testid'))).toBe('close-drawer');

    // Escape closes and unlocks the page.
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');

    // Close via the backdrop, then reopen from "查看当前观测日志".
    await page.getByTestId('qwen-node-9b').click();
    await expect(page.getByTestId('observation-drawer')).toBeVisible();
    await expect(page.locator('.log-title')).toHaveText(LOGS['qwen-9b'].title);
    await page.getByTestId('drawer-backdrop').click({ position: { x: 10, y: 10 } });
    await expect(page.getByTestId('observation-drawer')).toHaveCount(0);

    await page.locator('.open-log').click();
    await expect(page.getByTestId('observation-drawer')).toBeVisible();
    await expect(page.locator('.log-title')).toHaveText(LOGS['qwen-9b'].title);
    await page.getByTestId('close-drawer').click();
    await expect(page.getByTestId('observation-drawer')).toHaveCount(0);

    // "回到「你现在处于这里」" works inside the sheet.
    await page.getByTestId('stage-node-mid-bottom').click();
    await page.getByTestId('back-to-here').click();
    await expect(page.locator('.log-title')).toHaveText(LOGS.here.title);
    await expect(page.getByTestId('observation-drawer')).toBeVisible();
    await page.keyboard.press('Escape');

    // Grok works in the sheet too and re-rolls on each tap.
    await page.getByTestId('grok-satellite').click();
    await expect(page.getByTestId('fact-card')).toBeVisible();
    const v1 = await page.locator('.fact-verdict').innerText();
    await page.keyboard.press('Escape');
    await page.getByTestId('grok-satellite').click();
    await expect.poll(() => page.locator('.fact-verdict').innerText()).not.toBe(v1);

    expect(errors).toEqual([]);
  });

  test('mobile controls meet 44px touch targets and theme switching works', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    const ids = ['play-pause', 'speed-1', 'speed-5', 'speed-100', 'zoom-in', 'zoom-out', 'zoom-reset', 'share-button', 'theme-observatory', 'theme-paper'];
    for (const id of ids) {
      const box = (await page.getByTestId(id).boundingBox())!;
      expect(box.height, `${id} height`).toBeGreaterThanOrEqual(44);
      expect(box.width, `${id} width`).toBeGreaterThanOrEqual(24);
    }

    await expect(page.locator('.open-log')).toBeVisible();
    const openBox = (await page.locator('.open-log').boundingBox())!;
    expect(openBox.height).toBeGreaterThanOrEqual(44);

    await page.getByTestId('theme-paper').click();
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'paper');
    await page.getByTestId('theme-observatory').click();
    await expect(page.locator('.app')).toHaveAttribute('data-theme', 'observatory');

    // No horizontal overflow on the small screen.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);

    // The header pill is hidden on phones; the footer link is the sponsor entry.
    await expect(page.getByTestId('sponsor-topbar')).toBeHidden();
    const footerSponsor = page.getByTestId('sponsor-link');
    await expect(footerSponsor).toBeVisible();
    const sponsorBox = (await footerSponsor.boundingBox())!;
    expect(sponsorBox.height).toBeGreaterThanOrEqual(24);

    // Drawer close button is also a comfortable touch target.
    await page.locator('.open-log').click();
    const closeBox = (await page.getByTestId('close-drawer').boundingBox())!;
    expect(closeBox.height).toBeGreaterThanOrEqual(44);
    await expect(page.getByTestId('close-drawer')).toBeFocused();
    expect(errors).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('starts paused, can still be played, and CSS flow is paused while stopped', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'false');
    await expect(page.getByTestId('play-pause')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('play-pause')).toHaveAttribute('aria-label', '播放天体运行');
    const comet = page.getByTestId('comet');
    const pos = () => comet.evaluate((el) => getComputedStyle(el).transform);
    const a = await pos();
    await page.waitForTimeout(300);
    expect(await pos()).toBe(a);

    await page.getByTestId('play-pause').click();
    await expect(page.locator('.app')).toHaveAttribute('data-playing', 'true');
    await expect.poll(pos).not.toBe(a);
    expect(errors).toEqual([]);
  });
});
