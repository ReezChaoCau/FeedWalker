import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { launch, hero, label, log, where, hold, walkTo, reset } from './harness.js';

let browser;
before(async () => { browser = await launch(); });
after(() => browser?.close());
afterEach(() => reset(browser));

test('a character appears on Instagram', async () => {
  const page = await browser.open();
  assert.ok(await hero(page).isVisible());
});

test('WASD moves the character up, left, down and right', async () => {
  const page = await browser.open();
  const step = async (key) => {
    const a = await where(page); await hold(page, key, 200); const b = await where(page);
    return [Math.sign(Math.round(b.x - a.x)), Math.sign(Math.round(b.y - a.y))];
  };
  assert.deepEqual(await step('w'), [0, -1]);
  assert.deepEqual(await step('a'), [-1, 0]);
  assert.deepEqual(await step('s'), [0, 1]);
  assert.deepEqual(await step('d'), [1, 0]);
  assert.deepEqual(await log(page), [], 'the page should not see movement keys');
});

test('holding run covers more ground', async () => {
  const page = await browser.open();
  const a = await where(page);
  await hold(page, 'd', 300);
  const b = await where(page);
  await page.keyboard.down('Shift'); await hold(page, 'KeyA', 300); await page.keyboard.up('Shift');
  const c = await where(page);
  assert.ok(b.x - c.x > (b.x - a.x) * 1.4, `walked ${b.x - a.x}, ran ${b.x - c.x}`);
});

test('the character walks to the like icon and select likes the post', async () => {
  const page = await browser.open();
  await walkTo(page, '[data-act=Like]');
  assert.match(await label(page).textContent(), /Like/);
  await page.keyboard.press('Space');
  assert.deepEqual(await log(page), ['click Like 0']);
  await page.locator('#feedwalker .label:visible', { hasText: 'Unlike' }).waitFor({ timeout: 2000 });
});

test('a small icon wins over the big photo right above it', async () => {
  const page = await browser.open();
  await walkTo(page, '[data-act=Like]');
  for (let i = 0; i < 10; i++) {
    const icon = await page.locator('[data-act=Like]').first().boundingBox();
    if ((await where(page)).y < icon.y - 8) break;
    await hold(page, 'w', 16);
  }
  await page.waitForTimeout(400);
  assert.match(await label(page).textContent(), /Like/);
});

for (const [name, kind] of [['Comment', 'closes on Escape by itself'], ['Share', 'ignores Escape']]) {
  test(`exit closes a dialog that ${kind}`, async () => {
    const page = await browser.open();
    await page.locator('nav a[href="/"]').click();
    await page.locator(`[data-act=${name}]`).first().click();
    await page.keyboard.press('Escape');
    await page.locator('[role=dialog]').waitFor({ state: 'detached', timeout: 2000 });
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => navigation.currentEntry.index), 1, 'it must not also go back');
  });
}

test('exit goes back a page, and stays put when there is nothing to go back to', async () => {
  const page = await browser.open();
  await page.locator('nav a[href="/reels/"]').click();
  await page.keyboard.press('Escape');
  await page.waitForURL('https://www.instagram.com/', { timeout: 2000 });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  assert.equal(page.url(), 'https://www.instagram.com/');
});

test('the hide key puts the character away and gives the page its keys back', async () => {
  const page = await browser.open();
  await page.keyboard.press('Backquote');
  await hero(page).waitFor({ state: 'hidden', timeout: 2000 });
  await page.keyboard.press('w');
  assert.deepEqual(await log(page), ['key w']);
  await page.keyboard.press('Backquote');
  await hero(page).waitFor({ state: 'visible', timeout: 2000 });
});

test('browser shortcuts such as Ctrl+S are left alone', async () => {
  const page = await browser.open();
  const a = await where(page);
  await page.keyboard.press('Control+KeyS');
  assert.deepEqual(await where(page), a);
  assert.ok((await log(page)).includes('key s'));
});

test('nothing runs while the character stands still', async () => {
  const page = await browser.open();
  await hold(page, 'd', 100);
  await page.waitForTimeout(600);
  const cdp = await browser.context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const busy = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value;
  const start = await busy();
  await page.waitForTimeout(2000);
  const used = (await busy()) - start;
  assert.ok(used < 0.06, `used ${(used * 1000).toFixed(1)}ms of main thread over 2s`);
});
