// Everything the character can do to the page: feel for buttons, press them, scroll, leave.
FW.page = (() => {
  const REACH = 44;
  const BIG = 120;
  const CLICKABLE = [
    'a[href]', 'button', 'input:not([type="hidden"])', 'textarea', 'select', 'summary', 'label', '[contenteditable="true"]',
    ...['button', 'link', 'textbox', 'tab', 'menuitem', 'checkbox', 'radio', 'switch', 'option'].map((r) => `[role="${r}"]`),
  ].join();
  const FIELD = 'textarea, select, [contenteditable="true"], input:not([type="button"], [type="submit"], [type="checkbox"], [type="radio"], [type="file"], [type="range"])';

  // Points around the character, close enough together that a 24px icon can't slip between them.
  const FEELERS = [[0, 0]];
  for (const [radius, count] of [[12, 6], [23, 10], [34, 14], [REACH, 18]]) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * 2 * Math.PI;
      FEELERS.push([Math.cos(a) * radius, Math.sin(a) * radius]);
    }
  }

  const clickableFrom = (hit) => {
    const el = hit.closest(CLICKABLE);
    if (el) return el.matches(':disabled, [aria-disabled="true"]') ? null : el;
    // Photos and rows that only show they're clickable with a hand cursor.
    if (getComputedStyle(hit).cursor !== 'pointer') return null;
    let outer = hit;
    while (outer.parentElement && getComputedStyle(outer.parentElement).cursor === 'pointer') outer = outer.parentElement;
    return outer;
  };

  // Hit-testing (rather than listing every button) means anything covered by a dialog is out of reach.
  const find = (x, y) => {
    const seen = new Set();
    let best = null;
    for (const [fx, fy] of FEELERS) {
      const hit = document.elementFromPoint(x + fx, y + fy);
      const el = hit && clickableFrom(hit);
      if (!el || seen.has(el)) continue;
      seen.add(el);
      const rect = el.getBoundingClientRect();
      const edge = Math.hypot(Math.max(rect.left - x, 0, x - rect.right), Math.max(rect.top - y, 0, y - rect.bottom));
      const centre = Math.hypot(rect.left + rect.width / 2 - x, rect.top + rect.height / 2 - y);
      // A photo is easy to stand on, so a small icon next to it gets the benefit of the doubt.
      const handicap = Math.min(rect.width, rect.height) > BIG ? 30 : 0;
      const score = edge + Math.min(centre, 60) * 0.15 + handicap;
      if (!best || score < best.score) best = { el, hit, rect, score, x: x + fx, y: y + fy };
    }
    return best;
  };

  const nameOf = (el) => {
    const text = el.innerText?.trim().split('\n')[0];
    const isCount = /^[\d.,\s]+[KMB]?$/.test(text);
    const name = el.getAttribute('aria-label') || el.placeholder || (!isCount && text)
      || el.querySelector('[aria-label]')?.getAttribute('aria-label') || el.querySelector('img[alt]')?.alt || text || 'Open';
    return name.length > 32 ? name.slice(0, 31).trimEnd() + '…' : name;
  };

  // The same event sequence a mouse produces, because sites listen for different parts of it.
  const press = ({ el, hit, x, y }) => {
    const on = hit?.isConnected && el.contains(hit) ? hit : el;
    const fire = (Type, name, buttons) => on.dispatchEvent(new Type(name, {
      bubbles: true, cancelable: true, composed: true, view: window, detail: 1, button: 0, buttons,
      clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true,
    }));
    fire(PointerEvent, 'pointerdown', 1);
    fire(MouseEvent, 'mousedown', 1);
    if (el.matches(FIELD)) el.focus();
    fire(PointerEvent, 'pointerup', 0);
    fire(MouseEvent, 'mouseup', 0);
    fire(MouseEvent, 'click', 0);
  };

  /** A target for a button we already know, aimed at its centre. */
  const aim = (el) => {
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    return { el, rect, x, y, hit: document.elementFromPoint(x, y) };
  };

  const isTyping = () => {
    const el = document.activeElement;
    return Boolean(el && (el.isContentEditable || el.matches(FIELD)));
  };

  /** The nearest thing under (x, y) that can still scroll that way. Pinned panels don't scroll the page behind them. */
  const scrollerAt = (x, y, direction) => {
    const root = document.scrollingElement;
    for (let el = document.elementFromPoint(x, y); el; el = el.parentElement) {
      if (el === document.body && el !== root) continue;
      const style = getComputedStyle(el);
      const scrolls = el === root
        ? ![style, getComputedStyle(document.body)].some((s) => s.overflowY === 'hidden')
        : /auto|scroll/.test(style.overflowY);
      const room = direction > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
      if (scrolls && room > 1) return el;
      if (style.position === 'fixed') return null;
    }
    return null;
  };

  let leftover = 0;
  let pagedAt = 0;
  const scroll = (el, distance) => {
    if (getComputedStyle(el).scrollSnapType.includes('mandatory')) {
      // Reels snap back from small nudges, so turn a whole page instead.
      if (performance.now() - pagedAt < 600) return;
      pagedAt = performance.now();
      el.scrollBy({ top: Math.sign(distance) * el.clientHeight, behavior: 'smooth' });
      return;
    }
    leftover += distance;
    const whole = Math.trunc(leftover);
    leftover -= whole;
    el.scrollBy({ top: whole, behavior: 'instant' });
  };

  const openDialog = () => [...document.querySelectorAll(FW.site.dialog)].filter((d) => d.checkVisibility()).at(-1);

  const MIN_ICON = 20; // comments have their own, smaller hearts

  /** The button a quick key means: in the open dialog, or in the post closest to the point `from`. */
  const buttonFor = ({ find: selector, inPost }, from) => {
    const away = (el) => {
      const r = el.getBoundingClientRect();
      return Math.hypot(Math.max(r.left - from.x, 0, from.x - r.right), Math.max(r.top - from.y, 0, from.y - r.bottom));
    };
    const onScreen = (el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    };
    const closest = (els) => els.reduce((best, el) => (!best || away(el) < away(best) ? el : best), undefined);
    const buttonsIn = (parent) => [...parent.querySelectorAll(selector)]
      .filter((el) => {
        const { width, height } = el.getBoundingClientRect();
        return Math.min(width, height) >= MIN_ICON && el.checkVisibility();
      })
      .map((el) => el.closest(CLICKABLE) ?? el)
      .filter((el) => !el.matches(':disabled, [aria-disabled="true"]'));

    const dialog = openDialog();
    if (dialog) {
      const uncovered = (el) => el.contains(aim(el).hit);
      return closest(buttonsIn(dialog)) ?? closest(buttonsIn(document).filter(uncovered));
    }
    if (inPost) {
      // Settle on the post first. Otherwise a missing button here would press one on a neighbouring post.
      const post = closest([...document.querySelectorAll(FW.site.post)].filter((p) => p.checkVisibility()));
      if (post) return closest(buttonsIn(post));
    }
    // No separate posts, as on reels: whatever is on screen beats something nearer but out of sight.
    const all = buttonsIn(document);
    return closest(all.filter(onScreen)) ?? closest(all.filter((el) => away(el) < innerHeight));
  };

  /** Scroll until the button is on screen with room for the character, and wait for the page to settle. */
  const bringIntoView = async (el, instant) => {
    const { top, bottom } = el.getBoundingClientRect();
    if (top >= 0 && bottom <= innerHeight - 70) return;
    const margin = el.style.scrollMargin;
    el.style.scrollMargin = '90px 0 110px';
    el.scrollIntoView({ block: 'nearest', behavior: instant ? 'instant' : 'smooth' });
    el.style.scrollMargin = margin;
    const giveUp = performance.now() + 900;
    let last = NaN;
    for (let still = 0; still < 4 && performance.now() < giveUp;) {
      await new Promise(requestAnimationFrame);
      const now = el.getBoundingClientRect().top;
      still = now === last ? still + 1 : 0;
      last = now;
    }
  };

  const closeButtonOf = (dialog) => {
    const named = dialog.querySelector(FW.site.closeButton) ?? document.querySelector(FW.site.closeButton);
    if (named) return named.closest(CLICKABLE) ?? named;
    // Other languages: look for a wordless icon button in one of the dialog's top corners.
    const box = dialog.getBoundingClientRect();
    return [...dialog.querySelectorAll('button, [role="button"]')].find((b) => {
      const r = b.getBoundingClientRect();
      const nearSide = Math.min(r.left - box.left, box.right - r.right) < 48;
      return b.querySelector('svg') && !b.innerText.trim() && r.top - box.top < 48 && nearSide;
    });
  };

  /** Leave whatever is open: a dialog first, otherwise the page. `sent` means the site already got a real Escape. */
  const leave = (sent) => {
    const dialog = openDialog();
    if (!dialog) {
      if (navigation.canGoBack) history.back();
      return;
    }
    if (!sent) {
      const escape = { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true, composed: true };
      (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', escape));
    }
    setTimeout(() => {
      if (openDialog() !== dialog) return;
      const button = closeButtonOf(dialog);
      if (button) press(aim(button));
      else if (navigation.canGoBack) history.back();
    }, 150);
  };

  return { find, aim, nameOf, press, isTyping, scrollerAt, scroll, openDialog, leave, buttonFor, bringIntoView };
})();
