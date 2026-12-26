import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { launch, log, where, hold, walkTo, reset } from './harness.js';

let browser;
before(async () => { browser = await launch(); });
after(() => browser?.close());
afterEach(() => reset(browser));

test('pushing against the bottom edge scrolls the feed, and the top edge scrolls back', async () => {
  const page = await browser.open();
  await hold(page, 's', 2500);
  const down = await page.evaluate(() => scrollY);
  assert.ok(down > 200, `scrolled ${down}`);
  await hold(page, 'w', 3000);
  assert.ok(await page.evaluate(() => scrollY) < down - 200);
});

test('buttons pinned to the bottom of the screen are reachable', async () => {
  const page = await browser.open();
  for (const name of ['More', 'FloatingMessages']) {
    await walkTo(page, `[data-act=${name}]`, { within: 24 });
    await page.keyboard.press('Space');
  }
  assert.deepEqual(await log(page), ['click More', 'click FloatingMessages']);
});

test('walk to messages, open the chat box, type, send, and walk away', async () => {
  const page = await browser.open();
  await walkTo(page, 'nav a[href="/direct/inbox/"]');
  await page.keyboard.press('Space');
  assert.equal(new URL(page.url()).pathname, '/direct/inbox/');

  await walkTo(page, '.box', { within: 30 });
  await page.keyboard.press('Space');
  await page.waitForTimeout(400); // let the little hop finish
  const before = await where(page);
  await page.keyboard.type('was sad');
  assert.equal(await page.locator('.box').textContent(), 'was sad');
  assert.deepEqual(await where(page), before, 'typing must not move the character');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.log p').textContent(), 'was sad');

  await page.keyboard.press('Escape');
  await hold(page, 'a', 200);
  assert.ok((await where(page)).x < before.x, 'exit hands the keys back to the character');
  assert.equal(new URL(page.url()).pathname, '/direct/inbox/', 'leaving the box is not leaving the page');
});

test('pushing down on reels moves one reel at a time', async () => {
  const page = await browser.open('/reels/');
  const reel = () => page.evaluate(() => Math.round(document.querySelector('.reels').scrollTop / innerHeight));
  for (let i = 0; i < 12 && await reel() === 0; i++) await hold(page, 's', 150);
  await page.waitForTimeout(700);
  assert.equal(await reel(), 1);
});
