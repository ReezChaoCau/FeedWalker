import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { launch, hero, label, log, where, hold, walkTo, reset } from './harness.js';

let browser;
before(async () => { browser = await launch(); });
after(() => browser?.close());
afterEach(() => reset(browser));

const clicked = (page, entry) => page.waitForFunction((e) => window.log.includes(e), entry);

for (const [key, entry] of [['f', 'click Like 0'], ['c', 'click Comment 0'], ['g', 'click Share 0'], ['v', 'click Save 0'], ['e', 'click Next'], ['2', 'nav /direct/inbox/'], ['3', 'nav /reels/']]) {
  test(`pressing ${key} does "${entry}" without walking`, async () => {
    const page = await browser.open();
    await page.keyboard.press(key);
    await clicked(page, entry);
    await page.waitForTimeout(300);
    assert.deepEqual(await log(page), [entry], 'exactly one press, and the page never sees the key');
  });
}

test('the character ends up next to the button without covering it', async () => {
  const page = await browser.open();
  const start = await where(page);
  await page.keyboard.press('f');
  await clicked(page, 'click Like 0');
  await page.waitForTimeout(500);
  const me = await hero(page).boundingBox();
  const icon = await page.locator('[data-post="0"] [data-act=Like] svg').boundingBox();
  assert.notDeepEqual(await where(page), start);
  assert.ok(Math.abs(me.x + me.width / 2 - (icon.x + 12)) < 4);
  assert.ok(me.y >= icon.y + 20 && me.y < icon.y + 50, `icon at ${icon.y}, character at ${me.y}`);
  const tag = await label(page).boundingBox();
  assert.ok(tag.y > icon.y + 24 || tag.y + tag.height < icon.y, 'the label leaves the icon visible too');
});

test('it animates: the character warps and pixels fly', async () => {
  const page = await browser.open();
  await page.evaluate(() => {
    const root = document.querySelector('#feedwalker').shadowRoot;
    window.seen = { warped: false, bits: 0 };
    const look = () => {
      seen.warped ||= root.querySelector('.hero').getAnimations().length > 0;
      seen.bits = Math.max(seen.bits, root.querySelectorAll('.bit').length);
      requestAnimationFrame(look);
    };
    look();
  });
  await page.keyboard.press('f');
  await clicked(page, 'click Like 0');
  await page.waitForTimeout(1200);
  const seen = await page.evaluate(() => window.seen);
  assert.ok(seen.warped);
  assert.ok(seen.bits >= 6, `${seen.bits} pixels`);
  assert.equal(await page.locator('#feedwalker .bit').count(), 0, 'the pixels are cleaned up');
});

test('a button below the fold is brought into view first', async () => {
  const page = await browser.open();
  await page.setViewportSize({ width: 1200, height: 560 });
  assert.ok((await page.locator('[data-post="0"] [data-act=Like]').boundingBox()).y > 560);
  await page.keyboard.press('f');
  await clicked(page, 'click Like 0');
  const b = await page.locator('[data-post="0"] [data-act=Like]').boundingBox();
  assert.ok(b.y > 0 && b.y + b.height < 560);
});

test('like goes to the post the character is standing on', async () => {
  const page = await browser.open();
  await page.evaluate(() => document.querySelectorAll('article')[3].scrollIntoView({ block: 'center' }));
  await page.keyboard.press('f');
  await clicked(page, 'click Like 3');
  assert.deepEqual(await log(page), ['click Like 3']);
});

test('with two posts on screen, quick keys use the one closest to the character', async () => {
  const page = await browser.open();
  await page.setViewportSize({ width: 1200, height: 1500 });
  assert.ok((await page.locator('[data-post="1"]').boundingBox()).y < 1500, 'both posts are fully visible');
  await page.keyboard.press('f'); // starts out on the first post
  await clicked(page, 'click Like 0');
  await page.waitForTimeout(400);
  await walkTo(page, page.locator('article').nth(1).locator('.photo'), { within: 40 });
  await page.keyboard.press('f');
  await clicked(page, 'click Like 1');
  await page.waitForTimeout(400);
  await page.keyboard.press('v');
  await clicked(page, 'click Save 1');
  assert.deepEqual(await log(page), ['click Like 0', 'click Like 1', 'click Save 1']);
});

