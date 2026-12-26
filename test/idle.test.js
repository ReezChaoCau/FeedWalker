import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const src = join(import.meta.dirname, '../extension/src');
const code = ['settings.js', 'skins.js', 'poses.js'].map((f) => readFileSync(join(src, f), 'utf8')).join('\n');
const FW = new Function(`${code}\nreturn FW;`)();

const poses = (skin, from, to) => {
  const out = [];
  for (let t = from; t < to; t += 50) out.push(FW.idlePose(skin, t));
  return out;
};

test('there are at least twelve characters', () => {
  assert.ok(Object.keys(FW.skins).length >= 12);
});

for (const id of Object.keys(FW.skins)) {
  test(`${id} is drawn correctly`, () => {
    const { colors, lid, front, back, side } = FW.skins[id];
    for (const row of [...front, ...back, ...side]) {
      assert.ok(row.length === 8 || row.length === 16, `row "${row}" is ${row.length} wide`);
      for (const c of row) assert.ok(c === '.' || colors[c], `"${c}" has no colour`);
    }
    assert.ok(front.join('').includes('e') && side.join('').includes('e') && colors[lid], 'it has eyes that can blink');
  });

  test(`${id} breathes, blinks and fidgets while it waits`, () => {
    const seen = poses(id, 0, 14000);
    assert.ok(new Set(seen.map((p) => p.step)).size >= 2, 'breathes');
    assert.ok(seen.some((p) => p.blink) && seen.some((p) => !p.blink), 'blinks');
    assert.ok(seen.some((p) => (p.facing && p.facing !== 'down') || p.step > 0), 'fidgets');
    assert.ok(!seen.some((p) => p.asleep), 'is still awake');
  });
}

test('it falls asleep after a while', () => {
  assert.ok(poses('cat', 25000, 40000).every((p) => p.asleep && p.blink && p.sit));
});

test('characters do not all fidget the same way', () => {
  const styles = Object.keys(FW.skins).map((id) => JSON.stringify(poses(id, 0, 14000)));
  assert.ok(new Set(styles).size >= 4);
});

test('every default key sits under the left hand, with no doubles', () => {
  const left = /^(Escape|Backquote|Tab|Shift|Space|Digit[1-5]|Key[QWERTASDFGZXCVB])$/;
  const codes = Object.values(FW.defaults.keys);
  for (const code of codes) assert.match(code, left);
  assert.equal(new Set(codes).size, codes.length);
});

test('a taunt turns its back, spins around and ends', () => {
  const facings = new Set();
  for (let t = 0; t < 1200; t += 40) facings.add(FW.tauntPose(t).facing);
  assert.equal(facings.size, 4);
  assert.equal(FW.tauntPose(1300), null);
  assert.equal(FW.tauntPose(Infinity), null);
});

test('every character has something to say when it taunts', () => {
  const lines = Object.values(FW.skins).map((s) => s.taunt);
  assert.ok(lines.every(Boolean));
  assert.equal(new Set(lines).size, lines.length);
});
