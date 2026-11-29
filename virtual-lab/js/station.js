/* Multi-purpose soldering station */
Lab.Station = (() => {
  const S = Lab.state.station;
  const { $, el } = Lab;
  let built = false;

  const modules = [
    { id: 'iron', title: '🔥 مكواة اللحام', body: `
      <div class="seg-row"><div><div class="seg" id="iron-set">---</div><div class="seg-lbl">SET °C</div></div>
      <div><div class="seg" id="iron-cur">---</div><div class="seg-lbl">ACT °C</div></div></div>
      <div class="heatbar"><div id="iron-bar"></div></div>
      <label>ضبط الحرارة: <input type="range" id="iron-r" min="200" max="480" step="5"></label>
      <div class="row gap" style="margin-top:.3rem"><button class="btn sm" data-preset="iron:320">320°</button><button class="btn sm" data-preset="iron:350">350°</button><button class="btn sm" data-preset="iron:380">380°</button></div>` },
    { id: 'air', title: '💨 الهواء الساخن', body: `
      <div class="seg-row"><div><div class="seg" id="air-set">---</div><div class="seg-lbl">SET °C</div></div>
      <div><div class="seg" id="air-cur">---</div><div class="seg-lbl">ACT °C</div></div></div>
      <div class="heatbar"><div id="air-bar"></div></div>
      <label>الحرارة: <input type="range" id="air-r" min="100" max="500" step="5"></label>
      <label>تدفق الهواء: <b id="air-flow-v"></b><input type="range" id="air-flow" min="1" max="9" step="1"></label>` },
    { id: 'psu', title: '🔌 مزود طاقة DC', body: `
      <div class="seg-row"><div><div class="seg green" id="psu-v">--.-</div><div class="seg-lbl">VOLT</div></div>
      <div><div class="seg blue" id="psu-a">-.--</div><div class="seg-lbl">AMP</div></div></div>
      <label>الجهد: <b id="psu-v-v"></b><input type="range" id="psu-vr" min="0" max="30" step="0.1"></label>
      <label>حد التيار: <b id="psu-a-v"></b><input type="range" id="psu-ar" min="0.05" max="5" step="0.05"></label>
      <div class="row gap" style="margin-top:.4rem"><button class="btn sm" id="psu-out">OUTPUT: OFF</button><span class="tag" id="psu-mode">CV</span></div>` },
    { id: 'pre', title: '♨️ المسخن السفلي (Preheater)', body: `
      <div class="seg-row"><div><div class="seg" id="pre-set">---</div><div class="seg-lbl">SET °C</div></div>
      <div><div class="seg" id="pre-cur">---</div><div class="seg-lbl">ACT °C</div></div></div>
      <div class="heatbar"><div id="pre-bar"></div></div>
      <label>الحرارة: <input type="range" id="pre-r" min="50" max="250" step="5"></label>` },
    { id: 'fan', title: '🌀 شفاط الدخان', body: `<div style="text-align:center"><span class="fan" id="fan-ic">✇</span><p class="muted small">يسحب أبخرة الفلكس عبر فلتر كربوني. شغّله دائمًا أثناء اللحام.</p></div>` },
    { id: 'usb', title: '🔋 عدّاد USB', body: `<div class="seg-row"><div><div class="seg green" id="usb-v">-.--</div><div class="seg-lbl">V</div></div><div><div class="seg blue" id="usb-a">-.--</div><div class="seg-lbl">A</div></div></div><p class="muted small">لفحص شواحن وكابلات USB وقياس استهلاك الأجهزة.</p>` },
    { id: 'uv', title: '🟣 مصباح UV', body: `<p class="muted small">لمعالجة قناع اللحام (Solder Mask) والغراء فوق البنفسجي بعد إصلاح المسارات.</p><div id="uv-glow" style="height:14px;border-radius:8px;background:#222"></div>` },
    { id: 'lamp', title: '🔍 مصباح مكبر', body: `<p class="muted small">عدسة 5 ديوبتر مع إضاءة LED حلقية لرؤية نقاط اللحام أثناء العمل.</p><div id="lamp-glow" style="height:14px;border-radius:8px;background:#222"></div>` },
  ];
  const toggleable = ['iron', 'air', 'psu', 'pre', 'fan', 'uv', 'lamp', 'usb'];
  const isOn = id => S.on && (id === 'fan' ? S.fan : id === 'uv' ? S.uv : id === 'lamp' ? S.lamp : id === 'usb' ? true : S[id].on);

  function build() {
    const root = $('#station');
    modules.forEach(m => {
      const box = el('div', { class: 'st-mod', id: 'mod-' + m.id });
      const sw = m.id === 'usb' ? '' : `<label class="switch"><input type="checkbox" data-sw="${m.id}"><span></span></label>`;
      box.innerHTML = `<h4><span><i class="st-led" id="led-${m.id}"></i> ${m.title}</span>${sw}</h4>${m.body}`;
      root.appendChild(box);
    });
    // values
    $('#iron-r').value = S.iron.set; $('#air-r').value = S.air.set; $('#air-flow').value = S.air.flow;
    $('#psu-vr').value = S.psu.v; $('#psu-ar').value = S.psu.a; $('#pre-r').value = S.pre.set;

    $('#iron-r').oninput = e => { S.iron.set = +e.target.value; update(); };
    $('#air-r').oninput = e => { S.air.set = +e.target.value; update(); };
    $('#air-flow').oninput = e => { S.air.flow = +e.target.value; update(); };
    $('#pre-r').oninput = e => { S.pre.set = +e.target.value; update(); };
    $('#psu-vr').oninput = e => { S.psu.v = +e.target.value; update(); Lab.emit('psu'); };
    $('#psu-ar').oninput = e => { S.psu.a = +e.target.value; update(); Lab.emit('psu'); };
    $('#psu-out').onclick = () => setOutput(!S.psu.out);
    root.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
      const [k, v] = b.dataset.preset.split(':'); S[k].set = +v; $('#' + k + '-r').value = v; update();
    });
    root.querySelectorAll('[data-sw]').forEach(cb => cb.onchange = () => {
      const id = cb.dataset.sw;
      if (!S.on && cb.checked) { cb.checked = false; Lab.toast('شغّل المفتاح الرئيسي للمحطة أولًا', 'warn'); return; }
      if (['fan', 'uv', 'lamp'].includes(id)) S[id] = cb.checked; else S[id].on = cb.checked;
      if (id === 'psu' && !cb.checked) setOutput(false, true);
      if (id === 'iron' && cb.checked && !S.fan) Lab.toast('نصيحة: شغّل شفاط الدخان قبل اللحام 🌀', 'warn');
      update(); Lab.emit('psu');
    });
    $('#st-main').onclick = () => {
      S.on = !S.on;
      if (!S.on) {
        S.iron.on = S.air.on = S.psu.on = S.pre.on = S.fan = S.uv = S.lamp = false; S.psu.out = false;
        root.querySelectorAll('[data-sw]').forEach(cb => cb.checked = false);
      }
      Lab.toast(S.on ? 'تم تشغيل محطة اللحام' : 'تم إطفاء محطة اللحام', S.on ? 'ok' : '');
      update(); Lab.emit('psu');
    };
    built = true;
    update();
  }

  function setOutput(v, silent) {
    if (v && (!S.on || !S.psu.on)) { Lab.toast('شغّل وحدة مزود الطاقة DC أولًا', 'warn'); return; }
    S.psu.out = v;
    if (!silent) Lab.toast(v ? `تم تفعيل خرج المزود: ${S.psu.v.toFixed(1)}V` : 'تم فصل خرج المزود');
    update(); Lab.emit('psu');
  }

  function update() {
    if (!built) return;
    $('#st-main').classList.toggle('on', S.on);
    toggleable.forEach(id => {
      $('#mod-' + id).classList.toggle('off', !isOn(id));
      const led = $('#led-' + id);
      const heating = ['iron', 'air', 'pre'].includes(id) && isOn(id) && Math.abs(S[id].set - S[id].cur) > 8;
      led.className = 'st-led' + (heating ? ' heat' : isOn(id) ? ' on' : '');
    });
    ['iron', 'air', 'pre'].forEach(id => {
      const on = isOn(id);
      $('#' + id + '-set').textContent = on ? S[id].set : '---';
      $('#' + id + '-cur').textContent = on || S[id].cur > 50 ? Math.round(S[id].cur) : '---';
      $('#' + id + '-set').classList.toggle('dim', !on);
      $('#' + id + '-bar').style.width = Math.min(100, (S[id].cur / 500) * 100) + '%';
    });
    $('#air-flow-v').textContent = S.air.flow;
    $('#psu-v-v').textContent = S.psu.v.toFixed(1) + ' V';
    $('#psu-a-v').textContent = S.psu.a.toFixed(2) + ' A';
    const pOn = isOn('psu');
    const draw = S.psu.out && Lab.boardCurrent ? Lab.boardCurrent() : 0;
    const cc = draw > S.psu.a;
    $('#psu-v').textContent = pOn ? (S.psu.out ? (cc ? (S.psu.a * 0.4).toFixed(1) : S.psu.v.toFixed(1)) : S.psu.v.toFixed(1)) : '--.-';
    $('#psu-a').textContent = pOn ? (S.psu.out ? Math.min(draw, S.psu.a).toFixed(2) : '0.00') : '-.--';
    $('#psu-mode').textContent = cc ? 'CC ⚠' : 'CV';
    $('#psu-out').textContent = 'OUTPUT: ' + (S.psu.out ? 'ON' : 'OFF');
    $('#psu-out').classList.toggle('on', S.psu.out);
    $('#fan-ic').classList.toggle('spin', isOn('fan'));
    $('#usb-v').textContent = S.on ? '5.08' : '-.--';
    $('#usb-a').textContent = S.on ? '0.00' : '-.--';
    $('#uv-glow').style.background = isOn('uv') ? 'linear-gradient(90deg,#7c3aed,#c084fc)' : '#222';
    $('#uv-glow').style.boxShadow = isOn('uv') ? '0 0 16px #a855f7' : 'none';
    $('#lamp-glow').style.background = isOn('lamp') ? '#fffbe6' : '#222';
    $('#lamp-glow').style.boxShadow = isOn('lamp') ? '0 0 16px #fff6' : 'none';
    Lab.emit('update');
  }

  // thermal simulation
  setInterval(() => {
    let changed = false;
    ['iron', 'air', 'pre'].forEach(id => {
      const m = S[id], target = isOn(id) ? m.set : 25;
      const rate = isOn(id) ? (id === 'pre' ? 0.06 : 0.14) : 0.035;
      const before = m.cur;
      m.cur += (target - m.cur) * rate;
      if (Math.abs(target - m.cur) < 1) m.cur = target;
      if (Math.round(before) !== Math.round(m.cur)) changed = true;
    });
    if (changed) update();
  }, 250);

  /* ---------- solder joint practice ---------- */
  let holdStart = 0, holdTimer = null;
  function drawJoint(kind) {
    const svg = $('#sp-svg');
    const base = `<rect x="0" y="0" width="300" height="180" fill="#0d5c36"/>
      <rect x="0" y="120" width="300" height="60" fill="#0a4a2b"/>
      <ellipse cx="150" cy="120" rx="48" ry="10" fill="#c98a3a"/>
      <rect x="146" y="20" width="8" height="140" fill="#b9bec5"/>`;
    let joint = '';
    if (kind === 'good') joint = `<path d="M104 120 Q140 112 146 60 L154 60 Q160 112 196 120 Z" fill="#d9dde3"/><path d="M118 116 Q142 108 147 70" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
    else if (kind === 'cold') joint = `<ellipse cx="150" cy="100" rx="26" ry="22" fill="#8b9097"/><circle cx="140" cy="95" r="2" fill="#666"/><circle cx="158" cy="105" r="2" fill="#666"/><circle cx="150" cy="88" r="1.5" fill="#666"/>`;
    else if (kind === 'burnt') joint = `<ellipse cx="150" cy="122" rx="70" ry="16" fill="#3b2a12" opacity=".8"/><path d="M110 120 Q140 116 146 80 L154 80 Q160 116 190 120 Z" fill="#9a9a90"/><ellipse cx="150" cy="124" rx="50" ry="6" fill="none" stroke="#000" stroke-dasharray="4 3"/>`;
    else if (kind === 'dull') joint = `<path d="M108 120 Q140 112 146 66 L154 66 Q160 112 192 120 Z" fill="#a4a8ae"/>`;
    else if (kind === 'heating') joint = `<rect x="160" y="10" width="14" height="90" fill="#777" transform="rotate(35 167 55)"/><circle cx="152" cy="110" r="10" fill="#fb923c" class="molten-glow"/>`;
    svg.innerHTML = base + joint;
  }
  function initPractice() {
    drawJoint('none');
    const btn = $('#sp-hold');
    const start = e => {
      e.preventDefault();
      if (!isOn('iron')) { Lab.toast('شغّل المكواة أولًا من محطة اللحام', 'warn'); return; }
      holdStart = performance.now();
      drawJoint('heating');
      holdTimer = setInterval(() => {
        const t = (performance.now() - holdStart) / 1000;
        $('#sp-bar').style.width = Math.min(100, t / 7 * 100) + '%';
      }, 50);
    };
    const end = () => {
      if (!holdStart) return;
      clearInterval(holdTimer);
      const t = (performance.now() - holdStart) / 1000; holdStart = 0;
      evaluate(t);
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
  }
  function evaluate(t) {
    const alloy = $('#sp-alloy').value, flux = $('#sp-flux').checked;
    const T = S.iron.cur;
    const [melt, lo, hi] = alloy === 'sn63' ? [183, 300, 350] : [217, 340, 390];
    let kind, msg, pts = 0;
    if (T < melt + 40) { kind = 'cold'; msg = `❌ <b>القصدير لم ينصهر جيدًا</b> — حرارة الطرف ${Math.round(T)}°م منخفضة جدًا لهذا النوع (المطلوب ${lo}–${hi}°م).`; }
    else if (T > hi + 50 || t > 5.5) { kind = 'burnt'; msg = `🔥 <b>لحام محروق</b> — حرارة زائدة أو وقت طويل (${t.toFixed(1)} ث). احترق الفلكس وقد ينفصل المسار النحاسي.`; }
    else if (t < 1.2) { kind = 'cold'; msg = `❄️ <b>لحام بارد</b> — الوقت قصير (${t.toFixed(1)} ث). سخّن الطرف والنقطة معًا 2–3 ثوانٍ.`; }
    else if (T < lo) { kind = 'dull'; msg = `⚠️ <b>لحام مقبول لكنه باهت</b> — الحرارة ${Math.round(T)}°م أقل من المثالي.`; pts = 3; }
    else if (!flux) { kind = 'dull'; msg = `⚠️ <b>لحام باهت</b> — بدون فلكس لم يتبلل القصدير جيدًا على النحاس.`; pts = 3; }
    else { kind = 'good'; msg = `✅ <b>لحام ممتاز!</b> شكل مخروطي لامع مقعّر يغطي الحلقة. (${Math.round(T)}°م، ${t.toFixed(1)} ث)`; pts = 8; }
    if (!S.fan) msg += '<br><span class="muted small">🌀 تذكير: كان شفاط الدخان مطفأً.</span>';
    drawJoint(kind);
    $('#sp-result').innerHTML = msg;
    if (pts) Lab.addScore(pts, 'تمرين اللحام');
    setTimeout(() => { $('#sp-bar').style.width = '0'; }, 800);
  }

  return { build, update, isOn, setOutput, initPractice };
})();
