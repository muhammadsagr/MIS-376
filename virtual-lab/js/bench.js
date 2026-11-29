/* Diagnosis & repair workbench */
Lab.Bench = (() => {
  const { $, el, state } = Lab;
  const S = state.station;

  const LAYOUT = [
    { id: 'F1', need: 'F-1A', x: 160, y: 100, vNom: '0.01 V' },
    { id: 'D1', need: 'D-1N4007', x: 160, y: 230, vNom: '0.66 V' },
    { id: 'C1', need: 'C-100u', x: 280, y: 120, vNom: '8.33 V' },
    { id: 'R1', need: 'R-1k', x: 420, y: 80, vNom: '2.08 V' },
    { id: 'R2', need: 'R-10k', x: 420, y: 170, vNom: '3.10 V ~' },
    { id: 'U1', need: 'U-NE555', x: 430, y: 310, vNom: 'VCC=8.33V | OUT=4.1V ~' },
    { id: 'C2', need: 'C-100n', x: 270, y: 370, vNom: '2.8–5.5 V ~' },
    { id: 'R3', need: 'R-1k', x: 600, y: 300, vNom: '3.42 V ~' },
    { id: 'Q1', need: 'Q-2N2222', x: 715, y: 330, vNom: 'VBE=0.68V | VCE=0.2/8.3V ~' },
    { id: 'R4', need: 'R-220', x: 610, y: 160, vNom: '6.21 V ~' },
    { id: 'LED1', need: 'L-RED', x: 730, y: 100, vNom: '1.92 V ~' },
  ];
  const FAULTS = {
    resistor: ['open', 'drift'], 'cap-e': ['dry', 'short'], 'cap-smd': ['short', 'open'],
    diode: ['short', 'open'], led: ['open'], bjt: ['short', 'open'], ic: ['dead'], fuse: ['blown']
  };
  const VISUAL = { // what you can see with the magnifier
    drift: 'تغيّر لون جسم المقاومة إلى البني الداكن (أثر حرارة زائدة).',
    open: 'لا يوجد أثر واضح — يلزم القياس.',
    dry: 'انتفاخ خفيف في قمة المكثف وتسرب بني حول القاعدة.',
    short: 'لا يوجد أثر واضح — يلزم القياس.',
    blown: 'السلك الداخلي للفيوز مقطوع والزجاج مسودّ.',
    dead: 'شقّ صغير على سطح الدارة المتكاملة بجوار الطرف 8.'
  };
  const TOOLS = [
    { id: 'meter', ic: '📟', name: 'الملتيميتر', hint: 'اختر وضع القياس من الجهاز ثم انقر على القطعة. افصل الطاقة لقياس المقاومة/الاستمرارية/الدايود/السعة، وصِلها لقياس الجهد.' },
    { id: 'loupe', ic: '🔍', name: 'عدسة مكبرة', hint: 'افحص القطعة بصريًا بحثًا عن احتراق أو انتفاخ أو تشققات.' },
    { id: 'iron', ic: '🔥', name: 'مكواة اللحام', hint: 'تصهر لحام القطع ذات الأطراف النافذة، وتلحم القطع الجديدة. تحتاج المكواة مشغّلة على 300°م أو أكثر.' },
    { id: 'air', ic: '💨', name: 'الهواء الساخن', hint: 'لفك قطع SMD (C2 وU1) وإعادة لحامها. الحرارة 300–380°م والتدفق 3–6.' },
    { id: 'pump', ic: '🪠', name: 'شفاط القصدير', hint: 'استخدمه فورًا بعد صهر اللحام بالمكواة لسحب القصدير من الثقوب.' },
    { id: 'wick', ic: '🧵', name: 'شريط سحب القصدير', hint: 'يمتص القصدير المنصهر. يعمل أفضل مع الفلكس.' },
    { id: 'flux', ic: '🧴', name: 'فلكس', hint: 'يحسّن انصهار وتدفق القصدير ويمنع الأكسدة.' },
    { id: 'tweezers', ic: '🥢', name: 'ملقاط ESD', hint: 'لإزالة القطعة بعد فك لحامها، أو لوضع قطعة بديلة من مخزونك في المكان الفارغ.' },
  ];
  const MODES = [
    { id: 'ohm', label: 'Ω أوم' }, { id: 'cont', label: '🔊 استمرارية' }, { id: 'diode', label: '▶| دايود' },
    { id: 'cap', label: 'F سعة' }, { id: 'vdc', label: 'V⎓ جهد' }, { id: 'off', label: 'OFF' }
  ];

  let comps = [], tool = 'meter', mode = 'ohm', selected = null, caseNo = 0, solvedShown = false;

  /* ---------- case generation ---------- */
  function newCase() {
    caseNo++; solvedShown = false; selected = null;
    comps = LAYOUT.map(L => ({
      ...L, fam: Lab.PARTS[L.need].fam, smd: ['cap-smd', 'ic'].includes(Lab.PARTS[L.need].fam),
      actual: { key: L.need, orient: true }, fault: null, origFault: null, state: 'installed',
      flux: false, moltenUntil: 0, rewarded: false, found: false
    }));
    const n = 2 + Math.floor(Math.random() * 2);
    const pool = [...comps].sort(() => Math.random() - 0.5).slice(0, n);
    pool.forEach(c => { const f = FAULTS[c.fam]; c.fault = c.origFault = f[Math.floor(Math.random() * f.length)]; });
    $('#case-title').textContent = 'الحالة #' + caseNo;
    $('#case-symptom').textContent = symptom();
    $('#bench-log').innerHTML = '';
    log(`بدأت الحالة #${caseNo}. عدد القطع التالفة المخفية: ${n}.`, 'warn');
    render(); showInfo();
  }
  function symptom() {
    const f = comps.filter(c => c.fault);
    const s = ['شكوى العميل: الجهاز لا يعمل والليد لا يومض.'];
    if (f.some(c => c.fault === 'short' && ['C1', 'C2', 'D1'].includes(c.id))) s.push('عند التوصيل يسخن المزود ويحدث صوت طقطقة.');
    if (f.some(c => c.id === 'F1')) s.push('سقط الجهاز في مكان رطب ثم انطفأ فجأة.');
    if (f.some(c => c.fault === 'drift' || c.fault === 'dry')) s.push('قبل العطل كان الليد يومض ببطء وبشكل غير منتظم.');
    return s.join(' ');
  }

  /* ---------- electrical model ---------- */
  const powered = () => S.on && S.psu.on && S.psu.out;
  const byId = id => comps.find(c => c.id === id);
  function eff(c) {
    if (c.state !== 'installed') return 'missing';
    if (c.actual.key !== c.need) return 'wrong';
    if (Lab.PARTS[c.actual.key].polar && !c.actual.orient) return 'reversed';
    return c.fault || 'ok';
  }
  function supplyPath() { // does power reach the rails?
    const f = byId('F1'), d = byId('D1');
    return eff(f) === 'ok' && ['ok', 'short'].includes(eff(d)) || (eff(f) === 'ok' && eff(d) === 'wrong' && Lab.PARTS[d.actual.key].fam === 'diode');
  }
  function railShort() {
    return supplyPath() && ['C1', 'C2'].some(id => eff(byId(id)) === 'short');
  }
  function working() {
    return powered() && S.psu.v >= 5 && S.psu.v <= 15 && comps.every(c => eff(c) === 'ok');
  }
  Lab.boardCurrent = () => {
    if (!powered()) return 0;
    if (railShort()) return 3.2;
    if (!supplyPath()) return 0;
    return working() ? 0.021 + Math.random() * 0.004 : 0.004;
  };

  function onPower() {
    if (!powered()) { render(); return; }
    const f = byId('F1');
    if (railShort() && S.psu.a > 1 && eff(f) === 'ok') {
      f.fault = 'blown'; log('⚡ قصر على خط التغذية + حد تيار المزود أعلى من 1A ⇒ احترق الفيوز F1!', 'bad');
      Lab.toast('احترق الفيوز F1 بسبب القصر! خفّض حد التيار دائمًا قبل التشغيل.', 'bad');
    } else if (railShort()) {
      log('المزود دخل وضع تحديد التيار (CC) — يوجد قصر في الدائرة.', 'warn');
    }
    if (S.psu.v > 16 && supplyPath() && eff(byId('U1')) === 'ok') {
      byId('U1').fault = 'dead'; log(`⚡ جهد زائد ${S.psu.v.toFixed(1)}V أتلف الدارة NE555 (الحد الأقصى 16V)!`, 'bad');
      Lab.toast('الجهد الزائد أتلف NE555!', 'bad');
    }
    if (S.psu.v < 5 && powered()) log('الجهد منخفض جدًا لتشغيل NE555 (أقل من 5V).', 'warn');
    render(); Lab.Station.update();
    if (working() && !solvedShown) {
      solvedShown = true;
      log('🎉 الليد يومض! تم إصلاح الدائرة بنجاح.', 'ok');
      Lab.addScore(50, 'إصلاح الدائرة بالكامل');
      setTimeout(() => Lab.modal(`<h2>🎉 أحسنت!</h2><p>تم إصلاح الحالة #${caseNo} والليد يومض بشكل منتظم.</p><button class="btn on" id="next-case">الحالة التالية</button>`,
        b => b.querySelector('#next-case').onclick = () => { Lab.closeModal(); Lab.Station.setOutput(false, true); newCase(); }), 700);
    }
  }

  /* ---------- measurement ---------- */
  function measure(c) {
    const lcd = $('#meter-lcd'), note = $('#meter-note');
    const show = (d, n, small) => { lcd.textContent = d; lcd.classList.toggle('small-text', !!small); note.textContent = n || ''; };
    if (mode === 'off') return show('----', 'الجهاز مطفأ — اختر وضع قياس.');
    if (c.state !== 'installed') return show('OL', 'القطعة غير ملحومة في مكانها — لا يوجد تلامس.');
    const e = eff(c), p = Lab.PARTS[c.actual.key];
    if (mode !== 'vdc' && powered()) {
      Lab.addScore(-5, 'قياس والدائرة موصولة بالطاقة!');
      log('⚠ قياس مقاومة/استمرارية والدائرة موصولة بالطاقة — خطر على الجهاز!', 'bad');
      return show('Err', 'افصل الطاقة أولًا! هذا الوضع يعمل فقط والدائرة مطفأة.');
    }
    if (mode === 'vdc') {
      if (!powered()) return show('0.00 V', 'الدائرة غير موصولة بالطاقة — فعّل خرج المزود لقياس الجهد.');
      if (c.id === 'F1' && e !== 'ok') return show(S.psu.v.toFixed(2) + ' V', 'جهد المصدر كاملًا يظهر على طرفي الفيوز ⇒ الفيوز مفتوح!');
      if (c.id === 'D1' && ['open', 'reversed'].includes(e)) return show(S.psu.v.toFixed(2) + ' V', 'جهد المصدر كاملًا على طرفي الدايود ⇒ لا يمرر التيار (مفتوح أو معكوس).');
      if (railShort()) return show('0.3' + Math.floor(Math.random() * 9) + ' V', 'الجهد شبه معدوم على الخطوط — المزود في وضع CC بسبب قصر.');
      if (!supplyPath()) return show('0.00 V', 'لا يصل جهد إلى هذا الجزء — تتبّع مسار التغذية من المدخل.');
      if (c.fam === 'ic') return show(e === 'ok' ? 'VCC 8.33 | OUT ~' : 'VCC 8.33 | OUT 0.00', e === 'ok' ? 'الخرج يتذبذب — الدارة تعمل.' : 'VCC سليم لكن لا يوجد خرج ⇒ تحقق من الدارة المتكاملة ومكونات التوقيت.', true);
      if (c.fam === 'resistor' && e === 'open') return show('8.3' + Math.floor(Math.random() * 9) + ' V', 'جهد مرتفع غير طبيعي على طرفي المقاومة ⇒ قد تكون مفتوحة.');
      if (c.id === 'LED1' && e !== 'ok') return show(e === 'open' ? '6.80 V' : '0.00 V', 'الجهد على الليد غير طبيعي.');
      const ok = working();
      return show(c.vNom.replace(' ~', ''), ok ? 'قراءة طبيعية (~ تعني متذبذبة).' : 'قراءة ثابتة — الدائرة لا تتذبذب بسبب عطل في مكان آخر.', c.vNom.length > 9);
    }
    // power off modes
    switch (c.fam) {
      case 'resistor': {
        const R = e === 'open' ? Infinity : e === 'drift' ? p.value * 3.4 : Lab.jitter(p.value, 0.01);
        if (mode === 'ohm') return show(Lab.fmtOhm(R), `القيمة المطلوبة: ${Lab.fmtOhm(Lab.PARTS[c.need].value)} ±5%`);
        if (mode === 'cont') { if (R < 50) Lab.beep(); return show(isFinite(R) ? Lab.fmtOhm(R) : 'OL', R < 50 ? '🔊 صفارة' : 'لا صفارة (مقاومة أعلى من 50Ω)'); }
        if (mode === 'diode') return show(R * 0.001 < 2.5 ? (R * 0.001).toFixed(3) + ' V' : 'OL', 'وضع الدايود غير مناسب للمقاومات.');
        break;
      }
      case 'cap-e': case 'cap-smd': {
        if (e === 'short') { if (mode === 'cont') Lab.beep(); return show(mode === 'cap' ? 'Short' : '0.3 Ω', 'قراءة قصر تام بين طرفي المكثف ⇒ المكثف تالف (قصر).'); }
        if (mode === 'cap') {
          if (e === 'open') return show('0.00 nF', 'لا توجد سعة ⇒ المكثف مفتوح داخليًا.');
          const C = e === 'dry' ? p.value * 0.09 : Lab.jitter(p.value, 0.05);
          return show(Lab.fmtCap(C), `القيمة المطلوبة: ${Lab.fmtCap(Lab.PARTS[c.need].value)} ±20%`);
        }
        return show('OL', 'تبدأ القراءة منخفضة ثم ترتفع إلى OL أثناء شحن المكثف — طبيعي. استخدم وضع السعة.');
      }
      case 'diode': case 'led': {
        if (mode === 'cap') return show('----', 'ليس مكثفًا.');
        if (mode === 'ohm') return show('— — —', 'قراءة غير موثوقة — استخدم وضع الدايود ▶|.');
        if (e === 'short') { Lab.beep(); return show('0.000 V', 'أمامي 0.000 وعكسي 0.000 ⇒ الدايود في حالة قصر.'); }
        if (e === 'open') return show('OL / OL', 'أمامي OL وعكسي OL ⇒ الدايود مفتوح.');
        const vf = Lab.jitter(p.vf, 0.02).toFixed(3);
        if (mode === 'cont') return show('OL', 'لا صفارة. استخدم وضع الدايود.');
        const extra = c.fam === 'led' ? ' — والليد يضيء خافتًا أثناء القياس.' : '';
        if (e === 'reversed') return show(`OL / ${vf}`, 'القراءة الأمامية تظهر في الاتجاه المعاكس ⇒ القطعة مركّبة بالعكس!' + extra);
        return show(`${vf} / OL`, 'أمامي ' + vf + 'V وعكسي OL ⇒ سليم.' + extra);
      }
      case 'bjt': {
        if (mode !== 'diode') return show(mode === 'cap' ? '----' : 'OL', 'لفحص الترانزستور استخدم وضع الدايود بين الأطراف.');
        if (e === 'short') { Lab.beep(); return show('C-E 0.00', 'قصر بين المجمع والباعث ⇒ الترانزستور تالف.', true); }
        if (e === 'open') return show('B-E OL | B-C OL', 'وصلتا الترانزستور مفتوحتان ⇒ تالف.', true);
        if (Lab.PARTS[c.actual.key].kind === 'PNP') return show('B-E OL | E-B 0.66', 'الوصلات تعمل بالاتجاه المعاكس ⇒ هذا ترانزستور PNP وليس NPN!', true);
        return show('B-E 0.68 | B-C 0.66', 'C-E: OL ⇒ ترانزستور NPN سليم.', true);
      }
      case 'ic': return show('----', 'لا يمكن الحكم على الدارة المتكاملة بقياس المقاومة. صِل الطاقة وقِس الجهد (VCC والخرج).');
      case 'fuse': {
        const okF = e === 'ok';
        if (mode === 'cont' && okF) Lab.beep();
        if (mode === 'cap') return show('----', 'ليس مكثفًا.');
        return show(okF ? '0.1 Ω' : 'OL', okF ? 'الفيوز سليم (توصيل تام).' : 'لا يوجد توصيل ⇒ الفيوز محترق.');
      }
    }
    show('----', '');
  }

  /* ---------- tools ---------- */
  function act(c) {
    selected = c.id;
    const now = Date.now(), molten = c.moltenUntil > now;
    const needPowerOff = ['iron', 'air', 'pump', 'wick', 'tweezers'].includes(tool);
    if (needPowerOff && powered()) {
      Lab.addScore(-5, 'العمل على لوحة موصولة بالطاقة'); log('⚠ لا تلحم أو تفك والدائرة موصولة بالطاقة!', 'bad');
      showInfo(); return;
    }
    switch (tool) {
      case 'meter': measure(c); break;
      case 'loupe': {
        let v = 'لا توجد عيوب ظاهرة.';
        if (c.state === 'installed' && c.fault && ['drift', 'dry', 'blown', 'dead'].includes(c.fault)) v = VISUAL[c.fault];
        if (c.state === 'installed' && eff(c) === 'reversed') v = 'لاحظ: علامة القطبية على القطعة لا تطابق الرسم على اللوحة!';
        if (c.state === 'empty') v = 'المكان فارغ والثقوب نظيفة.';
        log(`🔍 ${c.id}: ${v}`); Lab.toast(`🔍 ${c.id}: ${v}`); break;
      }
      case 'flux': c.flux = true; log(`🧴 أضيف فلكس على ${c.id}.`); break;
      case 'iron': {
        if (!Lab.Station.isOn('iron')) { Lab.toast('المكواة مطفأة — شغّلها من محطة اللحام.', 'warn'); return; }
        if (S.iron.cur < 290) { Lab.toast(`المكواة لم تسخن بعد (${Math.round(S.iron.cur)}°م).`, 'warn'); return; }
        if (S.iron.cur > 430) { Lab.addScore(-2, 'حرارة المكواة عالية جدًا'); log('حرارة عالية قد ترفع المسارات النحاسية.', 'warn'); }
        if (c.state === 'placed') { solder(c, 'المكواة'); break; }
        if (c.state === 'installed') {
          if (c.smd) { Lab.toast('قطع SMD تُفك بالهواء الساخن — المكواة تسخّن طرفًا واحدًا فقط.', 'warn'); return; }
          melt(c, 'المكواة'); break;
        }
        Lab.toast(c.state === 'empty' ? 'لا توجد قطعة هنا.' : 'اللحام مفكوك بالفعل.');
        break;
      }
      case 'air': {
        if (!Lab.Station.isOn('air')) { Lab.toast('الهواء الساخن مطفأ — شغّله من محطة اللحام.', 'warn'); return; }
        if (S.air.cur < 270) { Lab.toast(`الهواء لم يصل للحرارة المطلوبة (${Math.round(S.air.cur)}°م).`, 'warn'); return; }
        if (!c.smd) { Lab.toast('القطع النافذة الأطراف تُفك بالمكواة والشفاط، الهواء الساخن قد يتلف الجسم البلاستيكي.', 'warn'); return; }
        if (S.air.cur > 430) { Lab.addScore(-3, 'حرارة الهواء زائدة'); log('تغيّر لون اللوحة بسبب الحرارة الزائدة!', 'bad'); }
        if (c.id === 'C2' && S.air.flow >= 8 && c.state !== 'empty') {
          c.state = 'empty'; Lab.addScore(-3, 'تدفق هواء قوي'); log('💨 التدفق القوي طيّر المكثف الصغير C2 — فُقدت القطعة! خفّض التدفق إلى 3–5.', 'bad');
          c.fault = null; c.found = true; break;
        }
        if (c.state === 'placed') { solder(c, 'الهواء الساخن'); break; }
        if (c.state === 'installed') { melt(c, 'الهواء الساخن'); if (Lab.Station.isOn('pre')) log('♨️ المسخن السفلي قلّل الإجهاد الحراري — ممتاز.', 'ok'); }
        break;
      }
      case 'pump': case 'wick': {
        if (c.smd) { Lab.toast('مع قطع SMD استخدم الهواء الساخن ثم الملقاط مباشرة.', 'warn'); return; }
        if (c.state !== 'installed') { Lab.toast('لا يوجد لحام لسحبه هنا.'); return; }
        if (!molten) { Lab.toast('القصدير متجمد — سخّنه أولًا بالمكواة ثم استخدم ' + (tool === 'pump' ? 'الشفاط' : 'الشريط') + ' بسرعة.', 'warn'); return; }
        if (tool === 'wick' && !c.flux && Math.random() < 0.6) { log('🧵 الشريط لم يمتص القصدير جيدًا — أضف فلكس وأعد المحاولة.', 'warn'); return; }
        c.state = 'desoldered'; c.moltenUntil = 0;
        log(`${tool === 'pump' ? '🪠' : '🧵'} تم سحب القصدير من أطراف ${c.id}.`, 'ok');
        break;
      }
      case 'tweezers': {
        if (c.state === 'installed' && !(c.smd && molten)) { Lab.toast('القطعة ما زالت ملحومة! الشد بالقوة سيقطع المسارات النحاسية.', 'bad'); return; }
        if (c.state === 'installed' || c.state === 'desoldered') { remove(c); break; }
        if (c.state === 'placed') { Lab.addInv(c.actual.key, 1); c.state = 'empty'; log(`أُعيدت القطعة ${Lab.PARTS[c.actual.key].name} إلى المخزون.`); break; }
        if (c.state === 'empty') { placeDialog(c); return; }
        break;
      }
    }
    render(); showInfo();
  }
  function melt(c, by) {
    c.moltenUntil = Date.now() + (c.flux ? 8000 : 5500);
    log(`${by === 'المكواة' ? '🔥' : '💨'} انصهر لحام ${c.id} — لديك ${c.flux ? 8 : 5.5} ثوانٍ ${c.smd ? 'لرفعها بالملقاط' : 'لاستخدام الشفاط أو الشريط'}.`, 'warn');
    setTimeout(() => { if (c.moltenUntil && c.moltenUntil <= Date.now() && c.state === 'installed') { c.moltenUntil = 0; log(`تجمّد لحام ${c.id} مرة أخرى.`); render(); showInfo(); } }, (c.flux ? 8000 : 5500) + 50);
  }
  function remove(c) {
    const wasBad = c.fault || eff(c) !== 'ok';
    c.state = 'empty'; c.moltenUntil = 0;
    if (c.origFault && c.fault && !c.found) {
      c.found = true; Lab.addScore(10, `اكتشاف وإزالة القطعة التالفة ${c.id}`);
      log(`✅ أُزيلت ${c.id} — كانت تالفة بالفعل (${faultName(c.fault)}).`, 'ok');
    } else if (!wasBad) {
      Lab.addScore(-5, `إزالة قطعة سليمة ${c.id}`);
      Lab.addInv(c.actual.key, 1);
      log(`⚠ أُزيلت ${c.id} وكانت سليمة — أُعيدت إلى مخزونك.`, 'warn');
    } else {
      if (!c.fault) Lab.addInv(c.actual.key, 1);
      log(`أُزيلت ${c.id}.`);
    }
    c.fault = null;
  }
  function solder(c, by) {
    c.state = 'installed'; c.flux = false;
    const right = c.actual.key === c.need && (!Lab.PARTS[c.need].polar || c.actual.orient);
    log(`🔧 تم لحام ${Lab.PARTS[c.actual.key].name} في ${c.id} باستخدام ${by}.`, right ? 'ok' : '');
    if (right && !c.rewarded) { c.rewarded = true; Lab.addScore(15, `تركيب بديل صحيح في ${c.id}`); }
  }
  function faultName(f) {
    return { open: 'مفتوحة/مقطوعة', drift: 'قيمة منحرفة', dry: 'مكثف جاف فقد سعته', short: 'قصر', blown: 'محترق', dead: 'دارة تالفة' }[f] || f;
  }

  function placeDialog(c) {
    const need = Lab.PARTS[c.need];
    const keys = Object.keys(state.inventory).sort((a, b) => (Lab.PARTS[b].fam === c.fam) - (Lab.PARTS[a].fam === c.fam));
    if (!keys.length) {
      Lab.modal(`<h3>📦 مخزونك فارغ</h3><p>اذهب إلى <b>دواليب القطع</b> وخذ القطعة البديلة المناسبة لـ ${c.id} (حسب المخطط: ${need.name}).</p>
        <button class="btn on" id="go-cab">فتح دواليب القطع</button>`, b => b.querySelector('#go-cab').onclick = () => { Lab.closeModal(); Lab.go('cabinet'); });
      return;
    }
    let pick = keys[0];
    Lab.modal(`<h3>🥢 تركيب قطعة في المكان ${c.id}</h3>
      <p class="muted">حسب الرسم على اللوحة (Silkscreen) والمخطط: <b>${need.name}</b></p>
      <div class="pick-list">${keys.map(k => `<div class="pick-item" data-k="${k}"><span>${Lab.PARTS[k].name}${Lab.PARTS[k].fam === c.fam ? '<span class="tag">نفس النوع</span>' : ''}</span><span class="badge">${state.inventory[k]}</span></div>`).join('')}</div>
      <div id="orient-box" ${need.polar ? '' : 'hidden'}>
        <p>الاتجاه (للقطع ذات القطبية):</p>
        <label><input type="radio" name="or" value="1" checked> مطابق لعلامة اللوحة (+/الكاثود)</label><br>
        <label><input type="radio" name="or" value="0"> معكوس</label>
      </div>
      <div class="row gap" style="margin-top:.8rem"><button class="btn on" id="do-place">تركيب</button><button class="btn ghost" id="go-cab">فتح الدواليب</button></div>`, b => {
      const items = b.querySelectorAll('.pick-item');
      const mark = () => items.forEach(i => i.classList.toggle('sel', i.dataset.k === pick));
      items.forEach(i => i.onclick = () => { pick = i.dataset.k; mark(); });
      mark();
      b.querySelector('#go-cab').onclick = () => { Lab.closeModal(); Lab.go('cabinet'); };
      b.querySelector('#do-place').onclick = () => {
        const or = b.querySelector('input[name=or]:checked');
        c.actual = { key: pick, orient: !need.polar || !or || or.value === '1' };
        c.state = 'placed'; c.fault = null;
        Lab.addInv(pick, -1);
        log(`🥢 وُضعت ${Lab.PARTS[pick].name} في ${c.id} — الآن ألحمها.`);
        Lab.closeModal(); render(); showInfo();
      };
    });
  }

  /* ---------- rendering ---------- */
  function pads(c) {
    const { x, y } = c;
    switch (c.fam) {
      case 'resistor': case 'diode': case 'fuse': return [[x - 42, y], [x + 42, y]];
      case 'cap-e': return [[x - 12, y], [x + 12, y]];
      case 'led': return [[x - 9, y], [x + 9, y]];
      case 'bjt': return [[x - 15, y + 8], [x, y + 8], [x + 15, y + 8]];
      case 'cap-smd': return [[x - 14, y], [x + 14, y]];
      case 'ic': return [0, 1, 2, 3].map(i => [x - 27 + i * 18, y + 30]).concat([3, 2, 1, 0].map(i => [x - 27 + i * 18, y - 30]));
    }
    return [];
  }
  function body(c) {
    const { x, y } = c, p = Lab.PARTS[c.actual.key], e = c.fault, flip = !c.actual.orient;
    switch (p.fam) {
      case 'resistor': {
        const b = Lab.resBands(p.value);
        return `<line x1="${x - 42}" y1="${y}" x2="${x + 42}" y2="${y}" stroke="#bbb" stroke-width="3"/>
          <rect x="${x - 26}" y="${y - 10}" width="52" height="20" rx="8" fill="${e === 'drift' ? '#7a5a34' : '#e8cf9a'}"/>
          ${b.map((col, i) => `<rect x="${x - 19 + i * 10 + (i === 3 ? 6 : 0)}" y="${y - 10}" width="5" height="20" fill="${col}"/>`).join('')}`;
      }
      case 'diode': {
        const bx = flip ? x - 18 : x + 13;
        return `<line x1="${x - 42}" y1="${y}" x2="${x + 42}" y2="${y}" stroke="#bbb" stroke-width="3"/>
          <rect x="${x - 22}" y="${y - 9}" width="44" height="18" rx="3" fill="${c.actual.key === 'D-1N4148' ? '#e05a3a' : '#1b1b1b'}"/><rect x="${bx}" y="${y - 9}" width="5" height="18" fill="#ddd"/>`;
      }
      case 'fuse':
        return `<rect x="${x - 26}" y="${y - 9}" width="52" height="18" rx="4" fill="${e === 'blown' ? '#4a4038' : '#cde9f5'}" opacity=".75"/>
          <rect x="${x - 34}" y="${y - 10}" width="12" height="20" fill="#c3c6ca"/><rect x="${x + 22}" y="${y - 10}" width="12" height="20" fill="#c3c6ca"/>
          ${e === 'blown' ? `<path d="M${x - 22} ${y} L${x - 4} ${y + 2} M${x + 5} ${y - 2} L${x + 22} ${y}" stroke="#222" stroke-width="1.5"/>` : `<line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#777" stroke-width="1.5"/>`}`;
      case 'cap-e': {
        const sx = flip ? x - 12 : x + 12;
        return `<circle cx="${x}" cy="${y}" r="27" fill="#1d3f8f" stroke="#0d2459" stroke-width="2"/>
          <path d="M${sx} ${y - 24} A27 27 0 0 ${flip ? 0 : 1} ${sx} ${y + 24}" fill="#cfd8ea" opacity=".85"/>
          <path d="M${x - 10} ${y} H${x + 10} M${x} ${y - 10} V${y + 10} M${x - 10} ${y - 10} L${x + 10} ${y + 10} M${x + 10} ${y - 10} L${x - 10} ${y + 10}" stroke="#9fb0d8" stroke-width="1.2"/>
          ${e === 'dry' ? `<circle cx="${x}" cy="${y}" r="13" fill="#5f79bf" opacity=".9"/><circle cx="${x + 20}" cy="${y + 22}" r="6" fill="#7a4b1c" opacity=".8"/>` : ''}`;
      }
      case 'cap-smd':
        return `<rect x="${x - 12}" y="${y - 7}" width="24" height="14" fill="#b8865b"/><rect x="${x - 16}" y="${y - 7}" width="6" height="14" fill="#d5d8dc"/><rect x="${x + 10}" y="${y - 7}" width="6" height="14" fill="#d5d8dc"/>`;
      case 'led': {
        const on = working();
        return `<circle cx="${x}" cy="${y}" r="16" fill="${p.color}" opacity="${on ? 1 : .45}" class="${on ? 'led-on' : ''}"/>
          <line x1="${flip ? x - 16 : x + 16}" y1="${y - 10}" x2="${flip ? x - 16 : x + 16}" y2="${y + 10}" stroke="#0d5c36" stroke-width="4"/>
          ${on ? `<circle cx="${x}" cy="${y}" r="30" fill="${p.color}" opacity=".25" class="led-on"/>` : ''}`;
      }
      case 'bjt':
        return `<path d="M${x - 20} ${y + 2} H${x + 20} A20 20 0 0 0 ${x - 20} ${y + 2} Z" fill="#1b1b1b" transform="translate(0 -2)"/>
          <text x="${x}" y="${y - 6}" font-size="7" fill="#aaa" text-anchor="middle">${c.actual.key.slice(2)}</text>`;
      case 'ic':
        return pads(c).map(([px, py]) => `<rect x="${px - 3}" y="${py < y ? py : py - 12}" width="6" height="12" fill="#c8ccd2"/>`).join('') +
          `<rect x="${x - 38}" y="${y - 20}" width="76" height="40" rx="2" fill="#1b1b1b"/><circle cx="${x - 30}" cy="${y + 12}" r="2.5" fill="#444"/>
          <text x="${x}" y="${y + 4}" font-size="10" fill="#bbb" text-anchor="middle" font-family="monospace">${c.actual.key.slice(2)}</text>
          ${e === 'dead' ? `<path d="M${x + 20} ${y - 20} l-6 10 l5 4 l-7 9" stroke="#555" fill="none" stroke-width="1.2"/>` : ''}`;
    }
    return '';
  }
  const NETS = [['J1', 0, 'F1', 0], ['F1', 1, 'D1', 0], ['D1', 1, 'C1', 0], ['C1', 0, 'R1', 0], ['R1', 1, 'R2', 0], ['R2', 1, 'U1', 5],
    ['U1', 6, 'C2', 1], ['C2', 0, 'J1', 1], ['U1', 2, 'R3', 0], ['R3', 1, 'Q1', 1], ['R1', 0, 'R4', 0], ['R4', 1, 'LED1', 0],
    ['LED1', 1, 'Q1', 0], ['Q1', 2, 'U1', 0], ['C1', 1, 'J1', 1], ['U1', 7, 'R1', 0]];
  function padOf(id, i) {
    if (id === 'J1') return [[50, 160], [50, 200]][i];
    const c = byId(id); return pads(c)[i];
  }
  function render() {
    const svg = $('#board');
    const now = Date.now();
    let h = `<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#0f6a3f" stroke-width=".6"/></pattern>
      <radialGradient id="heat"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ff4d00" stop-opacity="0"/></radialGradient></defs>
      <rect x="5" y="5" width="810" height="470" rx="18" fill="#0d5c36" stroke="#08361f" stroke-width="4"/>
      <rect x="5" y="5" width="810" height="470" rx="18" fill="url(#grid)"/>
      ${[[22, 22], [798, 22], [22, 458], [798, 458]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="8" fill="#0a0f14" stroke="#c98a3a" stroke-width="3"/>`).join('')}
      <text x="790" y="462" font-size="11" fill="#d9f3e3" text-anchor="end" font-family="monospace">VLAB-555 REV.B</text>`;
    // traces
    NETS.forEach(([a, i, b, j]) => {
      const p1 = padOf(a, i), p2 = padOf(b, j);
      h += `<path d="M${p1[0]} ${p1[1]} L${p2[0]} ${p1[1]} L${p2[0]} ${p2[1]}" fill="none" stroke="#18804c" stroke-width="5" stroke-linejoin="round"/>`;
    });
    // J1 connector
    h += `<rect x="30" y="145" width="40" height="70" rx="4" fill="#1b5fa8"/><circle cx="50" cy="160" r="6" fill="#c98a3a"/><circle cx="50" cy="200" r="6" fill="#c98a3a"/>
      <text x="50" y="135" font-size="11" fill="#fff" text-anchor="middle">J1 9V</text><text x="80" y="164" font-size="11" fill="#fff">+</text><text x="80" y="204" font-size="11" fill="#fff">−</text>`;
    comps.forEach(c => {
      const molten = c.moltenUntil > now && c.state === 'installed';
      const P = pads(c);
      const bb = bbox(c);
      h += `<g class="comp ${selected === c.id ? 'sel' : ''}" data-id="${c.id}">`;
      h += `<rect class="hl" x="${bb[0]}" y="${bb[1]}" width="${bb[2]}" height="${bb[3]}" rx="8" fill="#000" fill-opacity=".01" stroke="#fff" stroke-opacity="0" stroke-dasharray="5 3"/>`;
      // silkscreen
      h += `<text x="${c.x}" y="${bb[1] - 4}" font-size="11" fill="#e9fff2" text-anchor="middle" font-family="monospace">${c.id}</text>`;
      if (Lab.PARTS[c.need].polar) h += `<text x="${c.fam === 'diode' ? c.x + 26 : c.x + 30}" y="${c.y - 14}" font-size="11" fill="#e9fff2">${c.fam === 'diode' ? '|' : '−'}</text>`;
      // pads
      P.forEach(([px, py]) => {
        if (c.smd) h += `<rect x="${px - 6}" y="${py - 7}" width="12" height="14" fill="#c98a3a"/>`;
        else h += `<circle cx="${px}" cy="${py}" r="7" fill="#c98a3a"/><circle cx="${px}" cy="${py}" r="2.6" fill="#0a0f14"/>`;
      });
      if (c.state === 'empty') {
        h += `<rect x="${bb[0] + 6}" y="${bb[1] + 6}" width="${bb[2] - 12}" height="${bb[3] - 12}" fill="none" stroke="#e9fff2" stroke-dasharray="3 3" stroke-opacity=".6"/>`;
      } else {
        const solderOn = c.state === 'installed';
        if (solderOn) P.forEach(([px, py]) => h += c.smd ? `<rect x="${px - 5}" y="${py - 6}" width="10" height="12" rx="3" fill="#c8ccd2"/>` : `<circle cx="${px}" cy="${py}" r="6" fill="#d2d6db"/>`);
        h += `<g opacity="${c.state === 'desoldered' ? .8 : 1}" ${c.state === 'desoldered' ? `transform="translate(0 -4)"` : ''}>${body(c)}</g>`;
        if (c.state === 'placed') h += `<rect x="${bb[0]}" y="${bb[1]}" width="${bb[2]}" height="${bb[3]}" rx="8" fill="none" stroke="#a78bfa" stroke-width="2"/>`;
        if (c.state === 'desoldered') h += `<rect x="${bb[0]}" y="${bb[1]}" width="${bb[2]}" height="${bb[3]}" rx="8" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 3"/>`;
      }
      if (molten) P.forEach(([px, py]) => h += `<circle cx="${px}" cy="${py}" r="13" fill="url(#heat)" class="molten-glow"/>`);
      h += `</g>`;
    });
    svg.innerHTML = h;
    updatePowerBtn();
    if (comps.some(c => c.moltenUntil > now)) setTimeout(render, 600);
  }
  function bbox(c) {
    const { x, y } = c;
    switch (c.fam) {
      case 'resistor': case 'diode': case 'fuse': return [x - 52, y - 20, 104, 40];
      case 'cap-e': return [x - 32, y - 32, 64, 64];
      case 'led': return [x - 22, y - 22, 44, 44];
      case 'bjt': return [x - 26, y - 22, 52, 40];
      case 'cap-smd': return [x - 24, y - 14, 48, 28];
      case 'ic': return [x - 44, y - 44, 88, 88];
    }
    return [x - 20, y - 20, 40, 40];
  }
  function updatePowerBtn() {
    const b = $('#bench-power');
    b.textContent = powered() ? '⏻ فصل الطاقة' : '🔌 توصيل الطاقة';
    b.classList.toggle('on', powered());
  }

  const STATE_AR = { installed: 'مثبتة وملحومة', desoldered: 'تم سحب القصدير — جاهزة للإزالة', empty: 'المكان فارغ', placed: 'موضوعة بدون لحام' };
  function showInfo() {
    const c = byId(selected);
    if (!c) { $('#comp-info').innerHTML = '<span class="muted">انقر على أي قطعة في اللوحة.</span>'; return; }
    const st = c.moltenUntil > Date.now() && c.state === 'installed' ? '🔥 اللحام منصهر الآن!' : STATE_AR[c.state];
    $('#comp-info').innerHTML = `<div class="kv">
      <b>المرجع</b><span>${c.id}</span>
      <b>حسب المخطط</b><span>${Lab.PARTS[c.need].name}</span>
      <b>الموجودة</b><span>${c.state === 'empty' ? '—' : Lab.PARTS[c.actual.key].name}</span>
      <b>النوع</b><span>${c.smd ? 'سطحي SMD' : 'نافذ الأطراف THT'}</span>
      <b>الحالة</b><span>${st}</span>
      <b>فلكس</b><span>${c.flux ? 'مضاف ✓' : 'لا'}</span></div>`;
  }
  function log(msg, cls = '') {
    const li = el('li', { class: cls }, msg);
    const ol = $('#bench-log'); ol.appendChild(li); ol.scrollTop = ol.scrollHeight;
  }

  function buildUI() {
    const tl = $('#bench-tools');
    TOOLS.forEach(t => {
      const b = el('button', { class: 'tool-btn' + (t.id === tool ? ' active' : ''), 'data-t': t.id }, `<span class="ti">${t.ic}</span>${t.name}`);
      b.onclick = () => { tool = t.id; tl.querySelectorAll('.tool-btn').forEach(x => x.classList.toggle('active', x.dataset.t === tool)); $('#tool-hint').textContent = t.hint; };
      tl.appendChild(b);
    });
    $('#tool-hint').textContent = TOOLS[0].hint;
    const mm = $('#meter-modes');
    MODES.forEach(m => {
      const b = el('button', { class: m.id === mode ? 'active' : '', 'data-m': m.id }, m.label);
      b.onclick = () => {
        mode = m.id; mm.querySelectorAll('button').forEach(x => x.classList.toggle('active', x.dataset.m === mode));
        $('#meter-lcd').textContent = mode === 'off' ? '' : '----'; $('#meter-lcd').classList.remove('small-text');
        tool = 'meter'; tl.querySelectorAll('.tool-btn').forEach(x => x.classList.toggle('active', x.dataset.t === 'meter'));
      };
      mm.appendChild(b);
    });
    $('#board').addEventListener('click', e => {
      const g = e.target.closest('.comp'); if (!g) return;
      act(byId(g.dataset.id));
    });
    $('#bench-power').onclick = () => {
      if (!powered()) {
        if (!S.on || !S.psu.on) {
          Lab.toast('شغّل محطة اللحام ووحدة مزود الطاقة DC أولًا (تبويب محطة اللحام).', 'warn'); return;
        }
        if (comps.some(c => c.moltenUntil > Date.now())) { Lab.toast('انتظر حتى يتجمد اللحام.', 'warn'); return; }
        Lab.Station.setOutput(true);
      } else Lab.Station.setOutput(false);
    };
    $('#bench-new').onclick = () => { Lab.Station.setOutput(false, true); newCase(); };
    Lab.on('psu', onPower);
  }

  function init() { buildUI(); newCase(); }
  return { init, render };
})();
