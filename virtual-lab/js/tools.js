/* Disassembly tools catalog + phone tear-down exercise */
Lab.Tools = (() => {
  const { $, el } = Lab;

  const CATALOG = [
    { ic: '🪛', name: 'طقم مفكات دقيقة', cat: 'فك البراغي', use: 'رؤوس متعددة: فيليبس PH000/PH00/PH0، توركس T2–T8، بنتالوب P2/P5 (أجهزة آبل)، تراي بوينت Y000، سداسي، مسطح.', tips: 'اختر الرأس المطابق تمامًا واضغط للأسفل قبل اللف لتجنب تلف رأس البرغي. رتّب البراغي حسب مكانها لأن أطوالها مختلفة.', safety: 'لا تستخدم مفكًا ممغنطًا قرب الأقراص الصلبة.' },
    { ic: '🧷', name: 'أدوات فتح بلاستيكية (Spudger)', cat: 'فتح الأغطية', use: 'أعواد من النايلون أو ألياف الكربون لفصل المقابس (Connectors) والكابلات المرنة وفتح المشابك.', tips: 'استخدمها لفصل موصل البطارية أولًا قبل أي عمل آخر داخل الجهاز.', safety: 'عازلة للكهرباء — لا تسبب قصرًا مثل الأدوات المعدنية.' },
    { ic: '🎸', name: 'ريش الفتح (Opening Picks)', cat: 'فتح الأغطية', use: 'ريش بلاستيكية رفيعة تُدخل بين الشاشة والإطار لقطع اللاصق.', tips: 'لا تُدخل الريشة أكثر من 3 مم قرب كابلات الشاشة. ضع ريشة في كل جانب لمنع اللاصق من الالتصاق مجددًا.', safety: 'احذر من تمزق الكابلات المرنة.' },
    { ic: '🫧', name: 'كوب الشفط (Suction Cup)', cat: 'فتح الأغطية', use: 'يرفع الشاشة أو الغطاء الخلفي قليلًا لإيجاد فجوة لإدخال الريشة.', tips: 'ضعه على جزء نظيف وسليم من الزجاج، وارفع بلطف وثبات.', safety: 'لا تستخدمه على زجاج مشقوق — غطّه بشريط لاصق أولًا.' },
    { ic: '🥢', name: 'ملاقط دقيقة ESD', cat: 'الإمساك', use: 'مستقيمة ومنحنية لإمساك القطع الصغيرة وقطع SMD والبراغي الدقيقة.', tips: 'الملاقط المضادة للكهرباء الساكنة (ESD) ضرورية للقطع الحساسة.', safety: 'رؤوسها حادة — أعدها لغطائها بعد الاستخدام.' },
    { ic: '✂️', name: 'قاطعة أطراف (Flush Cutter)', cat: 'القص', use: 'لقص أطراف القطع بعد اللحام بشكل مستوٍ مع نقطة اللحام، وقص الأسلاك.', tips: 'وجّه الطرف المقصوص للأسفل أو امسكه حتى لا يطير.', safety: 'ارتدِ نظارة واقية.' },
    { ic: '🗜️', name: 'زرادية دقيقة', cat: 'الإمساك', use: 'لثني الأطراف وإمساك القطع والأسلاك أثناء اللحام (مشتت حراري).', tips: 'الزرادية ذات الرأس الطويل تصل للأماكن الضيقة.', safety: 'المقابض المعزولة لا تجعل العمل على دائرة حية آمنًا.' },
    { ic: '🔥', name: 'مسدس حراري / iOpener', cat: 'الحرارة', use: 'يليّن اللاصق تحت الشاشات والأغطية الخلفية والبطاريات.', tips: 'سخّن على دفعات لمدة دقيقة تقريبًا حتى 80–90°م، وتحرّك باستمرار.', safety: 'الحرارة الزائدة تتلف الشاشة (OLED) والبطارية — لا تتجاوز 100°م.' },
    { ic: '🪠', name: 'شفاط القصدير', cat: 'فك اللحام', use: 'مضخة نابضية تسحب القصدير المنصهر من ثقوب القطع النافذة.', tips: 'جهّز الشفاط، سخّن النقطة، ثم ضع الفوهة واضغط الزر فورًا. أضف قصديرًا طازجًا للنقاط القديمة.', safety: 'نظّف الفوهة دوريًا.' },
    { ic: '🧵', name: 'شريط سحب القصدير (Wick)', cat: 'فك اللحام', use: 'شريط نحاسي مضفّر يمتص القصدير بالخاصية الشعرية.', tips: 'أضف فلكس، ضع الشريط فوق النقطة واضغط بالمكواة فوقه 2–3 ثوانٍ، ثم ارفعهما معًا.', safety: 'يسخن الشريط بشدة — لا تمسكه بأصابعك قرب الطرف.' },
    { ic: '🧴', name: 'فلكس (معجون/قلم)', cat: 'مواد اللحام', use: 'يزيل الأكسدة ويحسّن تدفق القصدير. أنواع: No-Clean، روزين، قابل للغسل بالماء.', tips: 'كمية صغيرة تكفي. نظّف البقايا بالكحول بعد العمل.', safety: 'أبخرته مهيّجة — استخدم شفاط الدخان.' },
    { ic: '🧪', name: 'كحول أيزوبروبيل 99%', cat: 'التنظيف', use: 'تنظيف بقايا الفلكس وآثار السوائل والأكسدة من اللوحات.', tips: 'استخدم فرشاة ESD ناعمة، واترك اللوحة تجف تمامًا قبل التشغيل.', safety: 'مادة قابلة للاشتعال — أبعدها عن المكواة.' },
    { ic: '🖐️', name: 'سوار وحصيرة ESD', cat: 'الحماية', use: 'يفرّغ الشحنات الساكنة من جسمك عبر مقاومة 1MΩ إلى الأرضي.', tips: 'وصّل المشبك بنقطة أرضي الحصيرة، وتأكد من ملامسة السوار للجلد.', safety: 'شحنة لا تشعر بها قد تتلف دارة متكاملة.' },
    { ic: '🤲', name: 'اليد الثالثة / حامل اللوحات', cat: 'التثبيت', use: 'يثبّت اللوحة أو الأسلاك أثناء اللحام، وبعضها مع عدسة مكبرة.', tips: 'ثبّت اللوحة بزاوية مريحة لرؤية نقاط اللحام.', safety: 'تأكد من ثبات القاعدة.' },
    { ic: '🧲', name: 'حصيرة مغناطيسية للبراغي', cat: 'التنظيم', use: 'لوحة مقسّمة يمكن الكتابة عليها لتنظيم البراغي حسب ترتيب الفك.', tips: 'صوّر كل مرحلة بهاتفك قبل الفك لتسهيل إعادة التركيب.', safety: '—' },
    { ic: '🖌️', name: 'فرشاة ESD ومنفاخ هواء', cat: 'التنظيف', use: 'إزالة الغبار من اللوحات والمراوح دون شحنات ساكنة.', tips: 'امسك المروحة أثناء النفخ حتى لا تدور بسرعة زائدة.', safety: '—' },
  ];

  function renderCatalog() {
    const g = $('#tools-grid');
    CATALOG.forEach(t => {
      const c = el('div', { class: 'tool-card' }, `<div class="ic">${t.ic}</div><span class="cat">${t.cat}</span><b>${t.name}</b>`);
      c.onclick = () => Lab.modal(`<h2>${t.ic} ${t.name}</h2><span class="tag">${t.cat}</span>
        <h3 style="margin-top:.8rem">الاستخدام</h3><p>${t.use}</p>
        <h3>💡 نصائح احترافية</h3><p>${t.tips}</p>
        <h3>⚠️ السلامة</h3><p>${t.safety}</p>`);
      g.appendChild(c);
    });
  }

  /* ---------- Tear-down exercise ---------- */
  const DTOOLS = [
    { id: 'P2', ic: '🪛', name: 'رأس بنتالوب P2' },
    { id: 'Y000', ic: '🪛', name: 'رأس تراي بوينت Y000' },
    { id: 'PH00', ic: '🪛', name: 'رأس فيليبس PH00' },
    { id: 'T3', ic: '🪛', name: 'رأس توركس T3' },
    { id: 'heat', ic: '🔥', name: 'مسدس حراري' },
    { id: 'suction', ic: '🫧', name: 'كوب الشفط' },
    { id: 'pick', ic: '🎸', name: 'ريشة فتح' },
    { id: 'spudger', ic: '🧷', name: 'أداة Spudger' },
  ];
  let G, dtool = 'P2';
  function reset() {
    G = {
      stage: 0, heat: 0, lifted: false, battery: true, bracket: true, strip: 0, removed: 0, esdWarned: false, done: false,
      screws: [
        { id: 's1', x: 232, y: 398, head: 'P2', grp: 'bottom' }, { id: 's2', x: 288, y: 398, head: 'P2', grp: 'bottom' },
        { id: 's3', x: 300, y: 72, head: 'Y000', grp: 'bracket' }, { id: 's4', x: 340, y: 72, head: 'Y000', grp: 'bracket' },
        { id: 's5', x: 285, y: 150, head: 'PH00', grp: 'board' }, { id: 's6', x: 338, y: 230, head: 'PH00', grp: 'board' },
        { id: 's7', x: 300, y: 350, head: 'PH00', grp: 'board' },
      ].map(s => ({ ...s, out: false }))
    };
    $('#dis-log').innerHTML = '';
    dlog('ابدأ بارتداء سوار ESD ثم فك براغي الأسفل.');
    draw();
  }
  function dlog(m, cls = '') { const l = $('#dis-log'); l.appendChild(el('li', { class: cls }, m)); l.scrollTop = l.scrollHeight; }
  function head(s) {
    const { x, y, head: h } = s;
    let mark = '';
    if (h === 'PH00') mark = `<path d="M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}" stroke="#333" stroke-width="2"/>`;
    if (h === 'Y000') mark = `<path d="M${x} ${y}V${y - 5}M${x} ${y}L${x + 4.5} ${y + 3}M${x} ${y}L${x - 4.5} ${y + 3}" stroke="#333" stroke-width="2"/>`;
    if (h === 'P2') mark = [0, 1, 2, 3, 4].map(i => { const a = i * 72 * Math.PI / 180 - Math.PI / 2; return `<circle cx="${x + Math.cos(a) * 3.5}" cy="${y + Math.sin(a) * 3.5}" r="1.4" fill="#333"/>`; }).join('');
    return `<g class="clickable" data-screw="${s.id}"><circle cx="${x}" cy="${y}" r="9" fill="#b8bcc2" stroke="#555"/>${mark}</g>`;
  }
  function draw() {
    const svg = $('#dis-svg');
    let h = `<rect width="520" height="420" fill="#0a0f14"/><rect x="20" y="20" width="480" height="380" rx="12" fill="#2b4a3a" opacity=".35"/>`;
    if (G.stage === 0) {
      const glow = G.heat > 0 ? `<rect x="150" y="18" width="220" height="392" rx="34" fill="none" stroke="#fb923c" stroke-width="${2 + G.heat / 12}" opacity="${Math.min(.9, G.heat / 110)}"/>` : '';
      h += `<g class="clickable" data-part="phone"><rect x="160" y="28" width="200" height="372" rx="30" fill="#1f2937" stroke="#4b5563" stroke-width="4"/>
        <rect x="172" y="44" width="176" height="336" rx="18" fill="${G.lifted ? '#111827' : '#0b1220'}"/>
        <rect x="235" y="34" width="50" height="6" rx="3" fill="#374151"/>
        <text x="260" y="215" text-anchor="middle" fill="#64748b" font-size="14">هاتف تجريبي</text></g>
        ${glow}
        ${G.lifted ? `<path d="M175 300 q15 -12 30 0" stroke="#93c5fd" stroke-width="3" fill="none"/><circle cx="190" cy="300" r="16" fill="#60a5fa" opacity=".4"/>` : ''}
        <rect x="200" y="392" width="120" height="12" rx="4" fill="#374151"/><rect x="244" y="394" width="32" height="8" rx="3" fill="#111"/>`;
      G.screws.filter(s => s.grp === 'bottom' && !s.out).forEach(s => h += head(s));
    } else {
      h += `<rect x="150" y="28" width="220" height="372" rx="30" fill="#374151" stroke="#4b5563" stroke-width="4"/>
        <rect x="165" y="50" width="95" height="290" rx="8" fill="#1e3a5f" stroke="#2563eb"/>
        <text x="212" y="200" text-anchor="middle" fill="#93c5fd" font-size="13">البطارية</text><text x="212" y="218" text-anchor="middle" fill="#93c5fd" font-size="10">3.85V</text>
        <rect x="268" y="110" width="92" height="270" rx="6" fill="#0d5c36" stroke="#0a4a2b"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${280 + (i % 2) * 38}" y="${180 + Math.floor(i / 2) * 50}" width="26" height="22" fill="#1b1b1b"/>`).join('')}
        <rect x="290" y="300" width="50" height="40" fill="#9ca3af"/><text x="315" y="324" text-anchor="middle" font-size="9" fill="#111">SoC</text>
        <circle cx="330" cy="140" r="14" fill="#111" stroke="#666"/><circle cx="330" cy="140" r="6" fill="#1e40af"/>
        <rect x="245" y="${G.battery ? 80 : 96}" width="40" height="16" rx="2" fill="#d4a017" class="clickable" data-part="batcon"/>
        <text x="265" y="${G.battery ? 76 : 120}" font-size="9" fill="#fde68a" text-anchor="middle">${G.battery ? 'موصل البطارية' : 'مفصول ✓'}</text>`;
      if (G.bracket) h += `<rect x="280" y="60" width="80" height="26" rx="4" fill="#9ca3af" opacity=".95" class="clickable" data-part="bracket"/>`;
      G.screws.filter(s => s.grp !== 'bottom' && !s.out && (s.grp === 'board' || G.bracket)).forEach(s => h += head(s));
      if (G.done) h += `<rect x="120" y="170" width="280" height="70" rx="12" fill="#14532d" opacity=".95"/><text x="260" y="212" text-anchor="middle" fill="#fff" font-size="18">✅ تم فك الجهاز بنجاح</text>`;
    }
    svg.innerHTML = h;
    $('#dis-screws').textContent = G.removed;
    $('#dis-strip').textContent = G.strip;
    $('#dis-heat').textContent = Math.round(G.heat) + '%';
    $('#dis-step').textContent = stepText();
  }
  function stepText() {
    if (G.done) return '🎉 أكملت التمرين! أعد التمرين للتدرّب مجددًا.';
    if (G.stage === 0) {
      if (G.screws.some(s => s.grp === 'bottom' && !s.out)) return 'الخطوة 1: فك برغيي الأسفل بجوار منفذ الشحن (حدّد شكل الرأس بدقة).';
      if (G.heat < 75) return 'الخطوة 2: سخّن حواف الهاتف بالمسدس الحراري لتليين اللاصق (انقر عدة مرات).';
      if (!G.lifted) return 'الخطوة 3: استخدم كوب الشفط لرفع الشاشة وإيجاد فجوة.';
      return 'الخطوة 4: أدخل ريشة الفتح في الفجوة وحرّكها لقطع اللاصق.';
    }
    if (G.bracket) return 'الخطوة 5: فك براغي غطاء موصل البطارية ثم أزل الغطاء.';
    if (G.battery) return 'الخطوة 6: افصل موصل البطارية بأداة Spudger (قبل أي شيء آخر!).';
    return 'الخطوة 7: فك براغي اللوحة الأم.';
  }
  function needEsd() {
    if (!$('#esd-strap').checked && !G.esdWarned) {
      G.esdWarned = true; Lab.addScore(-2, 'العمل داخل الجهاز بدون سوار ESD');
      dlog('⚠ أنت تلمس مكونات حساسة بدون سوار ESD!', 'bad');
    }
  }
  function onClick(e) {
    if (G.done) return;
    const sc = e.target.closest('[data-screw]'), part = e.target.closest('[data-part]');
    if (sc) {
      const s = G.screws.find(x => x.id === sc.dataset.screw);
      if (!['P2', 'Y000', 'PH00', 'T3'].includes(dtool)) { Lab.toast('اختر رأس مفك لفك البرغي.', 'warn'); return; }
      if (G.stage === 1) needEsd();
      if (s.grp === 'board' && G.battery) { Lab.addScore(-5, 'العمل على اللوحة والبطارية موصولة'); dlog('⛔ افصل البطارية أولًا! أي تلامس معدني قد يسبب قصرًا.', 'bad'); return; }
      if (dtool !== s.head) {
        G.strip++; dlog(`✗ الرأس ${dtool} لا يطابق البرغي — بدأ رأس البرغي يتلف!`, 'bad');
        if (G.strip % 3 === 0) Lab.addScore(-3, 'إتلاف رؤوس البراغي');
        draw(); return;
      }
      s.out = true; G.removed++; dlog(`✓ فُك برغي ${s.head}.`, 'ok');
    } else if (part) {
      const p = part.dataset.part;
      if (p === 'phone') {
        if (dtool === 'heat') {
          if (G.screws.some(s => s.grp === 'bottom' && !s.out)) { Lab.toast('فك براغي الأسفل أولًا.', 'warn'); return; }
          G.heat += 25;
          if (G.heat > 125) { Lab.addScore(-3, 'حرارة زائدة على الشاشة والبطارية'); dlog('🔥 حرارة زائدة! قد تتلف الشاشة أو تنتفخ البطارية.', 'bad'); G.heat = 125; }
          else dlog(`🔥 تسخين الحواف... ${G.heat}%`);
        } else if (dtool === 'suction') {
          if (G.screws.some(s => s.grp === 'bottom' && !s.out)) { Lab.toast('البراغي ما زالت تثبت الشاشة.', 'warn'); return; }
          if (G.heat < 75) { dlog('اللاصق ما زال قويًا — سخّن أكثر.', 'warn'); return; }
          G.lifted = true; dlog('🫧 ارتفعت الشاشة قليلًا وظهرت فجوة.', 'ok');
        } else if (dtool === 'pick') {
          if (!G.lifted) { dlog('لا توجد فجوة — استخدم كوب الشفط أولًا.', 'warn'); return; }
          G.stage = 1; dlog('🎸 قُطع اللاصق وفُتح الجهاز!', 'ok'); needEsd();
        } else if (dtool === 'spudger') { dlog('لا يمكن الفتح بالـ Spudger مباشرة — سيتلف الإطار.', 'warn'); }
        else Lab.toast('هذه الأداة غير مناسبة هنا.', 'warn');
      } else if (p === 'bracket') {
        if (G.screws.some(s => s.grp === 'bracket' && !s.out)) { Lab.toast('فك براغي الغطاء أولًا.', 'warn'); return; }
        G.bracket = false; dlog('أُزيل الغطاء المعدني عن الموصل.', 'ok');
      } else if (p === 'batcon') {
        if (G.bracket) { Lab.toast('الموصل مغطى بغطاء معدني.', 'warn'); return; }
        if (dtool !== 'spudger') { Lab.addScore(-3, 'استخدام أداة معدنية على موصل البطارية'); dlog('⚠ استخدم أداة بلاستيكية عازلة (Spudger) لفصل البطارية!', 'bad'); return; }
        needEsd(); G.battery = false; dlog('🔋 فُصلت البطارية بأمان.', 'ok');
      }
    }
    if (G.stage === 1 && !G.battery && G.screws.every(s => s.out)) {
      G.done = true; Lab.addScore(40, 'إكمال فك الجهاز بالترتيب الصحيح');
    }
    draw();
  }
  function init() {
    renderCatalog();
    const box = $('#dis-tools');
    DTOOLS.forEach(t => {
      const b = el('button', { class: 'tool-btn' + (t.id === dtool ? ' active' : ''), 'data-t': t.id }, `<span class="ti">${t.ic}</span>${t.name}`);
      b.onclick = () => { dtool = t.id; box.querySelectorAll('.tool-btn').forEach(x => x.classList.toggle('active', x.dataset.t === dtool)); };
      box.appendChild(b);
    });
    $('#dis-svg').addEventListener('click', onClick);
    $('#dis-reset').onclick = reset;
    reset();
  }
  return { init };
})();
