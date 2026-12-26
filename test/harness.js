import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const EXTENSION = resolve(import.meta.dirname, '../extension');
const MOCK = readFileSync(join(import.meta.dirname, 'mock-instagram.html'), 'utf8');

// Chromium derives an unpacked extension's id from its absolute path.
const extensionId = () => {
  const bytes = Buffer.from(EXTENSION, process.platform === 'win32' ? 'utf16le' : 'utf8');
  const hex = createHash('sha256').update(bytes).digest('hex').slice(0, 32);
  return [...hex].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
};

export async function launch({ html = MOCK, ...options } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'feedwalker-'));
  const context = await chromium.launchPersistentContext(profile, {
    channel: process.env.CHROMIUM_PATH ? undefined : 'chromium',
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: !process.env.HEADED,
    viewport: { width: 1200, height: 800 },
    ...options,
    args: [`--disable-extensions-except=${EXTENSION}`, `--load-extension=${EXTENSION}`],
  });
  context.setDefaultTimeout(3000);
  await context.route('https://www.instagram.com/**', (route) => route.fulfill({ contentType: 'text/html', body: html }));
  return {
    context,
    async open(path = '/') {
      const page = await context.newPage();
      await page.goto('https://www.instagram.com' + path);
      await hero(page).waitFor();
      return page;
    },
    async popup() {
      const page = await context.newPage();
      await page.goto(`chrome-extension://${extensionId()}/popup/popup.html`);
      return page;
    },
    async close() {
      await context.close();
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}

export const hero = (page) => page.locator('#feedwalker .hero');
export const label = (page) => page.locator('#feedwalker .label:visible');
export const log = (page) => page.evaluate(() => window.log);

export async function where(page) {
  const b = await hero(page).boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

export async function hold(page, key, ms) {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}

/** Walk with the real movement keys until the character stands on the target. */
export async function walkTo(page, target, { keys = ['w', 'a', 's', 'd'], within = 14 } = {}) {
  const [up, left, down, right] = keys;
  const spot = typeof target === 'string' ? page.locator(target).first() : target;
  for (let i = 0; i < 80; i++) {
    const me = await where(page);
    const b = await spot.boundingBox();
    const dx = b.x + b.width / 2 - me.x;
    const dy = b.y + b.height / 2 - me.y;
    if (Math.abs(dx) <= within && Math.abs(dy) <= within) return;
    const [key, gap] = Math.abs(dx) > within ? [dx > 0 ? right : left, Math.abs(dx)] : [dy > 0 ? down : up, Math.abs(dy)];
    await hold(page, key, Math.max(16, Math.min(400, gap * 2)));
  }
  throw new Error('the character never reached the target');
}

/** Clean slate between tests: default settings and no leftover tabs. */
export async function reset(browser) {
  const popup = await browser.popup();
  await popup.evaluate(() => chrome.storage.sync.clear());
  for (const p of browser.context.pages()) if (p !== popup) await p.close();
  await browser.context.newPage();
  await popup.close();
}