test('after a jump the next key stays on that post, even if another one is nearer', async () => {
  const page = await browser.open();
  // The buttons are the last thing in the post, so standing under them means standing on the next post.
  await page.addStyleTag({ content: 'article { margin: 0 !important } article > span { display: none }' });
  await page.keyboard.press('f');
  await clicked(page, 'click Like 0');
  await page.waitForTimeout(500);
  await page.keyboard.press('v');
  await clicked(page, 'click Save 0');
});

test('on reels, like goes to the reel on screen from anywhere', async () => {
  const page = await browser.open('/reels/');
  await page.evaluate(() => document.querySelectorAll('.reels section').forEach((s, i) => {
    s.style.position = 'relative';
    s.insertAdjacentHTML('beforeend', `<div data-post="${i}" style="position:absolute;top:300px;right:120px">${btn('Like')}</div>`);
  }));
  await hold(page, 'd', 300);
  for (let i = 0; i < 12 && (await where(page)).y < 700; i++) await hold(page, 's', 60);
  await page.waitForTimeout(700);
  const reel = await page.evaluate(() => Math.round(document.querySelector('.reels').scrollTop / innerHeight));
  await page.keyboard.press('f');
  await clicked(page, `click Like ${reel}`);
});

test('pressing like twice likes and unlikes the same post', async () => {
  const page = await browser.open();
  await page.keyboard.press('f');
  await clicked(page, 'click Like 0');
  await page.waitForTimeout(500);
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.log.length === 2);
  assert.deepEqual(await log(page), ['click Like 0', 'click Like 0']);
});

test('select presses the same button again after a jump', async () => {
  const page = await browser.open();
  await page.keyboard.press('v');
  await clicked(page, 'click Save 0');
  await page.waitForTimeout(500);
  assert.match(await label(page).textContent(), /Save/);
  await page.keyboard.press('Space');
  assert.deepEqual(await log(page), ['click Save 0', 'click Save 0']);
});

test('buttons are found when Instagram is in another language', async () => {
  const page = await browser.open('/?hl=fr');
  for (const [key, entry] of [['f', 'click Like 0'], ['v', 'click Save 0'], ['e', 'click Next']]) {
    await page.keyboard.press(key);
    await clicked(page, entry);
    await page.waitForTimeout(400);
  }
});

test('a missing button is reported and nothing is pressed', async () => {
  const page = await browser.open('/direct/inbox/');
  const start = await where(page);
  await page.keyboard.press('f');
  await page.locator('#feedwalker .label:visible', { hasText: 'No Like button here' }).waitFor({ timeout: 1000 });
  await page.waitForTimeout(500);
  assert.deepEqual(await log(page), []);
  assert.deepEqual(await where(page), start);
});

test('an open dialog keeps the post behind it out of reach', async () => {
  const page = await browser.open();
  await page.locator('[data-act=Share]').first().click();
  await page.keyboard.press('f');
  await page.waitForTimeout(600);
  assert.ok(!(await log(page)).some((l) => l.startsWith('click Like')));
});

test('quick keys type normally in a text box, and Ctrl+C still copies', async () => {
  const page = await browser.open('/direct/inbox/');
  await page.locator('.box').click();
  await page.keyboard.type('face 123');
  assert.equal(await page.locator('.box').textContent(), 'face 123');
  await page.keyboard.press('Escape');
  await page.evaluate(() => { window.log = []; });
  await page.keyboard.press('Control+KeyC');
  assert.ok((await log(page)).includes('key c'));
});

test('a second key pressed mid-jump is not lost', async () => {
  const page = await browser.open();
  await page.keyboard.press('f');
  await page.keyboard.press('v');
  await clicked(page, 'click Save 0');
  assert.deepEqual(await log(page), ['click Like 0', 'click Save 0']);
});

test('walking still works right after a jump', async () => {
  const page = await browser.open();
  await page.keyboard.press('f');
  await clicked(page, 'click Like 0');
  await page.waitForTimeout(400);
  const a = await where(page);
  await hold(page, 'd', 200);
  assert.ok((await where(page)).x > a.x + 20);
});

test('on reels, next and previous turn to another reel', async () => {
  const page = await browser.open('/reels/');
  await page.keyboard.press('e');
  await clicked(page, 'click NextReel');
  await page.waitForTimeout(400);
  await page.keyboard.press('q');
  await clicked(page, 'click PreviousReel');
});
