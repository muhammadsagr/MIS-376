/* Core: shared state, event bus, UI helpers */
const Lab = (() => {
  const SAVE_KEY = 'vlab-state-v1';
  const defaults = () => ({
    score: 0,
    inventory: {},          // partKey -> count
    stock: null,            // drawer stock, set by cabinet
    station: {
      on: false,
      iron: { on: false, set: 350, cur: 25 },
      air:  { on: false, set: 320, cur: 25, flow: 4 },
      psu:  { on: false, v: 9.0, a: 0.5, out: false },
      pre:  { on: false, set: 120, cur: 25 },
      fan: false, uv: false, lamp: false
    }
  });

  let state = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (saved) {
      state.score = saved.score || 0;
      state.inventory = saved.inventory || {};
      state.stock = saved.stock || null;
    }
  } catch (e) {}

  const listeners = {};
  const on = (ev, fn) => (listeners[ev] = listeners[ev] || []).push(fn);
  const emit = (ev, data) => (listeners[ev] || []).forEach(fn => fn(data));

  const save = () => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        score: state.score, inventory: state.inventory, stock: state.stock
      }));
    } catch (e) {}
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, html = '') => {
    const e = document.createElement(tag);
    for (const k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (html) e.innerHTML = html;
    return e;
  };

  const toast = (msg, type = '') => {
    const t = el('div', { class: 'toast ' + type }, msg);
    const box = $('#toasts'); box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = '.4s'; }, 3800);
    setTimeout(() => t.remove(), 4300);
  };

  const addScore = (n, reason) => {
    state.score = Math.max(0, state.score + n);
    if (reason) toast((n >= 0 ? '+' : '') + n + ' نقطة — ' + reason, n >= 0 ? 'ok' : 'bad');
    save(); emit('update');
  };

  const addInv = (key, n = 1) => {
    state.inventory[key] = (state.inventory[key] || 0) + n;
    if (state.inventory[key] <= 0) delete state.inventory[key];
    save(); emit('inventory'); emit('update');
  };
  const invCount = () => Object.values(state.inventory).reduce((a, b) => a + b, 0);

  const modal = (html, mount) => {
    $('#modal-content').innerHTML = html;
    $('#modal').hidden = false;
    if (mount) mount($('#modal-content'));
  };
  const closeModal = () => { $('#modal').hidden = true; };

  // simple beep for continuity tester
  let actx = null;
  const beep = (freq = 2400, ms = 250) => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = freq; o.type = 'square'; g.gain.value = 0.04;
      o.connect(g); g.connect(actx.destination); o.start();
      setTimeout(() => o.stop(), ms);
    } catch (e) {}
  };

  const fmtOhm = v => {
    if (!isFinite(v)) return 'OL';
    if (v >= 1e6) return (v / 1e6).toFixed(2) + ' MΩ';
    if (v >= 1e3) return (v / 1e3).toFixed(2) + ' kΩ';
    return v.toFixed(1) + ' Ω';
  };
  const fmtCap = v => {
    if (v >= 1e-6) return (v * 1e6).toFixed(1) + ' µF';
    if (v >= 1e-9) return (v * 1e9).toFixed(1) + ' nF';
    return (v * 1e12).toFixed(0) + ' pF';
  };
  const jitter = (v, pct) => v * (1 + (Math.random() * 2 - 1) * pct);

  return { state, defaults, on, emit, save, $, $$, el, toast, addScore, addInv, invCount,
    modal, closeModal, beep, fmtOhm, fmtCap, jitter, SAVE_KEY };
})();
