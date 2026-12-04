/* Wires & interconnect: catalogue, AWG calculator, checklist, colour codes */
Lab.Wires = (() => {
  const { $, el } = Lab;
  const wireSvg = (cols, opts = {}) => `<svg viewBox="0 0 240 46">${cols.map((c, i) => {
    const y = 8 + i * (30 / Math.max(1, cols.length - 1 || 1));
    return `<path d="M10 ${y} C 80 ${y - 10}, 160 ${y + 10}, ${opts.short ? 170 : 200} ${y}" stroke="${c}" stroke-width="${opts.w || 6}" fill="none" stroke-linecap="round"/>
      ${opts.strip ? `<line x1="${opts.short ? 170 : 200}" y1="${y}" x2="${opts.short ? 190 : 228}" y2="${y}" stroke="${opts.strip}" stroke-width="${(opts.w || 6) / 2.2}" stroke-linecap="round"/>` : ''}`;
  }).join('')}</svg>`;
  const WIRES = [
    { name: 'سلك نحاسي مجدول (Stranded)', svg: wireSvg(['#d61f1f', '#111'], { strip: '#d08a3c' }), d: 'مجموعة شعيرات نحاسية رفيعة؛ مرن ولا ينكسر مع الحركة.', use: 'توصيل البطاريات والمحركات والأجزاء المتحركة — المقاسات الشائعة 18–24 AWG.' },
    { name: 'سلك مصمت (Solid Core)', svg: wireSvg(['#1f5fd6', '#1f9d3a', '#f4d71b'], { strip: '#d08a3c', w: 5 }), d: 'قلب نحاسي واحد؛ يحتفظ بشكله ويدخل في لوحات التجارب بسهولة.', use: 'لوحات التجارب (Breadboard) والوصلات الثابتة — 22 AWG.' },
    { name: 'سلك سيليكون عالي المرونة', svg: wireSvg(['#ff4d00', '#222'], { strip: '#e0e0e0', w: 8 }), d: 'عزل سيليكون يتحمل حتى 200°م ولا يذوب عند لمس المكواة.', use: 'وصلات الطاقة العالية وأطراف المجسات و الدرونز — 12–20 AWG.' },
    { name: 'سلك مطلي بالمينا (Enamel / Magnet)', svg: wireSvg(['#b5651d'], { w: 2 }), d: 'نحاس رفيع جدًا 0.05–0.2 مم معزول بطبقة ورنيش، يُزال بحرارة المكواة.', use: 'إصلاح المسارات المقطوعة وتوصيل الأطراف الدقيقة (Jumper Wires) ولف الملفات.' },
    { name: 'سلك ربط مطلي بالفضة (Kynar 30AWG)', svg: wireSvg(['#e6e6e6', '#3b82f6'], { strip: '#ccc', w: 3 }), d: 'سلك 30 AWG بعزل Kynar رقيق ومتين.', use: 'وصلات التعديل على اللوحات (Bodge Wires) وإصلاح المسارات.' },
    { name: 'أسلاك جمبر Dupont', svg: wireSvg(['#d61f1f', '#f07c13', '#1f9d3a', '#8b3fd6'], { short: true, strip: '#111', w: 4 }), d: 'أطراف ذكر/أنثى جاهزة لتوصيل الوحدات والمتحكمات.', use: 'النماذج الأولية والاختبار السريع مع Arduino وغيرها.' },
    { name: 'كابل شريطي مسطح (Ribbon)', svg: wireSvg(['#999', '#bbb', '#999', '#bbb', '#999', '#d61f1f'], { w: 3.5 }), d: 'عدة موصلات متوازية في شريط مسطح بخطوة 1.27 مم.', use: 'توصيل اللوحات ببعضها والموصلات IDC.' },
    { name: 'كابل محوري (Coax)', svg: `<svg viewBox="0 0 240 46"><rect x="10" y="12" width="150" height="22" rx="11" fill="#111"/><rect x="160" y="14" width="25" height="18" fill="#c0c0c0"/><rect x="185" y="17" width="20" height="12" fill="#eee"/><line x1="205" y1="23" x2="230" y2="23" stroke="#d08a3c" stroke-width="3"/></svg>`, d: 'موصل مركزي محاط بعازل وشبكة تدريع.', use: 'الإشارات عالية التردد، الهوائيات، وأطراف الأوسيلوسكوب.' },
    { name: 'أطراف قياس الملتيميتر', svg: wireSvg(['#d61f1f', '#111'], { strip: '#c0c0c0', w: 7 }), d: 'أسلاك سيليكون بمجسات مدببة ومشابك تمساح (Alligator).', use: 'القياس والفحص — اختر نوعًا مصنفًا CAT III للأمان.' },
    { name: 'قصدير اللحام (Solder Wire)', svg: `<svg viewBox="0 0 240 46"><circle cx="40" cy="23" r="20" fill="#9aa0a6"/><circle cx="40" cy="23" r="8" fill="#333"/><path d="M58 18 C 120 0, 160 40, 230 20" stroke="#c8ccd2" stroke-width="3" fill="none"/></svg>`, d: 'Sn63/Pb37 ينصهر 183°م، أو SAC305 خالٍ من الرصاص 217°م، بقلب فلكس.', use: 'قطر 0.3–0.5 مم للقطع الدقيقة و 0.8–1.0 مم للأعمال العامة.' },
    { name: 'شريط سحب القصدير (Wick)', svg: `<svg viewBox="0 0 240 46"><rect x="20" y="16" width="200" height="14" fill="#c98a3a"/>${Array.from({ length: 20 }, (_, i) => `<line x1="${20 + i * 10}" y1="16" x2="${30 + i * 10}" y2="30" stroke="#8a5a20"/>`).join('')}</svg>`, d: 'شريط نحاس مضفّر مشبع بالفلكس.', use: 'إزالة القصدير الزائد والجسور — عرض 1.5–2.5 مم.' },
    { name: 'أنابيب الانكماش الحراري', svg: `<svg viewBox="0 0 240 46"><rect x="20" y="10" width="60" height="26" rx="5" fill="#111"/><rect x="95" y="12" width="55" height="22" rx="5" fill="#d61f1f"/><rect x="165" y="15" width="50" height="16" rx="5" fill="#1f5fd6"/></svg>`, d: 'تنكمش بنسبة 2:1 أو 3:1 عند تسخينها بالهواء الساخن.', use: 'عزل وصلات الأسلاك وحمايتها بعد اللحام.' },
  ];
  const CHECK = [
    ['سلك مجدول 22 AWG — 6 ألوان', 'للاستخدام العام والتوصيلات الداخلية'],
    ['سلك مصمت 22 AWG — طقم ألوان', 'للوحات التجارب'],
    ['سلك سيليكون 18 AWG أحمر/أسود', 'لمصادر الطاقة والبطاريات'],
    ['سلك مينا 0.1 مم', 'لإصلاح المسارات المقطوعة'],
    ['سلك Kynar 30 AWG', 'لوصلات التعديل الدقيقة'],
    ['طقم أسلاك جمبر M-M / M-F / F-F', 'للنماذج الأولية'],
    ['أطراف ملتيميتر مع مشابك تمساح', 'للقياس الآمن'],
    ['قصدير 0.5 مم + 0.8 مم بقلب فلكس', 'للحام الدقيق والعام'],
    ['شريط سحب قصدير 2 مم', 'لفك اللحام'],
    ['طقم أنابيب انكماش حراري', 'لعزل الوصلات'],
    ['كابل USB وفحص الشحن', 'لفحص الأجهزة عبر عدّاد USB'],
    ['مشابك اختبار IC (SOIC Clip)', 'لقراءة وبرمجة الشرائح دون فكها'],
  ];
  const AMP = { 10: 55, 12: 41, 14: 32, 16: 22, 18: 16, 20: 11, 22: 7, 24: 3.5, 26: 2.2, 28: 1.4, 30: 0.86 };
  const COLORS = [
    ['#d61f1f', 'أحمر', 'الموجب (+) في دوائر DC'], ['#111', 'أسود', 'السالب / الأرضي (GND) في DC'],
    ['#f4d71b', 'أصفر', 'جهد ثانوي مثل 12V أو إشارة'], ['#f07c13', 'برتقالي', '3.3V في مزودات الحاسوب'],
    ['#1f5fd6', 'أزرق', 'المحايد (N) في التيار المتردد الأوروبي'], ['#7b3f12', 'بني', 'الطور (L) في التيار المتردد الأوروبي'],
    ['linear-gradient(90deg,#1f9d3a 50%,#f4d71b 50%)', 'أخضر/أصفر', 'الأرضي الوقائي (PE)'], ['#f1f1f1', 'أبيض', 'المحايد في الأنظمة الأمريكية / إشارات'],
  ];

  function calc() {
    const n = +$('#awg').value, L = +$('#awg-len').value, I = +$('#awg-cur').value, V = +$('#awg-v').value;
    const d = 0.127 * Math.pow(92, (36 - n) / 39), A = Math.PI * d * d / 4;
    const rpm = 0.0172 / A, R = rpm * L * 2, Vd = I * R, P = I * I * R, pct = Vd / V * 100, max = AMP[n];
    const ok = I <= max && pct <= 5;
    const verdict = I > max ? ['#4a1d1d', `⛔ التيار ${I}A يتجاوز الحد الآمن لهذا المقاس (${max}A) — اختر سلكًا أسمك (رقم AWG أصغر).`]
      : pct > 5 ? ['#4a3a12', `⚠️ هبوط الجهد ${pct.toFixed(1)}% أعلى من 5% — قصّر السلك أو استخدم مقاسًا أكبر.`]
      : ['#14532d', '✅ المقاس مناسب لهذا التيار والطول.'];
    $('#awg-out').innerHTML = `
      <div class="o"><b>${d.toFixed(3)} mm</b><span>القطر</span></div>
      <div class="o"><b>${A.toFixed(3)} mm²</b><span>مساحة المقطع</span></div>
      <div class="o"><b>${(rpm * 1000).toFixed(1)} mΩ/m</b><span>المقاومة لكل متر</span></div>
      <div class="o"><b>${R.toFixed(3)} Ω</b><span>مقاومة الذهاب والإياب</span></div>
      <div class="o"><b>${Vd.toFixed(3)} V</b><span>هبوط الجهد (${pct.toFixed(1)}%)</span></div>
      <div class="o"><b>${P.toFixed(2)} W</b><span>الحرارة المفقودة</span></div>
      <div class="o"><b>${max} A</b><span>أقصى تيار (أسلاك داخلية)</span></div>
      <div class="awg-verdict" style="background:${verdict[0]}">${verdict[1]}</div>`;
    return ok;
  }

  function init() {
    const g = $('#wires-grid');
    WIRES.forEach(w => g.appendChild(el('div', { class: 'wire-card' }, `${w.svg}<h4>${w.name}</h4><p>${w.d}</p><div class="use">🎯 ${w.use}</div>`)));
    const s = $('#awg');
    Object.keys(AMP).forEach(k => s.appendChild(el('option', { value: k }, `${k} AWG`)));
    s.value = 22;
    ['#awg', '#awg-len', '#awg-cur', '#awg-v'].forEach(id => $(id).addEventListener('input', calc));
    calc();
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('vlab-wires') || '[]'); } catch (e) {}
    const ul = $('#wire-checklist');
    const prog = () => { const n = ul.querySelectorAll('input:checked').length; $('#wire-progress').style.width = (n / CHECK.length * 100) + '%'; };
    CHECK.forEach(([t, sub], i) => {
      const li = el('li', { class: saved.includes(i) ? 'done' : '' }, `<input type="checkbox" ${saved.includes(i) ? 'checked' : ''}><span>${t}<small>${sub}</small></span>`);
      li.querySelector('input').onchange = e => {
        li.classList.toggle('done', e.target.checked);
        const all = [...ul.querySelectorAll('input')].map((x, j) => x.checked ? j : -1).filter(j => j >= 0);
        try { localStorage.setItem('vlab-wires', JSON.stringify(all)); } catch (e) {} prog();
      };
      ul.appendChild(li);
    });
    prog();
    const cc = $('#wire-colors');
    COLORS.forEach(([c, n, u]) => cc.appendChild(el('div', { class: 'cc' }, `<i style="background:${c}"></i><span><b>${n}</b> — ${u}</span>`)));
  }
  return { init };
})();
