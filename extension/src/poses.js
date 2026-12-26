// What the character does when it isn't walking. Pure timing: give it milliseconds, get back a pose.
const SLEEP_AFTER = 20000;
const CYCLE = 6000;

// Little routines, as [facing, step, milliseconds].
const FIDGETS = {
  look: [['left', 0, 600], ['down', 0, 200], ['right', 0, 600], ['down', 0, 100]],
  spin: [...['left', 'up', 'right', 'down', 'left', 'up', 'right'].map((f) => [f, 0, 100]), ['down', 0, 100]],
  hop: [...[1, 2, 3, 4, 1, 2, 3, 4].map((s) => ['down', s, 100]), ['down', 0, 100]],
  march: [...[1, 2, 3, 4, 1, 2, 3, 4].map((s) => ['down', s, 200]), ['down', 0, 100]],
  dance: [...[1, 2, 3, 4].flatMap((s) => [['left', s, 100], ['right', s, 200]]), ['down', 0, 100]],
};

/** The pose after standing still for `ms`. No `facing` means keep looking the same way. */
FW.idlePose = (id, ms) => {
  if (ms >= SLEEP_AFTER) return { facing: 'down', step: Math.floor(ms / 900) % 2, blink: true, sit: true, asleep: true };

  const { fidgets } = FW.skins[id] ?? FW.skins.cat;
  const t = ms % CYCLE;
  let at = t - 4000;
  if (at >= 0) {
    for (const [facing, step, length] of FIDGETS[fidgets[Math.floor(ms / CYCLE) % fidgets.length]]) {
      if (at < length) return { facing, step };
      at -= length;
    }
  }
  const blink = (t >= 1500 && t < 1700) || (t >= 3100 && t < 3300);
  return { step: Math.floor(t / 600) % 2 ? -1 : 0, blink };
};

/** Turn around, wiggle, spin, and land with a hop. Null once it's over. */
FW.tauntPose = (ms) => {
  if (ms < 560) return { facing: 'up', step: ms % 280 < 140 ? 1 : 3, tilt: ms % 160 < 80 ? -12 : 12, lift: 0 };
  if (ms < 880) return { facing: ['left', 'down', 'right', 'up'][Math.floor((ms - 560) / 80) % 4], step: 0, tilt: 0, lift: 0 };
  if (ms < 1240) return { facing: 'down', step: 2, tilt: 0, lift: Math.sin(((ms - 880) / 360) * Math.PI) * 18 };
  return null;
};
