import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { launch, hero, label, log, where, hold, reset } from './harness.js';

let browser;
before(async () => { browser = await launch(); });
after(() => browser?.close());
afterEach(() => reset(browser));

const pose = (page, name, timeout = 1500) => page.locator(`#feedwalker .hero[data-pose=${name}]`).waitFor({ timeout });
const picture = (page) => hero(page).evaluate((c) => c.toDataURL());

test('scrolling with the mouse wheel shows its own pose, then the character settles', async () => {
  const page = await browser.open();
  const standing = await picture(page);
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 300);
  await pose(page, 'ride');
  assert.notEqual(await picture(page), standing);
  await pose(page, 'stand');
});

test('walking against the edge rides too, but walking in the open does not', async () => {
  const page = await browser.open();
  await page.keyboard.down('s');
  await pose(page, 'walk');
  const walking = await picture(page);
  await pose(page, 'ride', 4000);
  assert.notEqual(await picture(page), walking);
  await page.keyboard.up('s');
  await pose(page, 'stand');
});

test('the character looks the way the page is moving', async () => {
  const page = await browser.open();
  await page.evaluate(() => scrollTo(0, 1500));
  await page.waitForTimeout(400);
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 200);
  await pose(page, 'ride');
  const down = await picture(page);
  await pose(page, 'stand');
  await page.mouse.wheel(0, -200);
  await pose(page, 'ride');
  assert.notEqual(await picture(page), down);
});

test('the taunt key taunts without touching the page', async () => {
  const page = await browser.open();
  const start = await where(page);
  await page.keyboard.press('r');
  await pose(page, 'taunt');
  assert.match(await label(page).textContent(), /hiss/i);
  await pose(page, 'stand', 3000);
  assert.deepEqual(await log(page), []);
  assert.deepEqual(await where(page), start);
});

test('walking cuts a taunt short', async () => {
  const page = await browser.open();
  await page.keyboard.press('r');
  await pose(page, 'taunt');
  await page.keyboard.down('d');
  await pose(page, 'walk', 400);
  await page.keyboard.up('d');
});

test('left alone, the character falls asleep, and a key wakes it', async () => {
  const page = await browser.open();
  await pose(page, 'asleep', 26000);
  await page.locator('#feedwalker .bit').first().waitFor({ timeout: 3000 });
  await hold(page, 'd', 60);
  await pose(page, 'stand');
});
