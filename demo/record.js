// Films the README demo: the real extension, playing on the sample feed next to this file.
// Needs ffmpeg on the PATH, or its location in FFMPEG_PATH.   node demo/record.js
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, hero, hold } from '../test/harness.js';

const here = import.meta.dirname;
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const frames = mkdtempSync(join(tmpdir(), 'feedwalker-film-'));
const browser = await launch({
  html: readFileSync(join(here, 'sample-feed.html'), 'utf8'),
  viewport: { width: 800, height: 560 },
});
const popup = await browser.popup();
const page = await browser.open();
await page.bringToFront();

const cdp = await browser.context.newCDPSession(page);
const shots = [];
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  const file = join(frames, `${String(shots.length).padStart(5, '0')}.jpg`);
  writeFileSync(file, Buffer.from(data, 'base64'));
  shots.push({ file, at: metadata.timestamp });
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});

const wait = (ms) => page.waitForTimeout(ms);
const caption = (key, text) => page.evaluate(([k, t]) => window.caption(k, t), [key, text]);
const tap = async (key, name, text, ms) => {
  await caption(name, text);
  await wait(250);
  await page.keyboard.press(key);
  await wait(ms);
};

await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 100, everyNthFrame: 1 });

await caption('W A S D', 'Walk around');
await wait(500);
await hold(page, 'a', 520);
await hold(page, 's', 300);
await hold(page, 'd', 900);
await wait(250);
await tap('f', 'F', 'Jump to Like', 1500);
await tap('e', 'E', 'Next photo', 1500);
await tap('v', 'V', 'Save', 1400);
await tap('r', 'R', 'Taunt', 1500);

await caption('S', 'Walk down to scroll');
await hold(page, 's', 2300);
await wait(400);
await tap('f', 'F', 'Like this one too', 1500);
await tap('c', 'C', 'Comment, then type like normal', 900);
await page.keyboard.type('what a view!', { delay: 70 });
await page.keyboard.press('Enter');
await wait(600);
await tap('Escape', 'Esc', 'Back to walking', 700);

// Out into the open, facing the camera.
await hold(page, 'a', 450);
await hold(page, 'w', 620);
await hold(page, 's', 60);
await caption('', 'Twelve characters to pick from');
const skins = await popup.evaluate(() => Object.keys(FW.skins));
for (const skin of [...skins.slice(1), skins[0]]) {
  await popup.evaluate((s) => FW.save({ skin: s }), skin);
  await wait(380);
}
await caption('', '');
await wait(500);

await cdp.send('Page.stopScreencast');
await hero(page).waitFor();
await browser.close();

// Frames arrive only when something changes, so each one is held until the next.
const list = shots.map(({ file, at }, i) => `file '${file.replaceAll('\\', '/')}'\nduration ${((shots[i + 1]?.at ?? at + 0.5) - at).toFixed(4)}`);
writeFileSync(join(frames, 'list.txt'), `${list.join('\n')}\nfile '${shots.at(-1).file.replaceAll('\\', '/')}'\n`);
const input = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(frames, 'list.txt')];
execFileSync(ffmpeg, [...input, '-vf', 'fps=30,scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', join(here, 'feedwalker.mp4')]);
execFileSync(ffmpeg, [...input, '-filter_complex', 'fps=20,split[a][b];[a]palettegen=max_colors=160:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', join(here, 'feedwalker.gif')]);
rmSync(frames, { recursive: true, force: true });
console.log(`${shots.length} frames, ${(shots.at(-1).at - shots[0].at).toFixed(1)} seconds`);
