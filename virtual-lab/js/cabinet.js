/* Component drawer cabinets + inventory + resistor colour calculator */
Lab.Cabinet = (() => {
  const { $, el, state } = Lab;
  let filter = 'all', openKey = null;

  function initStock() {
    if (state.stock) return;
    state.stock = {};
    Object.keys(Lab.PARTS).forEach(k => state.stock[k] = 4 + Math.floor(Math.random() * 16));
    Lab.save();
  }

  function render() {
    const f = $('#cab-filter');
    f.innerHTML = '';
    [['all', 'الكل'], ...Object.entries(Lab.FAMS)].forEach(([k, n]) => {
      const b = el('button', { class: 'btn sm' + (filter === k ? ' on' : '') }, n);
      b.onclick = () => { filter = k; render(); };
      f.appendChild(b);
    });
    const cab = $('#cabinet');
    cab.innerHTML = '';
    Object.entries(Lab.PARTS).forEach(([k, p]) => {
      if (filter !== 'all' && p.fam !== filter) return;
      const q = state.stock[k];
      const d = el('div', { class: 'drawer' + (openKey === k ? ' open' : '') },
        `<span class="qty ${q < 3 ? 'low' : ''}">${q}</span>${Lab.partIcon(k)}<div class="lbl">${p.name}</div>`);
      d.onclick = () => openDrawer(k);
      cab.appendChild(d);
    });
    renderInv();
  }

  function details(k) {
    const p = Lab.PARTS[k];
    const rows = [];
    if (p.fam === 'resistor') {
      const names = Lab.resBands(p.value).map(h => (Lab.COLORS.find(c => c[1] === h) || ['ذهبي'])[0]);
      rows.push(['القيمة', Lab.fmtOhm(p.value)], ['الألوان', names.join(' – ')], ['الفحص', 'وضع الأوم Ω — القراءة ضمن ±5%']);
    }
    if (p.fam === 'cap-e' || p.fam === 'cap-smd') rows.push(['السعة', Lab.fmtCap(p.value)], ['الفحص', 'وضع السعة (F) بعد تفريغ المكثف'], ['قطبية', p.polar ? 'نعم — الشريط يدل على السالب' : 'لا']);
    if (p.fam === 'diode' || p.fam === 'led') rows.push(['جهد الانحياز الأمامي', p.vf + ' V'], ['الفحص', 'وضع الدايود ▶| — أمامي قيمة، عكسي OL'], ['قطبية', 'الكاثود = الشريط / الطرف القصير']);
    if (p.fam === 'bjt') rows.push(['النوع', p.kind], ['الفحص', 'وضع الدايود بين B-E و B-C ≈ 0.65V']);
    if (p.fam === 'ic') rows.push(['الغلاف', 'SOIC-8 سطحي'], ['الفك', 'بالهواء الساخن 320–350°م']);
    if (p.fam === 'fuse') rows.push(['التيار', p.amps + ' A'], ['الفحص', 'وضع الاستمرارية — صفارة = سليم']);
    return rows.map(r => `<b>${r[0]}</b><span>${r[1]}</span>`).join('');
  }

  function openDrawer(k) {
    openKey = k; render();
    const p = Lab.PARTS[k];
    Lab.modal(`<h3>🗄️ درج: ${p.name}</h3>
      <div style="background:#0f1822;border-radius:10px;padding:.5rem;margin:.5rem 0">${Lab.partIcon(k)}</div>
      <div class="kv">${details(k)}<b>الكمية في الدرج</b><span id="dq">${state.stock[k]}</span><b>في مخزونك</b><span id="iq">${state.inventory[k] || 0}</span></div>
      <div class="row gap" style="margin-top:1rem">
        <button class="btn on" id="take1">أخذ قطعة واحدة</button>
        <button class="btn" id="take5">أخذ 5 قطع</button>
        <button class="btn ghost" id="ret1">إرجاع قطعة</button>
      </div>`, box => {
      const take = n => {
        n = Math.min(n, state.stock[k]);
        if (n <= 0) { Lab.toast('الدرج فارغ!', 'bad'); return; }
        state.stock[k] -= n; Lab.addInv(k, n);
        box.querySelector('#dq').textContent = state.stock[k];
        box.querySelector('#iq').textContent = state.inventory[k] || 0;
        Lab.toast(`أُضيفت ${n} × ${p.name} إلى مخزونك`, 'ok'); render();
      };
      box.querySelector('#take1').onclick = () => take(1);
      box.querySelector('#take5').onclick = () => take(5);
      box.querySelector('#ret1').onclick = () => {
        if (!state.inventory[k]) return;
        state.stock[k]++; Lab.addInv(k, -1);
        box.querySelector('#dq').textContent = state.stock[k];
        box.querySelector('#iq').textContent = state.inventory[k] || 0; render();
      };
    });
  }

  function renderInv() {
    const ul = $('#inventory');
    const keys = Object.keys(state.inventory);
    ul.innerHTML = keys.length ? '' : '<li class="muted">المخزون فارغ — افتح الأدراج وخذ قطع الغيار.</li>';
    keys.forEach(k => ul.appendChild(el('li', {}, `<span>${Lab.PARTS[k].name}</span><span class="n">${state.inventory[k]}</span>`)));
  }

  /* resistor colour code calculator */
  const bandOpts = {
    b1: Lab.COLORS.slice(1).map((c, i) => [i + 1, c[0], c[1]]),
    b2: Lab.COLORS.map((c, i) => [i, c[0], c[1]]),
    m: [...Lab.COLORS.slice(0, 7).map((c, i) => [Math.pow(10, i), c[0], c[1]]), [0.1, 'ذهبي', '#c9a227'], [0.01, 'فضي', '#c0c0c0']],
    t: [[1, 'بني ±1%', '#7b3f12'], [2, 'أحمر ±2%', '#d61f1f'], [5, 'ذهبي ±5%', '#c9a227'], [10, 'فضي ±10%', '#c0c0c0']]
  };
  const sel = { b1: 1, b2: 0, m: 2, t: 2 };
  function initRes() {
    const box = $('#res-selects');
    const labels = { b1: 'الحلقة 1', b2: 'الحلقة 2', m: 'المضاعف', t: 'التفاوت' };
    Object.keys(bandOpts).forEach(k => {
      const s = el('select');
      bandOpts[k].forEach((o, i) => s.appendChild(el('option', { value: i }, o[1])));
      s.value = sel[k];
      s.onchange = () => { sel[k] = +s.value; drawRes(); };
      const l = el('label', {}, labels[k]); l.appendChild(s); box.appendChild(l);
    });
    drawRes();
  }
  function drawRes() {
    const c = k => bandOpts[k][sel[k]];
    const v = (c('b1')[0] * 10 + c('b2')[0]) * c('m')[0];
    $('#res-svg').innerHTML = `<line x1="10" y1="35" x2="290" y2="35" stroke="#aaa" stroke-width="5"/>
      <rect x="70" y="12" width="160" height="46" rx="20" fill="#e8cf9a"/>
      <rect x="95" y="12" width="14" height="46" fill="${c('b1')[2]}"/><rect x="122" y="12" width="14" height="46" fill="${c('b2')[2]}"/>
      <rect x="149" y="12" width="14" height="46" fill="${c('m')[2]}"/><rect x="195" y="12" width="14" height="46" fill="${c('t')[2]}"/>`;
    $('#res-result').textContent = `${Lab.fmtOhm(v)}  ±${c('t')[0]}%`;
  }

  function init() { initStock(); render(); initRes(); Lab.on('inventory', () => { renderInv(); }); }
  return { init, render };
})();
