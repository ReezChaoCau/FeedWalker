const $ = (selector) => document.querySelector(selector);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const HINT = 'Click a key to change it.';
// Holding these is a browser shortcut, and Tab moves around this popup.
const OFF_LIMITS = /^(Control|Alt|Meta|CapsLock|Tab|$)/;

let settings = structuredClone(FW.defaults);
let waiting = null;

const painters = Object.entries(FW.skins).map(([id, { name }]) => {
  const label = document.createElement('label');
  const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'skin', value: id });
  const canvas = document.createElement('canvas');
  const text = Object.assign(document.createElement('span'), { textContent: name });
  label.append(input, canvas, text);
  $('.skins').append(label);
  input.addEventListener('change', () => FW.save({ skin: id }));
  const paint = FW.painter(canvas);
  paint(id, 'down', 0);
  return { id, paint, label };
});

const render = () => {
  $('#enabled').checked = settings.enabled;
  $(`.skins [value="${settings.skin}"]`).checked = true;
  for (const [action, code] of Object.entries(settings.keys)) {
    const button = $(`[data-action="${action}"]`);
    button.classList.toggle('waiting', waiting === action);
    button.querySelector('kbd').textContent = waiting === action ? '…' : FW.keyName(code);
  }
};

const wait = (action, hint = action ? `Press a key for ${FW.names[action]}.` : HINT) => {
  waiting = action;
  $('#hint').textContent = hint;
  render();
};

const bind = (action, code) => {
  const keys = { ...settings.keys };
  const other = Object.keys(keys).find((a) => a !== action && keys[a] === code);
  if (other) keys[other] = keys[action];
  keys[action] = code;
  settings = { ...settings, keys };
  FW.saveKeys(keys);
  wait(null, other ? `Swapped with ${FW.names[other]}.` : HINT);
};

for (const button of document.querySelectorAll('[data-action]')) {
  const { action } = button.dataset;
  button.addEventListener('click', () => wait(waiting === action ? null : action));
  button.addEventListener('blur', () => { if (waiting === action) wait(null); });
}

addEventListener('keydown', (event) => {
  if (!waiting) return;
  const code = FW.codeOf(event);
  if (OFF_LIMITS.test(code)) return;
  event.preventDefault();
  event.stopPropagation();
  bind(waiting, code);
}, true);

$('#enabled').addEventListener('change', (event) => FW.save({ enabled: event.target.checked }));
$('#reset').addEventListener('click', () => {
  settings = { ...settings, keys: FW.defaults.keys };
  FW.saveKeys(FW.defaults.keys);
  wait(null, 'Keys are back to normal.');
});

// The chosen character walks on the spot, and so does whichever one you point at.
let step = 0;
setInterval(() => {
  step = (step % 4) + 1;
  for (const { id, paint, label } of painters) {
    paint(id, 'down', !calm.matches && (id === settings.skin || label.matches(':hover')) ? step : 0);
  }
}, 140);

const show = (next) => { settings = next; render(); };
wait(null);
FW.load().then(show);
FW.onChange(show);
