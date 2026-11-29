/* Magnification devices: interactive microscope view of a PCB */
Lab.Scope = (() => {
  const { $, el } = Lab;
  const WW = 1200, WH = 750;
  const DEVICES = [
    { id: 'lamp', ic: '💡', name: 'مصباح مكبر 5 ديوبتر', min: 1, max: 2.25, focus: false, round: false, light: true,
      desc: 'عدسة كبيرة مع إضاءة LED حلقية. تكبير حوالي 2.25x — ممتاز للحام العام ورؤية اللوحة كاملة، لكنه لا يكشف العيوب الدقيقة.' },
    { id: 'visor', ic: '🥽', name: 'نظارة مكبرة رأسية', min: 1.5, max: 3.5, focus: false, round: false,
      desc: 'تُلبس على الرأس وتترك اليدين حرتين. عدسات قابلة للتبديل 1.5x–3.5x.' },
    { id: 'loupe', ic: '🔍', name: 'عدسة مكبرة يدوية (Loupe)', min: 2, max: 10, focus: false, round: true,
      desc: 'عدسة صائغ صغيرة 10x لفحص نقاط اللحام والكتابة على القطع بسرعة. تحتاج إضاءة جيدة.' },
    { id: 'stereo', ic: '🔬', name: 'مجهر ستيريو ثنائي العينين', min: 7, max: 45, focus: true, round: true,
      desc: 'رؤية ثلاثية الأبعاد بتكبير 7x–45x ومسافة عمل كبيرة تسمح باللحام تحته. الأداة الاحترافية لإصلاح اللوحات الدقيقة. اضبط البؤرة عند كل تغيير في التكبير.' },
    { id: 'digital', ic: '📷', name: 'مجهر رقمي USB/HDMI', min: 5, max: 150, focus: true, round: false, capture: true,
      desc: 'كاميرا مكبرة تعرض الصورة على شاشة حتى 150x فعليًا، مع التقاط الصور للتوثيق. ممتاز لاكتشاف الشقوق الشعرية والجسور بين أطراف الدارات.' },
  ];
  const DEFECT_INFO = {
    burnt: ['قطعة محترقة', 'بقعة بنية حول مقاومة نتيجة ارتفاع الحرارة.'],
    corrosion: ['تآكل / أكسدة', 'بقع خضراء وبيضاء من أثر الرطوبة قرب الموصل.'],
    missing: ['قطعة مفقودة', 'وسادتان نظيفتان بلا قطعة.'],
    cold: ['لحام بارد', 'نقطة لحام باهتة ومحببة مع شرخ دائري.'],
    tomb: ['قطعة واقفة (Tombstone)', 'قطعة SMD ارتفع أحد طرفيها أثناء اللحام.'],
    bridge: ['جسر لحام', 'قصدير يصل بين طرفين متجاورين لدارة متكاملة.'],
    lifted: ['طرف مرفوع', 'طرف دارة متكاملة لا يلامس الوسادة.'],
    crack: ['شرخ في مسار', 'كسر شعري في مسار نحاسي — يُرى بتكبير عالٍ.'],
  };
  const MINZ = { burnt: 2, corrosion: 2, missing: 3, cold: 6, tomb: 5, bridge: 9, lifted: 11, crack: 14 };

  let cvs, ctx, mini, dev = DEVICES[3], zoom = 7, cx = WW / 2, cy = WH / 2, focus = 50, light = 100, side = false;
  let off = null, octx = null, scene, defects, seed = 1, focusSeed = 0, raf = 0;

  /* --- seeded random --- */
  let rs = 1; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  function generate() {
    rs = seed * 7919 + 13; focusSeed = rnd() * 6;
    scene = { traces: [], vias: [], parts: [], ics: [], texts: [], caps: [] };
    for (let i = 0; i < 70; i++) {
      let x = ri(40, WW - 40), y = ri(40, WH - 40); const pts = [[x, y]];
      for (let k = 0; k < ri(2, 4); k++) { if (k % 2) y = ri(40, WH - 40); else x = ri(40, WW - 40); pts.push([x, y]); }
      scene.traces.push({ pts, w: rnd() < .2 ? 6 : 2.4 });
    }
    for (let i = 0; i < 180; i++) scene.vias.push([ri(20, WW - 20), ri(20, WH - 20)]);
    scene.ics.push({ x: 520, y: 300, n: 16, s: 90, label: 'STM32F1' }, { x: 860, y: 480, n: 10, s: 60, label: 'CH340G' });
    scene.caps.push({ x: 180, y: 160, r: 40 }, { x: 260, y: 560, r: 30 });
    const occupied = (x, y) => scene.ics.some(c => Math.abs(c.x - x) < c.s / 2 + 25 && Math.abs(c.y - y) < c.s / 2 + 25) ||
      scene.caps.some(c => Math.hypot(c.x - x, c.y - y) < c.r + 20) || (x > 1040 && y < 330);
    let tries = 0;
    while (scene.parts.length < 90 && tries++ < 2000) {
      const x = ri(40, WW - 60), y = ri(40, WH - 40);
      if (occupied(x, y) || scene.parts.some(p => Math.abs(p.x - x) < 26 && Math.abs(p.y - y) < 16)) continue;
      const t = rnd() < .5 ? 'R' : 'C';
      scene.parts.push({ x, y, t, rot: rnd() < .5, label: t + ri(1, 99), code: t === 'R' ? ['103', '472', '221', '100', '4R7'][ri(0, 4)] : '' });
    }
    // defects
    defects = [];
    const take = () => scene.parts.splice(ri(0, scene.parts.length - 1), 1)[0];
    let p = take(); p.burnt = true; scene.parts.push(p); defects.push({ type: 'burnt', x: p.x, y: p.y, r: 16 });
    defects.push({ type: 'corrosion', x: 1110, y: 250, r: 16 });
    p = take(); defects.push({ type: 'missing', x: p.x, y: p.y, r: 9, rot: p.rot });
    p = take(); p.cold = true; scene.parts.push(p); defects.push({ type: 'cold', x: p.x + (p.rot ? 0 : 7), y: p.y + (p.rot ? 7 : 0), r: 4 });
    p = take(); p.tomb = true; scene.parts.push(p); defects.push({ type: 'tomb', x: p.x, y: p.y, r: 6 });
    const ic = scene.ics[0], pitch = ic.s / (ic.n + 1);
    const bi = ri(3, ic.n - 4);
    defects.push({ type: 'bridge', x: ic.x - ic.s / 2 + pitch * (bi + 1.5), y: ic.y + ic.s / 2 + 7, r: 3.5, side: 'b' });
    const ic2 = scene.ics[1], pitch2 = ic2.s / (ic2.n + 1); const li = ri(2, ic2.n - 3);
    ic2.lifted = li;
    defects.push({ type: 'lifted', x: ic2.x + ic2.s / 2 + 7, y: ic2.y - ic2.s / 2 + pitch2 * (li + 1), r: 3.5 });
    const tr = scene.traces.find(t => t.w > 3 && Math.abs(t.pts[0][0] - t.pts[1][0]) > 80) || scene.traces[0];
    const [a, b] = tr.pts;
    defects.push({ type: 'crack', x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: 3, vert: a[0] === b[0], w: tr.w });
    defects.forEach(d => d.found = false);
    buildMini(); renderList(); draw();
  }

  /* --- drawing --- */
  function drawScene(c, s, detail) {
    c.fillStyle = '#0d5c36'; c.fillRect(0, 0, WW, WH);
    c.strokeStyle = '#17844e'; c.lineCap = 'round'; c.lineJoin = 'round';
    scene.traces.forEach(t => { c.lineWidth = t.w; c.beginPath(); t.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
    c.fillStyle = '#c98a3a';
    scene.vias.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); });
    if (detail) { c.fillStyle = '#05130b'; scene.vias.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.9, 0, 7); c.fill(); }); }
    // connector
    c.fillStyle = '#111'; c.fillRect(1060, 60, 90, 250);
    for (let i = 0; i < 10; i++) { c.fillStyle = '#e8c35a'; c.fillRect(1085, 72 + i * 23, 40, 9); }
    // caps
    scene.caps.forEach(k => {
      c.fillStyle = '#1d3f8f'; c.beginPath(); c.arc(k.x, k.y, k.r, 0, 7); c.fill();
      c.fillStyle = '#cfd8ea'; c.beginPath(); c.arc(k.x, k.y, k.r, -0.6, 0.6); c.lineTo(k.x, k.y); c.fill();
      c.strokeStyle = '#9fb0d8'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(k.x - k.r * .4, k.y); c.lineTo(k.x + k.r * .4, k.y); c.moveTo(k.x, k.y - k.r * .4); c.lineTo(k.x, k.y + k.r * .4); c.stroke();
    });
    // ICs
    scene.ics.forEach((ic, idx) => {
      const pitch = ic.s / (ic.n + 1), h = ic.s / 2;
      for (let i = 0; i < ic.n; i++) {
        const o = -h + pitch * (i + 1);
        const pw = pitch * 0.45;
        c.fillStyle = '#c98a3a';
        c.fillRect(ic.x + o - pw / 2 - .4, ic.y + h + 2, pw + .8, 12); c.fillRect(ic.x + o - pw / 2 - .4, ic.y - h - 14, pw + .8, 12);
        c.fillRect(ic.x - h - 14, ic.y + o - pw / 2 - .4, 12, pw + .8); c.fillRect(ic.x + h + 2, ic.y + o - pw / 2 - .4, 12, pw + .8);
        c.fillStyle = '#d0d4da';
        c.fillRect(ic.x + o - pw / 2, ic.y + h, pw, 10); c.fillRect(ic.x + o - pw / 2, ic.y - h - 10, pw, 10);
        c.fillRect(ic.x - h - 10, ic.y + o - pw / 2, 10, pw);
        if (ic.lifted === i) { c.fillStyle = '#0d5c36'; c.fillRect(ic.x + h + 2, ic.y + o - pw / 2 - .4, 12, pw + .8); c.fillStyle = '#c98a3a'; c.fillRect(ic.x + h + 6, ic.y + o - pw / 2 + 0.2, 8, pw - .4); c.fillStyle = '#e6e9ed'; c.fillRect(ic.x + h, ic.y + o - pw / 2 - 1.6, 13, pw); }
        else c.fillRect(ic.x + h, ic.y + o - pw / 2, 10, pw);
      }
      c.fillStyle = '#1a1a1a'; c.fillRect(ic.x - h, ic.y - h, ic.s, ic.s);
      c.fillStyle = '#333'; c.beginPath(); c.arc(ic.x - h + 8, ic.y - h + 8, 3, 0, 7); c.fill();
      c.fillStyle = '#bbb'; c.font = `${ic.s / 9}px monospace`; c.textAlign = 'center'; c.fillText(ic.label, ic.x, ic.y + 3);
    });
    // parts
    scene.parts.forEach(p => {
      c.save(); c.translate(p.x, p.y); if (p.rot) c.rotate(Math.PI / 2);
      if (p.burnt) { const g = c.createRadialGradient(0, 0, 2, 0, 0, 18); g.addColorStop(0, '#2a1505'); g.addColorStop(1, 'rgba(60,30,5,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill(); }
      c.fillStyle = '#c98a3a'; c.fillRect(-10, -3.5, 5, 7); c.fillRect(5, -3.5, 5, 7);
      if (p.tomb) {
        c.fillStyle = '#0005'; c.fillRect(-6, -2, 12, 6);
        c.fillStyle = '#ddd'; c.fillRect(-9, -3, 3, 6); c.fillStyle = p.t === 'R' ? '#111' : '#b8865b'; c.fillRect(-7, -3, 4, 6); c.fillStyle = '#eee'; c.fillRect(-5, -3.2, 1.8, 6.4);
      } else {
        c.fillStyle = '#d2d6db'; c.fillRect(-8, -3, 3, 6); c.fillRect(5, -3, 3, 6);
        c.fillStyle = p.t === 'R' ? '#111' : '#b8865b'; c.fillRect(-5, -3, 10, 6);
        if (p.cold) { c.fillStyle = '#8b8f95'; c.beginPath(); c.arc(7, 0, 3.4, 0, 7); c.fill(); c.strokeStyle = '#555'; c.lineWidth = .35; c.beginPath(); c.arc(7, 0, 1.8, 0.3, 5.5); c.stroke(); c.fillStyle = '#666'; [[6, -1], [8, 1], [7.5, -1.6]].forEach(([a, b]) => c.fillRect(a, b, .4, .4)); }
        if (detail && p.t === 'R') { c.fillStyle = '#ddd'; c.font = '2.6px monospace'; c.textAlign = 'center'; c.fillText(p.code, 0, 1); }
      }
      c.restore();
      if (detail) { c.fillStyle = '#e9fff2'; c.font = '4px monospace'; c.textAlign = 'center'; c.fillText(p.label, p.x, p.y - (p.rot ? 0 : 7)); }
    });
    // defects needing overlay
    defects.forEach(d => {
      if (d.type === 'corrosion') {
        for (let i = 0; i < 26; i++) { const a = i * 2.4, rr = (i % 7) * 2.2; c.fillStyle = i % 3 ? '#4fbf9a' : '#e6f0e8'; c.globalAlpha = .7; c.beginPath(); c.arc(d.x + Math.cos(a) * rr, d.y + Math.sin(a) * rr * 1.4, 1.3 + (i % 3) * .5, 0, 7); c.fill(); }
        c.globalAlpha = 1;
      }
      if (d.type === 'missing') {
        c.save(); c.translate(d.x, d.y); if (d.rot) c.rotate(Math.PI / 2);
        c.fillStyle = '#c98a3a'; c.fillRect(-10, -3.5, 5, 7); c.fillRect(5, -3.5, 5, 7);
        c.strokeStyle = '#e9fff2'; c.lineWidth = .5; c.strokeRect(-12, -5.5, 24, 11); c.restore();
      }
      if (d.type === 'bridge') { c.fillStyle = '#e3e6ea'; c.beginPath(); c.ellipse(d.x, d.y, 3.2, 1.8, 0, 0, 7); c.fill(); c.fillStyle = '#fff8'; c.beginPath(); c.arc(d.x - .8, d.y - .5, .6, 0, 7); c.fill(); }
      if (d.type === 'crack') {
        c.strokeStyle = side ? '#000' : '#0a3a22'; c.lineWidth = side ? .7 : .45; c.beginPath();
        if (d.vert) { c.moveTo(d.x - d.w, d.y); c.lineTo(d.x - .5, d.y + .6); c.lineTo(d.x + .4, d.y - .3); c.lineTo(d.x + d.w, d.y + .2); }
        else { c.moveTo(d.x, d.y - d.w); c.lineTo(d.x + .6, d.y - .5); c.lineTo(d.x - .3, d.y + .4); c.lineTo(d.x + .2, d.y + d.w); }
        c.stroke();
      }
    });
  }
  function buildMini() {
    mini = document.createElement('canvas'); mini.width = 168; mini.height = 105;
    const m = mini.getContext('2d'); m.scale(168 / WW, 105 / WH); drawScene(m, 0.14, false);
  }
  const scale = () => (cvs.width / WW) * zoom;
  function clampView() {
    const s = scale(), hw = cvs.width / 2 / s, hh = cvs.height / 2 / s;
    cx = hw * 2 >= WW ? WW / 2 : Math.min(WW - hw, Math.max(hw, cx));
    cy = hh * 2 >= WH ? WH / 2 : Math.min(WH - hh, Math.max(hh, cy));
  }
  const idealFocus = () => 50 + 38 * Math.sin(zoom * 0.35 + focusSeed);
  const blurPx = () => dev.focus ? Math.abs(focus - idealFocus()) / 4.5 : 0;

  function draw() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      clampView();
      const s = scale(), W = cvs.width, H = cvs.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      const bright = light * (dev.light ? 1.1 : 1);
      if (!off) { off = document.createElement('canvas'); off.width = W; off.height = H; octx = off.getContext('2d'); }
      octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
      octx.setTransform(s, 0, 0, s, W / 2 - cx * s, H / 2 - cy * s);
      drawScene(octx, s, zoom >= 3);
      ctx.filter = `blur(${blurPx().toFixed(2)}px) brightness(${bright}%)` + (side ? ' contrast(130%)' : '');
      ctx.drawImage(off, 0, 0);
      ctx.filter = 'none';
      ctx.setTransform(s, 0, 0, s, W / 2 - cx * s, H / 2 - cy * s);
      // found markers
      defects.forEach(d => { if (d.found) { ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2 / s; ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 3 / s * 4, 0, 7); ctx.stroke(); } });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (side) { const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#fff2'); g.addColorStop(1, '#0006'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      if (dev.round) { const g = ctx.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .56); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      // minimap
      ctx.globalAlpha = .9; ctx.drawImage(mini, W - 178, H - 115); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(W - 178, H - 115, 168, 105);
      const vw = W / s, vh = H / s;
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2;
      ctx.strokeRect(W - 178 + (cx - vw / 2) * 168 / WW, H - 115 + (cy - vh / 2) * 105 / WH, Math.max(3, vw * 168 / WW), Math.max(3, vh * 105 / WH));
      $('#scope-hud').innerHTML = `${dev.name.split(' ')[0]} | ${zoom.toFixed(1)}x | X:${cx.toFixed(0)} Y:${cy.toFixed(0)}${dev.focus ? ' | ' + (blurPx() < 1.5 ? 'FOCUS ✓' : 'BLUR') : ''}`;
    });
  }

  function renderDevices() {
    const box = $('#scope-devices'); box.innerHTML = '';
    DEVICES.forEach(d => {
      const b = el('button', { class: 'tool-btn' + (d === dev ? ' active' : '') }, `<span class="ti">${d.ic}</span>${d.name}`);
      b.onclick = () => setDevice(d); box.appendChild(b);
    });
    $('#scope-desc').innerHTML = `<b>${dev.ic} ${dev.name}</b><br>${dev.desc}<br><span class="tag">التكبير ${dev.min}x – ${dev.max}x</span>${dev.focus ? '<span class="tag">يحتاج ضبط بؤرة</span>' : ''}${dev.capture ? '<span class="tag">التقاط صور</span>' : ''}`;
  }
  function setDevice(d) {
    dev = d; zoom = Math.max(d.min, Math.min(d.max, zoom));
    const z = $('#scope-zoom'); z.min = d.min; z.max = d.max; z.step = d.max > 20 ? 0.5 : 0.05; z.value = zoom;
    $('#scope-focus').disabled = !d.focus;
    $('#scope-capture').style.display = d.capture ? '' : 'none';
    renderDevices(); syncLabels(); draw();
  }
  function syncLabels() {
    $('#scope-zoom-v').textContent = zoom.toFixed(1) + 'x';
    $('#scope-focus-v').textContent = dev.focus ? focus : '—';
    $('#scope-light-v').textContent = light + '%';
  }
  function renderList() {
    const ul = $('#scope-defects'); ul.innerHTML = '';
    defects.forEach(d => {
      const [n, info] = DEFECT_INFO[d.type];
      ul.appendChild(el('li', { class: d.found ? 'found' : '' }, `${d.found ? '✅' : '⬜'} <b>${n}</b><small>${d.found ? info : 'يحتاج تكبيرًا ≥ ' + effMin(d) + 'x'}</small>`));
    });
    $('#scope-found').textContent = `${defects.filter(d => d.found).length} / ${defects.length}`;
  }
  const effMin = d => d.type === 'crack' && side ? 9 : MINZ[d.type];

  function toWorld(ev) {
    const r = cvs.getBoundingClientRect(), k = cvs.width / r.width;
    const sx = (ev.clientX - r.left) * k, sy = (ev.clientY - r.top) * k, s = scale();
    return [cx + (sx - cvs.width / 2) / s, cy + (sy - cvs.height / 2) / s];
  }
  function tryFind(ev) {
    const [wx, wy] = toWorld(ev), s = scale();
    const d = defects.filter(d => !d.found).map(d => [d, Math.hypot(d.x - wx, d.y - wy)]).filter(([d, dist]) => dist < d.r + 10 / s).sort((a, b) => a[1] - b[1])[0];
    if (!d) return;
    const df = d[0];
    if (zoom < effMin(df)) { Lab.toast(`يبدو أن هناك شيئًا هنا… كبّر إلى ${effMin(df)}x على الأقل للتأكد.${dev.max < effMin(df) ? ' (هذا الجهاز لا يكفي — استخدم مجهرًا)' : ''}`, 'warn'); return; }
    if (blurPx() > 1.5) { Lab.toast('الصورة غير واضحة — اضبط البؤرة أولًا.', 'warn'); return; }
    if (light < 60) { Lab.toast('الإضاءة ضعيفة جدًا لرؤية التفاصيل.', 'warn'); return; }
    df.found = true; Lab.addScore(10, 'اكتشاف عيب: ' + DEFECT_INFO[df.type][0]);
    renderList(); draw();
    if (defects.every(x => x.found)) Lab.modal(`<h2>🔬 ممتاز!</h2><p>اكتشفت جميع العيوب في هذه اللوحة.</p><button class="btn on" id="sc-new">لوحة جديدة</button>`, b => b.querySelector('#sc-new').onclick = () => { Lab.closeModal(); seed++; generate(); });
  }

  function init() {
    cvs = $('#scope-canvas'); ctx = cvs.getContext('2d');
    let drag = null, moved = 0;
    cvs.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, cx, cy]; moved = 0; cvs.setPointerCapture(e.pointerId); });
    cvs.addEventListener('pointermove', e => {
      if (!drag) return;
      const r = cvs.getBoundingClientRect(), k = cvs.width / r.width / scale();
      moved += Math.abs(e.movementX) + Math.abs(e.movementY);
      cx = drag[2] - (e.clientX - drag[0]) * k; cy = drag[3] - (e.clientY - drag[1]) * k; draw();
    });
    cvs.addEventListener('pointerup', e => { if (drag && moved < 6) tryFind(e); drag = null; });
    cvs.addEventListener('wheel', e => {
      e.preventDefault();
      const [wx, wy] = toWorld(e);
      const nz = Math.max(dev.min, Math.min(dev.max, zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
      const f = zoom / nz; cx = wx - (wx - cx) * f; cy = wy - (wy - cy) * f; zoom = nz;
      $('#scope-zoom').value = zoom; syncLabels(); draw();
    }, { passive: false });
    $('#scope-zoom').oninput = e => { zoom = +e.target.value; syncLabels(); draw(); };
    $('#scope-focus').oninput = e => { focus = +e.target.value; syncLabels(); draw(); };
    $('#scope-light').oninput = e => { light = +e.target.value; syncLabels(); draw(); };
    $('#scope-side').onchange = e => { side = e.target.checked; renderList(); draw(); };
    $('#scope-new').onclick = () => { seed++; generate(); };
    $('#scope-capture').onclick = () => {
      const img = el('img', { src: cvs.toDataURL('image/jpeg', .8), title: `${zoom.toFixed(1)}x` });
      $('#scope-captures').prepend(img); Lab.toast('📸 تم التقاط صورة للتوثيق');
    };
    seed = 1 + Math.floor(Math.random() * 1000);
    generate(); setDevice(dev);
  }
  return { init, draw, _state: () => ({ defects, zoom, cx, cy, ideal: idealFocus() }) };
})();
