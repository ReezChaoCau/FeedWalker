import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { launch, hero, log, where, hold, walkTo, reset } from './harness.js';

let browser;
before(async () => { browser = await launch(); });
after(() => browser?.close());
afterEach(() => reset(browser));

const rebind = async (popup, action, key) => {
  await popup.locator(`[data-action=${action}]`).click();
  await popup.keyboard.press(key);
};
const cap = (popup, action) => popup.locator(`[data-action=${action}] kbd`).textContent();

test('picking a skin changes the character on the open page', async () => {
  const page = await browser.open();
  assert.equal(await hero(page).getAttribute('data-skin'), 'cat');
  const popup = await browser.popup();
  await popup.getByRole('radio', { name: 'Ghost' }).check({ force: true });
  await page.locator('#feedwalker .hero[data-skin=ghost]').waitFor({ timeout: 2000 });
  await popup.reload();
  assert.ok(await popup.getByRole('radio', { name: 'Ghost' }).isChecked(), 'the choice is remembered');
});

test('every skin draws something different', async () => {
  const popup = await browser.popup();
  const drawings = await popup.locator('.skins canvas').evaluateAll((all) => all.map((c) => c.toDataURL()));
  assert.ok(drawings.length >= 12);
  assert.equal(new Set(drawings).size, drawings.length);
});

test('a rebound select key works and the old one stops', async () => {
  const page = await browser.open();
  const popup = await browser.popup();
  await rebind(popup, 'select', 'b');
  assert.equal(await cap(popup, 'select'), 'B');
  await page.bringToFront();
  await walkTo(page, '[data-act=Like]');
  await page.keyboard.press('b');
  assert.deepEqual(await log(page), ['click Like 0']);
  await page.keyboard.press('Space'); // back to scrolling the page, like any unbound key
  assert.deepEqual((await log(page)).filter((l) => l.startsWith('click')), ['click Like 0']);
});

test('movement keys can be rebound', async () => {
  const page = await browser.open();
  const popup = await browser.popup();
  await rebind(popup, 'right', 'ArrowRight');
  await page.bringToFront();
  const a = await where(page);
  await hold(page, 'ArrowRight', 200);
  const b = await where(page);
  assert.ok(b.x > a.x);
  await hold(page, 'd', 200);
  assert.deepEqual(await where(page), b);
});

test('taking a key that is in use swaps the two', async () => {
  const popup = await browser.popup();
  await rebind(popup, 'select', 'w');
  assert.equal(await cap(popup, 'select'), 'W');
  assert.equal(await cap(popup, 'up'), 'Space');
});

test('a rebound exit key closes a dialog that listens for Escape', async () => {
  const page = await browser.open();
  const popup = await browser.popup();
  await rebind(popup, 'exit', 't');
  await page.bringToFront();
  await page.locator('[data-act=Comment]').first().click();
  await page.keyboard.press('t');
  await page.locator('[role=dialog]').waitFor({ state: 'detached', timeout: 2000 });
});

test('Escape still leaves a text box when exit is a letter', async () => {
  const page = await browser.open('/direct/inbox/');
  const popup = await browser.popup();
  await rebind(popup, 'exit', 't');
  await page.bringToFront();
  await page.locator('.box').click();
  await page.keyboard.type('tight');
  assert.equal(await page.locator('.box').textContent(), 'tight');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.className), '');
});

test('reset brings the default keys back', async () => {
  const popup = await browser.popup();
  await rebind(popup, 'select', 'b');
  await popup.getByRole('button', { name: 'Reset keys' }).click();
  assert.equal(await cap(popup, 'select'), 'Space');
});

test('the switch hides the character', async () => {
  const page = await browser.open();
  const popup = await browser.popup();
  await popup.getByRole('switch').click();
  await hero(page).waitFor({ state: 'hidden', timeout: 2000 });
});

test('a quick key can be rebound', async () => {
  const page = await browser.open();
  const popup = await browser.popup();
  await rebind(popup, 'like', 'b');
  await page.bringToFront();
  await page.keyboard.press('b');
  await page.waitForFunction(() => window.log.includes('click Like 0'));
});

test('the popup fits in the 600px Chrome allows', async () => {
  const popup = await browser.popup();
  assert.ok(await popup.evaluate(() => document.body.offsetHeight) <= 600);
});
