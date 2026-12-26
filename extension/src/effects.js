// Small pixel particles. They animate on their own and remove themselves when they're done.
FW.effects = (root) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SHAPES = {
    puff: ['##', '##'],
    spark: ['.#.', '###', '.#.'],
    heart: ['.#.#.', '#####', '#####', '.###.', '..#..'],
    z: ['####', '..#.', '.#..', '####'],
    streak: ['#', '#', '#', '#', '#', '#'],
  };
  const COLORS = {
    puff: ['#ffffff', '#c9d2f2', '#8f9cc9'], spark: ['#ffd166', '#ff9d4d', '#fff3c4'], heart: ['#ff3b5c', '#ff7a93'], z: ['#8f9cc9'], streak: ['#8f9cc9', '#b9c4ea'],
  };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const fly = (shape, [fromX, fromY], [toX, toY], duration) => {
    if (calm.matches) return;
    const rows = SHAPES[shape];
    const bit = document.createElement('canvas');
    bit.className = 'bit';
    bit.width = rows[0].length;
    bit.height = rows.length;
    bit.style.width = `${bit.width * 3}px`;
    const g = bit.getContext('2d');
    g.fillStyle = pick(COLORS[shape]);
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') g.fillRect(x, y, 1, 1); }));
    root.append(bit);
    const at = (x, y) => `${Math.round(x)}px ${Math.round(y)}px`;
    bit.animate(
      [{ translate: at(fromX, fromY), opacity: 1 }, { opacity: 1, offset: 0.6 }, { translate: at(toX, toY), opacity: 0 }],
      { duration, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)', fill: 'forwards' },
    ).onfinish = () => bit.remove();
  };

  return {
    /** A ring of pieces flying out from a point. */
    burst(shape, x, y, count = 8, reach = 34) {
      for (let i = 0; i < count; i++) {
        const angle = ((i + Math.random() * 0.6) / count) * 2 * Math.PI;
        const far = reach * (0.7 + Math.random() * 0.5);
        fly(shape, [x + Math.cos(angle) * 8, y + Math.sin(angle) * 8], [x + Math.cos(angle) * far, y + Math.sin(angle) * far], 380 + Math.random() * 180);
      }
    },
    rise: (shape, x, y) => fly(shape, [x, y], [x + 14, y - 34], 1300),
    /** Wind going past, against the direction of travel. */
    streak: (x, y, direction) => {
      const side = x + (Math.random() - 0.5) * 76;
      fly('streak', [side, y + direction * 34], [side, y - direction * 40], 260);
    },
  };
};
