// Settings, shared by the page scripts and the popup.
const FW = {};

// Everything sits under the left hand, so the right one can stay on the mouse.
FW.defaults = {
  enabled: true,
  skin: 'cat',
  keys: {
    up: 'KeyW',
    left: 'KeyA',
    down: 'KeyS',
    right: 'KeyD',
    run: 'Shift',
    select: 'Space',
    exit: 'Escape',
    toggle: 'Backquote',
    taunt: 'KeyR',
    like: 'KeyF',
    comment: 'KeyC',
    share: 'KeyG',
    save: 'KeyV',
    previous: 'KeyQ',
    next: 'KeyE',
    home: 'Digit1',
    messages: 'Digit2',
    reels: 'Digit3',
  },
};

FW.names = {
  up: 'Up', left: 'Left', down: 'Down', right: 'Right', run: 'Run', select: 'Select', exit: 'Exit', toggle: 'Hide or show', taunt: 'Taunt',
  like: 'Like', comment: 'Comment', share: 'Share', save: 'Save', previous: 'Previous', next: 'Next', home: 'Home', messages: 'Messages', reels: 'Reels',
};

// Only the keys someone changed are stored, so new defaults reach everyone else.
FW.load = async () => {
  const { enabled, skin } = FW.defaults;
  const { binds, ...saved } = await chrome.storage.sync.get({ enabled, skin, binds: {} });
  const taken = new Set(Object.values(binds));
  const keys = {};
  for (const [action, code] of Object.entries(FW.defaults.keys)) keys[action] = binds[action] ?? (taken.has(code) ? '' : code);
  return { ...saved, keys };
};

FW.save = (changes) => chrome.storage.sync.set(changes);

FW.saveKeys = (keys) => {
  const changed = Object.entries(keys).filter(([action, code]) => code !== FW.defaults.keys[action]);
  return FW.save({ binds: Object.fromEntries(changed) });
};

FW.onChange = (callback) => chrome.storage.sync.onChanged.addListener(async () => callback(await FW.load()));

// Keys are stored by physical position, so WASD keeps its shape on any keyboard layout.
FW.codeOf = (event) => event.code.replace(/^Shift(Left|Right)$/, 'Shift').replace('NumpadEnter', 'Enter');

const KEY_NAMES = {
  '': '–',
  Escape: 'Esc', Backquote: '`', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';',
  Quote: "'", Comma: ',', Period: '.', Slash: '/', Backspace: '⌫',
};
FW.keyName = (code) => KEY_NAMES[code] ?? code.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ');
