// The character itself: input, movement and drawing.
(() => {
  if (!FW.site) return;

  const WALK = 300; // px per second
  const RUN = 620;
  const EDGE = 64; // this close to the top or bottom, walking scrolls instead
  const HALF = 24;
  const REACH = 60; // a button jumped to stays selected until it's this far away
  const HOP = 260; // ms
  const MOVES = ['up', 'left', 'down', 'right', 'run'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const { page } = FW;

  let settings = null;
  let actions = {}; // key code -> action
  const held = new Set();
  const swallowed = new Set();
  let x = 0;
  let y = 0;
  let facing = 'down';
  let target = null;
  let pinned = null; // the button the last quick key went to
  let jumping = false;
  let queued = null;
  let hoppedAt = -Infinity;
  let tauntedAt = -Infinity;
  let rideUntil = -Infinity;
  let rideDirection = 1;
  let streakedAt = 0;
  let noticeUntil = 0;
  let idleSince = 0;
  let raf = 0;
  let last = 0;
  let lookedAt = 0;

  // ---- What's on screen -------------------------------------------------------------------

  const host = document.createElement('div');
  host.id = 'feedwalker';
  host.style.cssText = 'all: initial; position: fixed; top: 0; left: 0; width: 0; height: 0; z-index: 2147483647; pointer-events: none; display: none;';
  const root = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    .hero, .ring, .label, .bit { position: absolute; top: 0; left: 0; }
    .hero, .ring, .label { will-change: translate; }
    .hero, .bit { image-rendering: pixelated; }
    .hero { width: ${FW.SPRITE.w * 3}px; height: ${FW.SPRITE.h * 3}px; transform-origin: 50% 90%; }
    .ring { box-sizing: border-box; border: 2px solid #fff; border-radius: 10px; outline: 2px solid #17151f; box-shadow: inset 0 0 0 1px #17151f; }
    .label {
      display: flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 8px;
      background: #17151f; color: #fff; border: 1px solid #ffffff40; white-space: nowrap;
      font: 600 12px/18px system-ui, sans-serif;
    }
    kbd { font: inherit; font-size: 11px; line-height: 16px; min-width: 8px; margin-right: -4px; text-align: center; padding: 0 5px; border-radius: 4px; background: #fff; color: #17151f; }
    [hidden] { display: none; }
  `);
  root.adoptedStyleSheets = [sheet];
  const add = (tag, cls) => {
    const el = document.createElement(tag);
    el.className = cls;
    root.append(el);
    return el;
  };
  const ring = add('div', 'ring');
  const hero = add('canvas', 'hero');
  const label = add('div', 'label');
  const labelText = document.createElement('span');
  const labelKey = document.createElement('kbd');
  label.append(labelText, labelKey);
  const drawSkin = FW.painter(hero);
  const effects = FW.effects(root);

  const place = (el, left, top) => { el.style.translate = `${Math.round(left)}px ${Math.round(top)}px`; };

  const placeHero = (lift = 0, tilt = 0) => {
    place(hero, x - hero.offsetWidth / 2, y - hero.offsetHeight / 2 - lift);
    hero.style.rotate = `${tilt}deg`;
  };

  const placeLabel = () => {
    if (label.hidden) return;
    const { clientWidth, clientHeight } = document.documentElement;
    const { offsetWidth: width, offsetHeight: height } = label;
    const left = Math.max(8, Math.min(x - width / 2, clientWidth - width - 8));
    const above = y - hero.offsetHeight / 2 - height - 4;
    const below = y + hero.offsetHeight / 2 + 4;
    // Stay on screen, and off the small icon it's talking about.
    const clear = (top) => {
      if (top < 4 || top + height > clientHeight - 4) return false;
      const r = target?.rect;
      return !r || r.height > 120 || top > r.bottom || top + height < r.top || left > r.right || left + width < r.left;
    };
    place(label, left, clear(above) || !clear(below) ? Math.max(4, above) : below);
  };

  const say = (text, key = '') => {
    label.hidden = !text;
    labelText.textContent = text;
    labelKey.textContent = key;
    labelKey.hidden = !key;
  };

  /** Say something for a moment, in place of the button's name. */
  const notice = (text, ms) => {
    noticeUntil = performance.now() + ms;
    say(text);
    placeLabel();
  };

  const stillPinned = () => {
    if (!pinned?.isConnected || !pinned.checkVisibility()) return false;
    const r = pinned.getBoundingClientRect();
    return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) < REACH;
  };

  /** Feel for the closest button and show what it is. */
  const look = () => {
    lookedAt = performance.now();
    if (!stillPinned()) pinned = null;
    const typing = page.isTyping();
    target = typing ? null : pinned ? page.aim(pinned) : page.find(x, y);
    ring.hidden = !target;
    if (target) {
      const { left, top, width, height } = target.rect;
      ring.style.width = `${width + 8}px`;
      ring.style.height = `${height + 8}px`;
      place(ring, left - 4, top - 4);
    }
    if (lookedAt >= noticeUntil) {
      if (target) say(page.nameOf(target.el), FW.keyName(settings.keys.select));
      else if (typing) say('Typing. Walk again with', 'Esc');
      else say('');
    }
    placeLabel();
  };

  // ---- Moving -----------------------------------------------------------------------------

  const move = (dx, dy, seconds) => {
    const step = ((held.has('run') ? RUN : WALK) * seconds) / Math.hypot(dx, dy);
    const { clientWidth, clientHeight } = document.documentElement;
    const clamp = (v, max) => Math.max(HALF, Math.min(v, max - HALF));
    x = clamp(x + dx * step, clientWidth);
    const nextY = y + dy * step;
    const atEdge = dy > 0 ? nextY > clientHeight - EDGE : dy < 0 && nextY < EDGE;
    const scroller = atEdge && page.scrollerAt(x, y, dy);
    if (scroller) page.scroll(scroller, dy * step * 1.6);
    else y = clamp(nextY, clientHeight);
    facing = dx ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    pinned = null;
  };

  const frame = (now) => {
    raf = 0;
    const seconds = Math.max(0, Math.min(now - last, 50)) / 1000;
    last = now;
    const dx = held.has('right') - held.has('left');
    const dy = held.has('down') - held.has('up');
    const walking = !jumping && (dx !== 0 || dy !== 0);
    const riding = !jumping && now < rideUntil;
    const hop = (now - hoppedAt) / HOP;

    let pose = jumping ? 'jump' : 'stand';
    let step = 0;
    let tilt = 0;
    let ride = 0;
    let lift = hop < 1 ? Math.sin(Math.max(0, hop) * Math.PI) * 16 : 0;

    if (walking) {
      move(dx, dy, seconds);
      if (tauntedAt > 0) noticeUntil = 0;
      tauntedAt = -Infinity;
      pose = 'walk';
      step = 1 + (Math.floor(now / (held.has('run') ? 70 : 120)) % 4);
    }
    const taunt = FW.tauntPose(Math.max(0, now - tauntedAt));
    if (riding) {
      pose = 'ride';
      step = 0;
      facing = rideDirection > 0 ? 'down' : 'up';
      ride = 1 + (Math.floor(now / 110) % 2);
      tilt = Math.sin(now / 130) * 7;
      if (now - streakedAt > 45) {
        streakedAt = now;
        effects.streak(x, y, rideDirection);
      }
    } else if (taunt) {
      pose = 'taunt';
      ({ facing, step, tilt, lift } = taunt);
    }

    hero.dataset.pose = pose;
    drawSkin(settings.skin, facing, step, { ride });
    if (calm.matches) placeHero();
    else placeHero(lift, tilt);

    const busy = walking || riding || taunt || jumping || hop < 1;
    if (!jumping && (now - lookedAt > 60 || !busy)) look();
    else placeLabel();
    if (busy) raf = requestAnimationFrame(frame);
  };

  // Frames only run while something is moving.
  const wake = () => {
    idleSince = performance.now();
    if (raf || !settings?.enabled) return;
    last = idleSince;
    raf = requestAnimationFrame(frame);
  };

  // Standing still: breathe, fidget, doze off, and notice when the page changes underfoot.
  let ticks = 0;
  setInterval(() => {
    if (raf || document.hidden || !settings?.enabled) return;
    ticks++;
    if (!calm.matches) {
      const pose = FW.idlePose(settings.skin, performance.now() - idleSince);
      facing = pose.facing ?? facing;
      drawSkin(settings.skin, facing, pose.step, pose);
      hero.dataset.pose = pose.asleep ? 'asleep' : 'stand';
      if (pose.asleep) {
        ring.hidden = true;
        label.hidden = true;
        if (ticks % 14 === 0) effects.rise('z', x + 10, y - 26);
        return;
      }
    }
    if (ticks % 3 === 0) look();
  }, 100);

  // The page is scrolling under the character, by its own doing or the mouse's: hop on the board.
  const tops = new WeakMap();
  addEventListener('scroll', (event) => {
    const el = event.target === document ? document.scrollingElement : event.target;
    const before = tops.get(el) ?? (el === document.scrollingElement ? 0 : el.scrollTop);
    const moved = el.scrollTop - before;
    tops.set(el, el.scrollTop);
    if (!settings?.enabled || jumping || Math.abs(moved) < 1) return;
    if (el !== document.scrollingElement && !el.contains(document.elementFromPoint(x, y))) return;
    rideDirection = Math.sign(moved);
    rideUntil = performance.now() + 180;
    wake();
  }, { capture: true, passive: true });

  // ---- Quick keys: jump to a button and press it ---------------------------------------------

  const warp = async (frames, duration) => {
    if (calm.matches) return;
    await hero.animate(frames, { duration, easing: 'ease-in-out' }).finished.catch(() => {});
  };
  const shrinkAway = () => warp([{ scale: '1 1' }, { scale: '1.35 0.6', offset: 0.4 }, { scale: '0.1 1.7' }], 130);
  const popIn = () => warp([{ scale: '0.1 1.7' }, { scale: '1.3 0.7', offset: 0.6 }, { scale: '1 1' }], 170);
  const shakeHead = () => warp([0, -9, 9, -9, 9, 0].map((d) => ({ rotate: `${d}deg` })), 320);

  /** Stand under the button so the hop bumps it from below, or on top when there's no room. */
  const standBy = (el) => {
    const { rect } = page.aim(el);
    const tall = hero.offsetHeight;
    const { clientWidth, clientHeight } = document.documentElement;
    const under = rect.bottom + tall <= clientHeight;
    x = Math.max(HALF, Math.min(rect.left + rect.width / 2, clientWidth - HALF));
    y = under ? rect.bottom + tall / 2 - 4 : Math.max(tall / 2, rect.top - tall / 2 + 4);
    facing = under ? 'up' : 'down';
  };

  const jump = async (action) => {
    if (jumping) {
      queued = action;
      return;
    }
    wake();
    const button = FW.site.buttons[action];
    // Right after a jump the character may be standing on the next post, so measure from the button it went to.
    const from = stillPinned() ? page.aim(pinned) : { x, y };
    let el = button && page.buttonFor(button, from);
    if (!el) {
      notice(`No ${FW.names[action]} button here`, 1400);
      shakeHead();
      return;
    }
    jumping = true;
    tauntedAt = -Infinity;
    noticeUntil = 0;
    ring.hidden = true;
    say('');
    try {
      effects.burst('puff', x, y);
      await shrinkAway();
      hero.style.opacity = 0;
      await page.bringIntoView(el, calm.matches);
      if (!el.isConnected) el = page.buttonFor(button, from);
      if (!el) return;
      standBy(el);
      placeHero();
      drawSkin(settings.skin, facing, 0);
      hero.style.opacity = '';
      effects.burst('puff', x, y);
      await popIn();
      pinned = el;
      hoppedAt = performance.now();
      if (!calm.matches) await new Promise((done) => { setTimeout(done, HOP / 3); });
      const spot = page.aim(el);
      const takingBack = button.undone && el.querySelector(button.undone);
      effects.burst(takingBack ? 'puff' : button.burst ?? 'spark', spot.x, spot.y);
      page.press(spot);
    } finally {
      hero.style.opacity = '';
      jumping = false;
      wake();
    }
    if (queued) {
      const next = queued;
      queued = null;
      jump(next);
    }
  };

  // ---- Keys -------------------------------------------------------------------------------

  const swallow = (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.type === 'keydown') swallowed.add(event.code);
  };

  const letGo = () => held.clear();

  const select = () => {
    if (jumping) return;
    wake();
    look();
    if (!target) return;
    page.press(target);
    hoppedAt = performance.now();
  };

  const taunt = () => {
    if (jumping) return;
    tauntedAt = performance.now();
    notice((FW.skins[settings.skin] ?? FW.skins.cat).taunt, 1240);
    effects.burst('spark', x, y - 10, 6, 44);
    wake();
  };

  addEventListener('keydown', (event) => {
    if (!settings || !event.isTrusted || event.isComposing) return;
    const code = FW.codeOf(event);
    const action = actions[code];

    if (page.isTyping()) {
      const leaves = code === 'Escape' || (action === 'exit' && event.key.length > 1);
      if (!settings.enabled || !leaves) return;
      swallow(event);
      document.activeElement.blur();
      wake();
      look();
      return;
    }

    if (!action || event.ctrlKey || event.altKey || event.metaKey) return;
    if (!settings.enabled && action !== 'toggle') return;

    if (action === 'exit') {
      // A real Escape is the best way to close a dialog, so let the site have it.
      const siteGetsIt = code === 'Escape' && page.openDialog();
      if (!siteGetsIt) swallow(event);
      if (!event.repeat) page.leave(siteGetsIt);
      return;
    }

    swallow(event);
    if (MOVES.includes(action)) {
      held.add(action);
      wake();
    } else if (event.repeat) {
      // Holding any other key does it once.
    } else if (action === 'select') {
      select();
    } else if (action === 'taunt') {
      taunt();
    } else if (action === 'toggle') {
      FW.save({ enabled: !settings.enabled });
    } else {
      jump(action);
    }
  }, true);

  addEventListener('keyup', (event) => {
    held.delete(actions[FW.codeOf(event)]);
    if (swallowed.delete(event.code)) swallow(event);
  }, true);

  addEventListener('blur', letGo);
  addEventListener('focusin', () => { if (page.isTyping()) letGo(); }, true);

  // ---- Start ------------------------------------------------------------------------------

  const apply = (next) => {
    settings = next;
    actions = Object.fromEntries(Object.entries(settings.keys).filter(([, code]) => code).map(([action, code]) => [code, action]));
    letGo();
    hero.dataset.skin = settings.skin;
    host.style.display = settings.enabled ? 'block' : 'none';
    wake();
  };

  FW.load().then((loaded) => {
    x = innerWidth / 2;
    y = innerHeight / 2;
    document.documentElement.append(host);
    apply(loaded);
    FW.onChange(apply);
  });

  addEventListener('resize', () => {
    x = Math.min(x, innerWidth - HALF);
    y = Math.min(y, innerHeight - HALF);
    wake();
  });
})();
