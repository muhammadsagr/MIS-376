/* 12. Comprehensive shopping list */
Lab.Shop = (() => {
  const { $, el } = Lab;
  const KEY = 'vlab-shop-v1';
  const PRIO = { 1: ['أساسي', 'p1'], 2: ['مهم', 'p2'], 3: ['اختياري', 'p3'] };
  const CATS = [
    ['basics', '⭐ الأساسيات', 'ابدأ بها — لا يكتمل أي إصلاح بدونها.'],
    ['room', '🪑 الأثاث وتجهيز الغرفة', 'المدخل، الطاولة، الكرسي، التخزين، الكهرباء والسلامة.'],
    ['measure', '📟 أجهزة القياس والتغذية', 'للتشخيص الدقيق وتشغيل اللوحات بأمان.'],
    ['magnify', '🔬 التكبير والفحص', 'لرؤية القطع المجهرية ونقاط اللحام.'],
    ['rework', '♨️ فك ولحام متقدم (SMD)', 'عندما تبدأ بإصلاح اللوحات الحديثة والهواتف.'],
    ['parts', '🗄️ القطع الإلكترونية الاستهلاكية', 'مخزون قطع الغيار في الدواليب.'],
  ];
  // [cat, name, spec, qty, priority, tab]
  const ITEMS = [
    ['basics', 'محطة لحام بتحكم حراري', '60–90 واط، 200–480°م، أو محطة متعددة الأغراض تجمع المكواة والهواء الساخن ومزود الطاقة', 1, 1, 'station'],
    ['basics', 'رؤوس مكواة إضافية', 'مخروطي دقيق، مشطوف 2 مم (Chisel)، سكين (K)', 3, 1, 'station'],
    ['basics', 'قصدير لحام بقلب فلكس', 'Sn63/Pb37 أو SAC305 — قطر 0.5 مم و0.8 مم', 2, 1, 'wires'],
    ['basics', 'فلكس No-Clean', 'معجون في حقنة + قلم فلكس', 1, 1, 'tools'],
    ['basics', 'شريط سحب القصدير (Wick)', 'عرض 2 مم مشبع بالفلكس', 2, 1, 'tools'],
    ['basics', 'شفاط قصدير', 'جسم معدني ورأس من التفلون', 1, 1, 'tools'],
    ['basics', 'ملتيميتر رقمي', 'True-RMS، يقيس المقاومة والجهد والتيار والسعة والدايود والاستمرارية، تصنيف CAT III', 1, 1, 'bench'],
    ['basics', 'طقم مفكات دقيقة', '60 رأسًا أو أكثر: فيليبس، توركس، بنتالوب، تراي بوينت، سداسي', 1, 1, 'tools'],
    ['basics', 'طقم ملاقط ESD', 'مستقيم ومنحني ورفيع', 1, 1, 'tools'],
    ['basics', 'قاطعة أطراف (Flush Cutter)', 'للقص المستوي للأطراف والأسلاك', 1, 1, 'tools'],
    ['basics', 'زرادية دقيقة برأس طويل', 'مقابض معزولة', 1, 1, 'tools'],
    ['basics', 'قشّارة أسلاك', 'تدعم 10–30 AWG', 1, 1, 'wires'],
    ['basics', 'طقم أدوات فتح', 'Spudger + ريش فتح + كوب شفط', 1, 1, 'tools'],
    ['basics', 'حصيرة ESD مع سوار ومشبك تأريض', '60×120 سم تقريبًا', 1, 1, 'tools'],
    ['basics', 'يد ثالثة / حامل لوحات PCB', 'بقاعدة ثقيلة وأذرع مرنة', 1, 1, 'tools'],
    ['basics', 'مصباح مكبر بإضاءة LED', 'عدسة 5 ديوبتر بذراع قابل للتحريك', 1, 1, 'scope'],
    ['basics', 'شفاط دخان اللحام', 'بفلتر كربوني قابل للتغيير', 1, 1, 'station'],
    ['basics', 'نظارة واقية', 'مقاومة للصدمات', 1, 1, 'home'],
    ['basics', 'كحول أيزوبروبيل 99% + فرشاة ESD', 'لتنظيف بقايا الفلكس والأكسدة', 1, 1, 'tools'],
    ['basics', 'منظف رأس المكواة + مُنشّط الرأس', 'صوف نحاسي + Tip Tinner', 1, 1, 'station'],
    ['basics', 'طقم أنابيب انكماش حراري', 'مقاسات متعددة 2:1', 1, 1, 'wires'],
    ['basics', 'طقم أسلاك أساسي', 'مجدول 22 AWG بألوان + سيليكون 18 AWG أحمر/أسود', 1, 1, 'wires'],
    ['basics', 'حصيرة سيليكون مغناطيسية', 'مقاومة للحرارة لتنظيم البراغي والقطع', 1, 1, 'tools'],

    ['room', 'طاولة عمل', '150×75 سم تقريبًا، سطح متين، ويُفضّل قابلة لضبط الارتفاع', 1, 1, 'room'],
    ['room', 'كرسي عمل قابل للضبط', 'ارتفاع قابل للضبط، دعم قطني، بلا مساند ذراعين، ويُفضّل ESD', 1, 1, 'room'],
    ['room', 'دولاب أدراج للقطع', '30–60 درجًا شفافًا', 1, 1, 'cabinet'],
    ['room', 'مشترك كهرباء بحماية ومفتاح', 'حماية من التيار الزائد والصواعق، 6 مخارج على الأقل', 2, 1, 'room'],
    ['room', 'طفاية حريق CO₂', '2 كجم، تُعلّق بجوار المدخل', 1, 1, 'room'],
    ['room', 'حقيبة إسعافات أولية', 'مع مرهم للحروق', 1, 1, 'room'],
    ['room', 'رف علوي للأجهزة', 'يركّب فوق الطاولة على ارتفاع 30–40 سم', 1, 2, 'room'],
    ['room', 'إضاءة LED للطاولة', 'شريط أو لوح 4000–5000K', 1, 2, 'room'],
    ['room', 'صناديق تنظيم وملصقات', 'للأجهزة قيد الإصلاح والأسلاك', 5, 2, 'cabinet'],
    ['room', 'قنوات لتمديد الأسلاك على الجدار', 'لإبقاء ممر الحركة خاليًا', 1, 3, 'room'],
    ['room', 'حصيرة مضادة للتعب', 'لوضعية الوقوف', 1, 3, 'room'],

    ['measure', 'أطراف قياس بمشابك تمساح', 'سيليكون، CAT III', 1, 1, 'wires'],
    ['measure', 'مزود طاقة DC معملي', '0–30 فولت / 0–5 أمبير مع حد للتيار', 1, 2, 'station'],
    ['measure', 'فاحص قطع إلكترونية', 'LCR-T4 أو ما يماثله، يتعرف تلقائيًا على المقاومات والمكثفات والترانزستورات', 1, 2, 'bench'],
    ['measure', 'عدّاد USB', 'يقيس الجهد والتيار والسعة المشحونة', 1, 2, 'station'],
    ['measure', 'لوحة تجارب + أسلاك جمبر', '830 نقطة + طقم Dupont', 1, 2, 'wires'],
    ['measure', 'أوسيلوسكوب', 'قناتان، 50–100 MHz', 1, 3, 'bench'],
    ['measure', 'مقياس حرارة بالأشعة أو كاميرا حرارية', 'لاكتشاف القطع التي تسخن بسبب القصر', 1, 3, 'bench'],

    ['magnify', 'عدسة يدوية (Loupe)', '10x بإضاءة LED', 1, 2, 'scope'],
    ['magnify', 'مجهر رقمي USB/HDMI', 'بحامل معدني وإضاءة حلقية', 1, 2, 'scope'],
    ['magnify', 'مجهر ستيريو', '7–45x مع إضاءة حلقية — للإصلاح الاحترافي الدقيق', 1, 3, 'scope'],
    ['magnify', 'نظارة مكبرة رأسية', 'عدسات قابلة للتبديل', 1, 3, 'scope'],

    ['rework', 'محطة هواء ساخن', 'إذا لم تكن مدمجة في المحطة — 100–500°م مع تحكم بالتدفق', 1, 2, 'station'],
    ['rework', 'فوهات هواء ساخن متعددة', 'مقاسات 3–10 مم', 1, 2, 'station'],
    ['rework', 'شريط كابتون عازل للحرارة', 'لحماية القطع المجاورة', 1, 2, 'tools'],
    ['rework', 'مسخن سفلي (Preheater)', 'للوحات الكبيرة والشرائح BGA', 1, 3, 'station'],
    ['rework', 'قلم شفط قطع SMD', 'شفط بالهواء لرفع القطع الصغيرة', 1, 3, 'tools'],
    ['rework', 'منظف بالموجات فوق الصوتية', 'لتنظيف اللوحات من آثار السوائل', 1, 3, 'tools'],
    ['rework', 'مبرمج شرائح + مشبك SOIC', 'لقراءة وبرمجة الذاكرة دون فكها', 1, 3, 'wires'],

    ['parts', 'طقم مقاومات 1%', '¼ واط، من 10Ω إلى 1MΩ', 1, 1, 'cabinet'],
    ['parts', 'طقم مكثفات سيراميك', '10pF – 1µF', 1, 1, 'cabinet'],
    ['parts', 'طقم مكثفات إلكتروليتية', '1µF – 1000µF، جهد 16–50 فولت', 1, 1, 'cabinet'],
    ['parts', 'طقم دايودات', '1N4007، 1N4148، زينر، شوتكي', 1, 2, 'cabinet'],
    ['parts', 'طقم ترانزستورات', 'BC547، BC557، 2N2222، MOSFET', 1, 2, 'cabinet'],
    ['parts', 'طقم ليدات 3 و5 مم', 'ألوان متعددة', 1, 2, 'cabinet'],
    ['parts', 'طقم فيوزات', 'زجاجية وسطحية 0.5–5A', 1, 2, 'cabinet'],
    ['parts', 'دارات متكاملة شائعة', 'NE555، LM358، LM7805، AMS1117', 1, 2, 'cabinet'],
    ['parts', 'موصلات Header ومقابس', 'ذكر/أنثى خطوة 2.54 مم، JST', 1, 2, 'cabinet'],
    ['parts', 'سلك مينا 0.1 مم', 'لإصلاح المسارات', 1, 2, 'wires'],
    ['parts', 'كتاب قطع SMD 0805', 'مقاومات ومكثفات', 1, 3, 'cabinet'],
  ];

  let data = {}, filter = 'all', currency = '';
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); data = s.data || {}; currency = s.currency || ''; } catch (e) {}
  const save = () => localStorage.setItem(KEY, JSON.stringify({ data, currency }));
  const rec = i => data[i] || (data[i] = { done: false, qty: ITEMS[i][3], price: '' });
  const money = v => (Math.round(v * 100) / 100).toLocaleString('en-US') + (currency ? ' ' + currency : '');

  function summary() {
    let total = 0, spent = 0, done = 0, ess = 0, essDone = 0;
    ITEMS.forEach((it, i) => {
      const r = rec(i), cost = (+r.price || 0) * (+r.qty || 0);
      total += cost; if (r.done) { done++; spent += cost; }
      if (it[4] === 1) { ess++; if (r.done) essDone++; }
    });
    $('#shop-summary').innerHTML = `
      <div class="o"><b>${done} / ${ITEMS.length}</b><span>العناصر المشتراة</span></div>
      <div class="o"><b>${essDone} / ${ess}</b><span>الأساسيات المكتملة</span></div>
      <div class="o"><b>${money(total)}</b><span>الميزانية التقديرية</span></div>
      <div class="o"><b>${money(total - spent)}</b><span>المتبقي للشراء</span></div>
      <label class="o" style="display:flex;flex-direction:column;font-size:.8rem;gap:.2rem">العملة (اختياري)<input type="text" id="shop-cur" value="${currency}" placeholder="مثال: ريال" style="background:#0f1822;color:var(--text);border:1px solid var(--line);border-radius:7px;padding:.35rem"></label>
      <div class="progress" style="grid-column:1/-1"><div style="width:${done / ITEMS.length * 100}%"></div></div>`;
    $('#shop-cur').onchange = e => { currency = e.target.value.trim(); save(); summary(); };
  }

  function render() {
    const f = $('#shop-filter'); f.innerHTML = '';
    [['all', 'الكل'], ['p1', 'الأساسي فقط'], ['todo', 'لم يُشترَ بعد'], ...CATS.map(c => [c[0], c[1]])].forEach(([k, n]) => {
      const b = el('button', { class: 'btn sm' + (filter === k ? ' on' : '') }, n);
      b.onclick = () => { filter = k; render(); }; f.appendChild(b);
    });
    const box = $('#shop-list'); box.innerHTML = '';
    CATS.forEach(([ck, cn, cd]) => {
      if (!['all', 'p1', 'todo'].includes(filter) && filter !== ck) return;
      const rows = ITEMS.map((it, i) => [it, i]).filter(([it, i]) => it[0] === ck &&
        (filter !== 'p1' || it[4] === 1) && (filter !== 'todo' || !rec(i).done));
      if (!rows.length) return;
      const n = rows.filter(([, i]) => rec(i).done).length;
      const sec = el('div', { class: 'shop-cat' + (ck === 'basics' ? ' essential' : '') });
      sec.innerHTML = `<h3><span>${cn} <small class="muted" style="font-weight:400">— ${cd}</small></span><span class="badge">${n}/${rows.length}</span></h3>
        <table class="shop-table"><thead><tr><th></th><th>العنصر والمواصفات</th><th>الأولوية</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th><th></th></tr></thead><tbody></tbody></table>`;
      const tb = sec.querySelector('tbody');
      rows.forEach(([it, i]) => {
        const r = rec(i);
        const tr = el('tr', { class: r.done ? 'done' : '' }, `
          <td><input type="checkbox" ${r.done ? 'checked' : ''}></td>
          <td><span class="nm"><b>${it[1]}</b></span><small>${it[2]}</small></td>
          <td><span class="prio ${PRIO[it[4]][1]}">${PRIO[it[4]][0]}</span></td>
          <td><input type="number" class="q" min="0" value="${r.qty}" style="width:60px"></td>
          <td><input type="number" class="p" min="0" step="0.01" value="${r.price}" placeholder="—"></td>
          <td class="sum">${r.price ? money(r.price * r.qty) : '—'}</td>
          <td>${it[5] ? `<button class="btn sm ghost" title="عرضه في المعمل">↗</button>` : ''}</td>`);
        tr.querySelector('input[type=checkbox]').onchange = e => { r.done = e.target.checked; save(); render(); };
        const upd = () => { r.qty = +tr.querySelector('.q').value || 0; r.price = tr.querySelector('.p').value; save(); tr.querySelector('.sum').textContent = r.price ? money(r.price * r.qty) : '—'; summary(); };
        tr.querySelector('.q').oninput = upd; tr.querySelector('.p').oninput = upd;
        const go = tr.querySelector('button'); if (go) go.onclick = () => Lab.go(it[5]);
        tb.appendChild(tr);
      });
      box.appendChild(sec);
    });
    summary();
  }

  function csv() {
    const q = s => `"${String(s).replace(/"/g, '""')}"`;
    const lines = [['الفئة', 'العنصر', 'المواصفات', 'الأولوية', 'الكمية', 'سعر الوحدة', 'المجموع', 'تم الشراء'].map(q).join(',')];
    ITEMS.forEach((it, i) => {
      const r = rec(i), cat = CATS.find(c => c[0] === it[0])[1].replace(/^\S+\s/, '');
      lines.push([cat, it[1], it[2], PRIO[it[4]][0], r.qty, r.price, r.price ? r.price * r.qty : '', r.done ? 'نعم' : 'لا'].map(q).join(','));
    });
    const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'قائمة-مشتريات-المعمل.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  }

  function init() {
    render();
    $('#shop-print').onclick = () => { const f = filter; filter = 'all'; render(); window.print(); filter = f; render(); };
    $('#shop-csv').onclick = csv;
  }
  return { init };
})();
