/* Experiment definitions + scene drawings */
(() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const fmtR = (v, meas) => {
    const f = x => meas ? x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0) : +x.toFixed(2);
    return v >= 1e6 ? f(v / 1e6) + ' MΩ' : v >= 1e3 ? f(v / 1e3) + ' kΩ' : f(v) + ' Ω';
  };
  const colorName = hex => (Lab.COLORS.find(c => c[1] === hex) || ['ذهبي'])[0];

  /* ---------- drawing helpers ---------- */
  const D = {
    mat: () => `<rect width="600" height="360" fill="url(#esdg)"/>`,
    t: (x, y, s, size = 13, col = '#e2e8f0', anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" fill="${col}" text-anchor="${anchor}">${s}</text>`,
    ground: (x = 40, y = 320) => `<circle cx="${x}" cy="${y}" r="11" fill="#c0c0c0" stroke="#555" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="#666"/>${D.t(x + 18, y + 5, '⏚ نقطة التأريض', 11, '#cbd5e1', 'end')}`,
    esdOn: s => s.esd ? `<rect x="470" y="10" width="120" height="26" rx="13" fill="#14532d"/>${D.t(530, 28, '🖐️ سوار ESD متصل', 11)}` : '',
    cabinet: (x = 18, y = 50, hl) => {
      let h = `<rect x="${x}" y="${y}" width="120" height="190" rx="6" fill="#475569" stroke="#1e293b" stroke-width="3"/>`;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++)
        h += `<rect x="${x + 8 + c * 36}" y="${y + 8 + r * 30}" width="32" height="25" rx="2" fill="${hl && r === 0 && c === 0 ? '#fde68a' : '#cbd5e1'}"/><rect x="${x + 18 + c * 36}" y="${y + 26 + r * 30}" width="12" height="3" fill="#64748b"/>`;
      return h + D.t(x + 60, y + 208, '🗄️ دولاب القطع', 12);
    },
    scrap: (x = 30, y = 270) => `<path d="M${x} ${y} h80 l-8 70 h-64 z" fill="#7f1d1d" stroke="#450a0a" stroke-width="2"/>${D.t(x + 40, y + 40, '🗑️ التالف', 12)}`,
    res: (x, y, ohms, k = 1, burnt) => {
      const b = Lab.resBands(ohms);
      return `<g transform="translate(${x} ${y}) scale(${k})"><line x1="-60" y1="0" x2="60" y2="0" stroke="#bbb" stroke-width="3"/>
        <rect x="-30" y="-11" width="60" height="22" rx="9" fill="${burnt ? '#7a5a34' : '#e8cf9a'}"/>
        ${b.map((c, i) => `<rect x="${-22 + i * 11 + (i === 3 ? 7 : 0)}" y="-11" width="6" height="22" fill="${c}"/>`).join('')}</g>`;
    },
    cap: (x, y, k = 1, bulge) => `<g transform="translate(${x} ${y}) scale(${k})">
      <line x1="-10" y1="30" x2="-10" y2="75" stroke="#bbb" stroke-width="3"/><line x1="10" y1="30" x2="10" y2="62" stroke="#bbb" stroke-width="3"/>
      <rect x="-24" y="-40" width="48" height="72" rx="6" fill="#1d3f8f"/><rect x="8" y="-40" width="12" height="72" fill="#cfd8ea"/>
      ${[-24, -8, 8].map(yy => `<text x="14" y="${yy}" font-size="10" fill="#1d3f8f" text-anchor="middle">−</text>`).join('')}
      ${bulge ? `<path d="M-24 -40 Q0 -62 24 -40" fill="#5f79bf"/><circle cx="-14" cy="32" r="6" fill="#7a4b1c" opacity=".8"/>` : `<rect x="-24" y="-44" width="48" height="6" rx="3" fill="#9aa8c8"/>`}
      <text x="-6" y="-2" font-size="9" fill="#e5e7eb" text-anchor="middle" transform="rotate(-90 -6 -2)">100µF 25V</text></g>`,
    diode: (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><line x1="-60" y1="0" x2="60" y2="0" stroke="#bbb" stroke-width="3"/>
      <rect x="-25" y="-10" width="50" height="20" rx="3" fill="#1b1b1b"/><rect x="14" y="-10" width="6" height="20" fill="#ddd"/>
      <text x="-4" y="4" font-size="7" fill="#aaa" text-anchor="middle">4007</text></g>`,
    led: (x, y, k = 1, lit) => `<g transform="translate(${x} ${y}) scale(${k})">
      ${lit ? `<circle cx="0" cy="-8" r="30" fill="#ff2a2a" opacity=".35"/>` : ''}
      <line x1="-6" y1="14" x2="-6" y2="60" stroke="#bbb" stroke-width="3"/><line x1="6" y1="14" x2="6" y2="48" stroke="#bbb" stroke-width="3"/>
      <path d="M-15 14 V-8 a15 15 0 0 1 30 0 V14 Z" fill="#ff2a2a" opacity="${lit ? 1 : .7}"/><rect x="11" y="-4" width="4" height="18" fill="#a11"/></g>`,
    meter: (s, x = 470, y = 120) => `<g><rect x="${x}" y="${y}" width="112" height="190" rx="14" fill="#f5c518" stroke="#a37f00" stroke-width="3"/>
      <rect x="${x + 10}" y="${y + 12}" width="92" height="46" rx="4" fill="#a9b89a" stroke="#333" stroke-width="2"/>
      <text x="${x + 56}" y="${y + 43}" font-size="${(s.lcd || '----').length > 8 ? 13 : 19}" font-family="monospace" font-weight="700" fill="#16200f" text-anchor="middle" direction="ltr">${s.lcd || '----'}</text>
      <circle cx="${x + 56}" cy="${y + 105}" r="30" fill="#222"/><line x1="${x + 56}" y1="${y + 105}" x2="${x + 56 + 24 * Math.cos(-1.2 + (s.modeIdx || 0) * .8)}" y2="${y + 105 + 24 * Math.sin(-1.2 + (s.modeIdx || 0) * .8)}" stroke="#fff" stroke-width="4"/>
      <text x="${x + 56}" y="${y + 154}" font-size="13" fill="#111" text-anchor="middle" font-weight="700">${s.mode || 'OFF'}</text>
      <circle cx="${x + 36}" cy="${y + 175}" r="6" fill="#111"/><circle cx="${x + 76}" cy="${y + 175}" r="6" fill="#d61f1f"/></g>`,
    probes: (pts, x = 470, y = 120) => pts ? `<path d="M${x + 76} ${y + 175} C ${x + 40} ${y + 260}, ${pts[0][0] + 40} ${pts[0][1] + 90}, ${pts[0][0]} ${pts[0][1]}" stroke="#d61f1f" stroke-width="4" fill="none"/>
      <path d="M${x + 36} ${y + 175} C ${x} ${y + 280}, ${pts[1][0] + 30} ${pts[1][1] + 110}, ${pts[1][0]} ${pts[1][1]}" stroke="#111" stroke-width="4" fill="none"/>
      <circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="5" fill="#d61f1f" stroke="#fff"/><circle cx="${pts[1][0]}" cy="${pts[1][1]}" r="5" fill="#111" stroke="#fff"/>` : '',
    pcb: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#0d5c36" stroke="#08361f" stroke-width="4"/>
      ${[[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="#0a0f14" stroke="#c98a3a" stroke-width="2"/>`).join('')}`,
    pad: (x, y, st = 'bare', lead) => {
      let h = `<circle cx="${x}" cy="${y}" r="13" fill="#c98a3a"/>`;
      if (st === 'holes' || st === 'bare') h += `<circle cx="${x}" cy="${y}" r="4.5" fill="#0a0f14"/>`;
      if (lead) h += `<circle cx="${x}" cy="${y}" r="3.5" fill="#d9dde2"/>`;
      if (st === 'flux') h += `<circle cx="${x}" cy="${y}" r="4.5" fill="#0a0f14"/>${lead ? `<circle cx="${x}" cy="${y}" r="3.5" fill="#d9dde2"/>` : ''}<circle cx="${x}" cy="${y}" r="16" fill="#f59e0b" opacity=".35"/>`;
      if (st === 'good' || st === 'old') h += `<circle cx="${x}" cy="${y}" r="12" fill="url(#jg)"/><circle cx="${x - 4}" cy="${y - 4}" r="3" fill="#fff" opacity=".7"/>${st === 'old' ? `<circle cx="${x}" cy="${y}" r="12" fill="#6b7280" opacity=".45"/>` : ''}`;
      if (st === 'hot') h += `<circle cx="${x}" cy="${y}" r="12" fill="#d0d4da"/><circle cx="${x}" cy="${y}" r="24" fill="url(#hotg)"/>`;
      return h;
    },
    jg: `<defs><radialGradient id="jg" cx=".4" cy=".4"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfd3d8"/><stop offset="1" stop-color="#8d939b"/></radialGradient></defs>`,
    fan: (x, y, on) => `<rect x="${x}" y="${y}" width="80" height="70" rx="8" fill="#374151" stroke="#1f2937" stroke-width="3"/><circle cx="${x + 40}" cy="${y + 35}" r="24" fill="#111" stroke="#6b7280"/>
      <g ${on ? `style="transform-origin:${x + 40}px ${y + 35}px;animation:spin .6s linear infinite"` : ''}>${[0, 1, 2, 3].map(i => `<ellipse cx="${x + 40}" cy="${y + 22}" rx="6" ry="12" fill="#9ca3af" transform="rotate(${i * 90} ${x + 40} ${y + 35})"/>`).join('')}</g>
      ${D.t(x + 40, y + 86, on ? '🌀 يعمل' : 'شفاط الدخان', 11, on ? '#86efac' : '#cbd5e1')}`,
    station: (x, y, label, val, unit = '°C') => `<rect x="${x}" y="${y}" width="120" height="64" rx="8" fill="#1f2329" stroke="#0b0d10" stroke-width="3"/>
      <rect x="${x + 8}" y="${y + 8}" width="104" height="30" rx="4" fill="#050607"/>
      <text x="${x + 60}" y="${y + 31}" font-size="20" font-family="monospace" fill="#ff3b30" text-anchor="middle" font-weight="700">${val ?? '---'}${val != null ? unit : ''}</text>${D.t(x + 60, y + 56, label, 11, '#9ca3af')}`,
  };

  /* ================================================================= */
  const E = [];

  /* 1 — Resistor */
  E.push({
    id: 'res', icon: '🟫', title: 'قراءة وقياس المقاومة', cat: 'الفحص والقياس', level: 'مبتدئ', time: '5 د',
    short: 'خذ مقاومة من الدولاب، اقرأ ألوانها بالعدسة، قِسها بالملتيميتر، واحكم على سلامتها.',
    tools: ['cabinet', 'loupe', 'meter', 'scrap'],
    goal: 'التعرف على نظام ألوان المقاومات وقياس قيمتها الفعلية وحساب نسبة الخطأ للحكم على سلامتها.',
    theory: '<p>الحلقتان الأولى والثانية رقمان، والثالثة عدد الأصفار (المضاعف)، والرابعة التفاوت: ذهبي ±5%. نسبة الخطأ = |المقاسة − الاسمية| ÷ الاسمية × 100. إذا تجاوزت التفاوت فالمقاومة تالفة.</p>',
    init() {
      const R = pick([220, 470, 1000, 2200, 4700, 10000, 47000]);
      const bad = Math.random() < 0.35;
      const meas = bad ? R * (1 + pick([-1, 1]) * rnd(0.12, 0.3)) : R * (1 + rnd(-0.035, 0.035));
      const alts = [R, R * 10, R / 10, (R % 1000 === 0 ? R * 100 : R * 100)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
      const opts = alts.sort(() => Math.random() - .5);
      return { R, bad, meas, err: Math.abs(meas - R) / R * 100, names: Lab.resBands(R).map(colorName).map((n, i) => i === 3 ? 'ذهبي' : n), opts: opts.map(v => fmtR(v)), optIdx: opts.indexOf(R) };
    },
    scene(s) {
      let h = D.mat() + D.cabinet(18, 50, !s.taken) + D.scrap(30, 270) + D.meter(s);
      if (s.taken && !s.done) h += D.res(300, 170, s.R, s.zoomed ? 2.1 : 1.3);
      if (s.zoomed && s.taken && !s.done) h += D.t(300, 235, s.names.join(' · '), 13, '#fde68a');
      if (s.measured && !s.done) h += D.probes([[300 + 60 * 2.1, 170], [300 - 60 * 2.1, 170]]);
      if (s.done) h += D.t(300, 180, s.bad ? '🗑️ عُزلت المقاومة التالفة' : '✅ أُعيدت المقاومة إلى درجها', 18);
      const hots = [['cabinet', 18, 50, 120, 200], ['scrap', 26, 266, 92, 80]];
      if (s.taken && !s.done) hots.push(['res', 160, 140, 280, 60]);
      return { svg: h, hots };
    },
    steps: [
      { tool: 'cabinet', text: 'افتح دولاب القطع وخذ مقاومة ¼ واط', choose: { q: 'من أي درج تأخذ المقاومة؟', options: ['درج المقاومات', 'درج المكثفات', 'درج الدايودات'], correct: 0 }, do: s => s.taken = 1, obs: 'أُخذت مقاومة من درج المقاومات ووُضعت على حصيرة ESD.' },
      { tool: 'loupe', target: 'res', text: 'افحص حلقات الألوان بالعدسة المكبرة', why: 'الحلقات صغيرة وقد تتشابه ألوانها (البني والأحمر والبرتقالي).', do: s => s.zoomed = 1, obs: s => `الحلقات: ${s.names.join(' – ')}` },
      { text: 'اقرأ القيمة الاسمية من الألوان', choose: { q: 'ما القيمة الاسمية للمقاومة؟', options: s => s.opts, correct: s => s.optIdx, why: 'الحلقة 1 والحلقة 2 رقمان، والحلقة 3 عدد الأصفار.' }, obs: s => `القيمة الاسمية ${fmtR(s.R)} ±5%`, record: s => ['القيمة الاسمية (من الألوان)', fmtR(s.R) + ' ±5%'] },
      { tool: 'meter', text: 'اضبط الملتيميتر على الوضع المناسب', choose: { q: 'وضع القياس:', options: ['V⎓ جهد', 'Ω أوم', 'A تيار', 'F سعة'], correct: 1, why: (s, i) => ['الجهد يُقاس في دائرة موصولة بالطاقة.', '', 'قياس التيار يكون على التوالي وقد يحرق فيوز الجهاز.', 'وضع السعة للمكثفات فقط.'][i] }, do: s => { s.mode = 'Ω'; s.modeIdx = 1; s.lcd = 'OL'; } },
      { tool: 'meter', target: 'res', text: 'ضع المجسّين على طرفي المقاومة', why: 'لا تمسك الطرفين بأصابعك: مقاومة جسمك تتوازى معها فتغيّر القراءة.', do: s => { s.measured = 1; s.lcd = fmtR(s.meas, true); }, obs: s => `قراءة الملتيميتر: ${fmtR(s.meas, true)}`, record: s => ['القيمة المقاسة', fmtR(s.meas, true)] },
      { text: 'احسب نسبة الخطأ واحكم على المقاومة', choose: { q: s => `نسبة الخطأ = |${fmtR(s.meas, true)} − ${fmtR(s.R)}| ÷ ${fmtR(s.R)} × 100 = <b>${s.err.toFixed(1)}%</b><br>هل المقاومة ضمن التفاوت ±5%؟`, options: ['نعم — ضمن التفاوت (سليمة)', 'لا — خارج التفاوت (تالفة)'], correct: s => s.bad ? 1 : 0, why: 'قارن نسبة الخطأ بالتفاوت 5%.' }, record: s => ['نسبة الخطأ / الحكم', `${s.err.toFixed(1)}% — ${s.bad ? 'تالفة' : 'سليمة'}`], obs: s => s.bad ? 'المقاومة خارج التفاوت ⇒ تالفة.' : 'المقاومة ضمن التفاوت ⇒ سليمة.' },
      { target: s => s.bad ? 'scrap' : 'cabinet', text: 'ضع المقاومة في مكانها المناسب: درجها إن كانت سليمة، أو صندوق التالف إن كانت تالفة', wrongTarget: 'راجع حكمك في الخطوة السابقة.', do: s => s.done = 1, obs: s => s.bad ? 'عُزلت المقاومة في صندوق التالف.' : 'أُعيدت المقاومة إلى درج المقاومات.' },
    ],
    quiz: [
      ['ماذا تعني الحلقة الذهبية الأخيرة؟', ['تفاوت ±5%', 'تفاوت ±10%', 'مضاعف ×10'], 0, 'الذهبي في حلقة التفاوت = ±5%، والفضي = ±10%.'],
      ['لماذا نقيس المقاومة والدائرة مفصولة عن الطاقة؟', ['لأن الجهد الموجود يفسد القراءة وقد يتلف الجهاز', 'لأن القراءة تصبح أسرع', 'لا يوجد فرق'], 0, 'الأوميتر يرسل تيارًا صغيرًا خاصًا به ويحسب المقاومة منه.'],
      ['لماذا لا تمسك طرفي المقاومة بأصابعك أثناء القياس؟', ['لأن مقاومة الجسم تتوازى معها فتغيّر القراءة', 'لأنها ساخنة', 'لأن ذلك يكسر الطرف'], 0, 'يظهر الأثر بوضوح مع القيم الكبيرة (كيلو وميغا أوم).'],
    ],
    conclusion: s => `القيمة الاسمية ${fmtR(s.R)} والمقاسة ${fmtR(s.meas, true)} بنسبة خطأ ${s.err.toFixed(1)}% ⇒ ${s.bad ? 'المقاومة تالفة (خارج التفاوت) وعُزلت.' : 'المقاومة سليمة (ضمن التفاوت ±5%) وأُعيدت إلى درجها.'}`,
  });

  /* 2 — Capacitor */
  E.push({
    id: 'cap', icon: '🔋', title: 'فحص المكثف الإلكتروليتي', cat: 'الفحص والقياس', level: 'مبتدئ', time: '6 د',
    short: 'فحص بصري بالعدسة، تحديد القطبية، تفريغ آمن، ثم قياس السعة والحكم على المكثف.',
    tools: ['esd', 'cabinet', 'loupe', 'discharge', 'meter', 'scrap'],
    goal: 'تعلّم الفحص الآمن للمكثفات الإلكتروليتية: الفحص البصري، القطبية، التفريغ، وقياس السعة.',
    theory: '<p>المكثف الإلكتروليتي له قطبية: الشريط على الجسم يحدد الطرف السالب، وهو الطرف الأقصر. يجب تفريغه قبل القياس. المكثف "الجاف" يفقد سعته وغالبًا تنتفخ قمته؛ والمكثف المقصور يعطي مقاومة قريبة من الصفر.</p>',
    init() { const kind = pick(['ok', 'ok', 'dry', 'short']); return { kind, bulge: kind === 'dry' && Math.random() < .8, read: kind === 'ok' ? rnd(94, 112).toFixed(1) + 'µF' : kind === 'dry' ? rnd(6, 22).toFixed(1) + 'µF' : 'Short' }; },
    scene(s) {
      let h = D.mat() + D.ground() + D.cabinet(18, 40, !s.taken) + D.scrap(160, 270) + D.meter(s) + D.esdOn(s);
      if (s.taken && !s.done) h += D.cap(300, 150, s.zoomed ? 1.9 : 1.3, s.bulge);
      if (s.dis && !s.measured && !s.done) h += `<path d="M${300 - 19} ${150 + 120} q 0 40 30 40 q 30 0 30 -60" stroke="#f59e0b" stroke-width="3" fill="none"/>${D.t(390, 300, 'تفريغ ✓ 0V', 12, '#fcd34d')}`;
      if (s.measured && !s.done) h += D.probes([[300 - 19, 150 + 140], [300 + 19, 150 + 115]]);
      if (s.done) h += D.t(330, 180, s.kind === 'ok' ? '✅ أُعيد المكثف إلى درجه' : '🗑️ عُزل المكثف التالف', 18);
      const hots = [['ground', 26, 306, 120, 30], ['cabinet', 18, 40, 120, 200], ['scrap', 156, 266, 92, 80]];
      if (s.taken && !s.done) hots.push(['cap', 240, 50, 120, 250]);
      return { svg: h, hots };
    },
    steps: [
      { tool: 'esd', target: 'ground', text: 'ارتدِ سوار ESD ووصّل مشبكه بنقطة التأريض في الحصيرة', do: s => s.esd = 1, obs: 'تم توصيل سوار ESD بالأرضي.' },
      { tool: 'cabinet', text: 'خذ مكثفًا من الدولاب', choose: { q: 'أي درج؟', options: ['المقاومات', 'المكثفات الإلكتروليتية', 'الفيوزات'], correct: 1 }, do: s => s.taken = 1, obs: 'أُخذ مكثف 100µF 25V.' },
      { tool: 'loupe', target: 'cap', text: 'افحص جسم المكثف وقمّته بالعدسة المكبرة', do: s => s.zoomed = 1, obs: s => s.bulge ? '⚠ قمة المكثف منتفخة وتوجد آثار تسرب بني عند القاعدة.' : 'الجسم سليم ظاهريًا، والكتابة 100µF 25V، والشريط يحدد السالب.', record: s => ['الفحص البصري', s.bulge ? 'انتفاخ + تسرب' : 'سليم ظاهريًا'] },
      { text: 'حدّد قطبية المكثف', choose: { q: 'أي طرف هو السالب (−)؟', options: ['الطرف الأقصر على جهة الشريط', 'الطرف الأطول', 'لا توجد قطبية'], correct: 0, why: 'الشريط المطبوع بعلامات (−) يدل على السالب.' }, obs: 'السالب = الطرف الأقصر بجانب الشريط.' },
      { tool: 'discharge', target: 'cap', text: 'فرّغ المكثف بوصل سلك التفريغ بين طرفيه لثوانٍ', why: 'المكثف المشحون قد يتلف الملتيميتر، وفي الدوائر عالية الجهد قد يسبب صدمة.', wrong: { screwdriver: 'لا تفرّغ المكثف بقصر طرفيه بالمفك — شرارة قد تتلف المكثف والأداة. استخدم مقاومة تفريغ.' }, do: s => s.dis = 1, obs: 'فُرّغ المكثف عبر مقاومة 1kΩ — الجهد 0V.' },
      { tool: 'meter', text: 'اضبط الملتيميتر', choose: { q: 'وضع القياس:', options: ['Ω أوم', 'F سعة', 'V⎓ جهد', '▶| دايود'], correct: 1 }, do: s => { s.mode = 'F'; s.modeIdx = 3; s.lcd = '0.00µF'; } },
      { tool: 'meter', target: 'cap', text: 'ضع المجس الأحمر على الطرف الموجب والأسود على السالب', do: s => { s.measured = 1; s.lcd = s.read; }, obs: s => `قراءة السعة: ${s.read}`, record: s => ['السعة المقاسة (الاسمية 100µF ±20%)', s.read] },
      { text: 'احكم على حالة المكثف', choose: { q: s => `القراءة: <b>${s.read}</b> — والقيمة الاسمية 100µF ±20%`, options: ['سليم', 'جاف — فقد معظم سعته', 'قصر داخلي'], correct: s => ({ ok: 0, dry: 1, short: 2 })[s.kind], why: 'المدى المقبول 80–120µF؛ القيمة المنخفضة جدًا = جاف؛ Short = قصر.' }, record: s => ['الحكم', { ok: 'سليم', dry: 'جاف', short: 'قصر' }[s.kind]] },
      { target: s => s.kind === 'ok' ? 'cabinet' : 'scrap', text: 'ضع المكثف في مكانه المناسب', wrongTarget: 'راجع حكمك.', do: s => s.done = 1, obs: s => s.kind === 'ok' ? 'أُعيد إلى الدرج.' : 'عُزل في صندوق التالف.' },
    ],
    quiz: [
      ['لماذا نفرّغ المكثف قبل قياسه؟', ['حتى لا تتلف شحنته الملتيميتر أو تسبب صدمة', 'لزيادة سعته', 'ليس ضروريًا'], 0, ''],
      ['ما العلامة الشائعة للمكثف الإلكتروليتي الجاف؟', ['انتفاخ القمة وانخفاض السعة', 'زيادة السعة', 'تغيّر لون الشريط'], 0, ''],
      ['ماذا يحدث إذا رُكّب المكثف الإلكتروليتي بالعكس؟', ['يسخن وقد ينتفخ أو ينفجر', 'يعمل بكفاءة أعلى', 'لا شيء'], 0, ''],
    ],
    conclusion: s => `أظهر الفحص البصري: ${s.bulge ? 'انتفاخًا وتسربًا' : 'جسمًا سليمًا'}، والسعة المقاسة ${s.read} ⇒ المكثف ${{ ok: 'سليم', dry: 'جاف وفقد سعته', short: 'به قصر داخلي' }[s.kind]}.`,
  });

  /* 3 — Diode & LED */
  E.push({
    id: 'diode', icon: '➡️', title: 'فحص الدايود والليد', cat: 'الفحص والقياس', level: 'مبتدئ', time: '5 د',
    short: 'تحديد الأنود والكاثود، القياس في الاتجاهين الأمامي والعكسي، وفحص الليد.',
    tools: ['cabinet', 'loupe', 'meter'],
    goal: 'فحص الدايود بوضع ▶| في الاتجاهين، وتفسير القراءات (سليم / مفتوح / قصر)، وفحص الليد.',
    theory: '<p>الدايود يمرر التيار في اتجاه واحد. في وضع الدايود: الاتجاه الأمامي (الأحمر على الأنود) يعطي 0.5–0.7V لدايود السيليكون، والعكسي يعطي OL. قراءة 0V في الاتجاهين = قصر، وOL في الاتجاهين = مفتوح. الشريط على الجسم يحدد الكاثود.</p>',
    init() { const k = pick(['ok', 'ok', 'open', 'short']); return { k, fwd: k === 'ok' ? rnd(.55, .66).toFixed(3) + 'V' : k === 'open' ? 'OL' : '0.000V', rev: k === 'short' ? '0.000V' : 'OL' }; },
    scene(s) {
      let h = D.mat() + D.cabinet(18, 40, !s.taken) + D.meter(s);
      if (s.taken) { h += D.diode(270, 120, 1.8) + D.t(165, 85, 'الأنود A', 12, '#fde68a') + D.t(375, 85, 'الكاثود K', 12, '#fde68a'); h += D.led(270, 250, 1.2, s.ledLit); }
      if (s.probe === 'fwd') h += D.probes([[165, 120], [375, 120]]);
      if (s.probe === 'rev') h += D.probes([[375, 120], [165, 120]]);
      if (s.probe === 'led') h += D.probes([[263, 322], [277, 308]]);
      const hots = [['cabinet', 18, 40, 120, 200]];
      if (s.taken) hots.push(['anode', 155, 100, 70, 40], ['diode', 228, 98, 84, 44], ['cathode', 316, 100, 70, 40], ['led', 240, 210, 60, 130]);
      return { svg: h, hots };
    },
    steps: [
      { tool: 'cabinet', text: 'خذ دايود تقويم 1N4007 وليدًا أحمر من الدولاب', choose: { q: 'أي درج؟', options: ['المكثفات', 'الدايودات والليدات', 'الترانزستورات'], correct: 1 }, do: s => s.taken = 1, obs: 'أُخذ دايود 1N4007 وليد أحمر 5 مم.' },
      { tool: 'loupe', target: 'diode', text: 'افحص الدايود بالعدسة لتحديد طرف الكاثود', obs: 'الشريط الفضي على الجهة اليمنى ⇒ هذا هو الكاثود (K).' },
      { tool: 'meter', text: 'اضبط الملتيميتر', choose: { q: 'وضع القياس:', options: ['Ω أوم', '▶| دايود', 'V⎓ جهد', 'F سعة'], correct: 1, why: (s, i) => i === 0 ? 'الأوم لا يعطي قراءة موثوقة لوصلة الدايود.' : 'ليس الوضع المناسب.' }, do: s => { s.mode = '▶|'; s.modeIdx = 2; s.lcd = 'OL'; } },
      { tool: 'meter', target: 'anode', text: 'القياس الأمامي: انقر على الأنود لوضع المجس الأحمر عليه (والأسود على الكاثود)', wrongTarget: (s, id) => id === 'cathode' ? 'هذا الكاثود (جهة الشريط). المجس الأحمر يوضع على الأنود في القياس الأمامي.' : 'انقر على طرف الأنود.', do: s => { s.probe = 'fwd'; s.lcd = s.fwd; }, obs: s => `القراءة الأمامية: ${s.fwd}`, record: s => ['القراءة الأمامية', s.fwd] },
      { tool: 'meter', target: 'cathode', text: 'القياس العكسي: اعكس المجسين — انقر على الكاثود لوضع الأحمر عليه', do: s => { s.probe = 'rev'; s.lcd = s.rev; }, obs: s => `القراءة العكسية: ${s.rev}`, record: s => ['القراءة العكسية', s.rev] },
      { text: 'فسّر القراءتين', choose: { q: s => `أمامي: <b>${s.fwd}</b> — عكسي: <b>${s.rev}</b>`, options: ['سليم', 'مفتوح (OL في الاتجاهين)', 'قصر (0V في الاتجاهين)'], correct: s => ({ ok: 0, open: 1, short: 2 })[s.k] }, record: s => ['حالة الدايود', { ok: 'سليم', open: 'مفتوح', short: 'قصر' }[s.k]] },
      { tool: 'meter', target: 'led', text: 'افحص الليد: الأحمر على الطرف الأطول والأسود على الأقصر', do: s => { s.probe = 'led'; s.lcd = '1.86V'; s.ledLit = 1; }, obs: 'القراءة 1.86V والليد يضيء خافتًا ⇒ الليد سليم.', record: () => ['جهد الليد الأمامي', '1.86V (أضاء خافتًا)'] },
      { text: 'حدّد قطبية الليد', choose: { q: 'أي طرف في الليد هو الأنود (+)؟', options: ['الطرف الأطول', 'الطرف الأقصر بجانب الحافة المسطحة'], correct: 0 } },
    ],
    quiz: [
      ['ما القراءة الطبيعية لدايود سيليكون سليم في الاتجاه الأمامي؟', ['0.5–0.7V', '0V', 'OL'], 0, ''],
      ['دايود يعطي 0.00V في الاتجاهين يعني:', ['قصر', 'سليم', 'مفتوح'], 0, ''],
      ['لماذا يضيء الليد خافتًا أثناء فحصه بوضع الدايود؟', ['لأن الجهاز يمرر تيارًا صغيرًا في الاتجاه الأمامي', 'لأنه تالف', 'لأن الحصيرة موصلة'], 0, ''],
    ],
    conclusion: s => `الدايود: أمامي ${s.fwd} وعكسي ${s.rev} ⇒ ${{ ok: 'سليم', open: 'مفتوح', short: 'مقصور' }[s.k]}. الليد أعطى 1.86V وأضاء ⇒ سليم.`,
  });

  /* 4 — THT soldering */
  E.push({
    id: 'solder', icon: '🔥', title: 'لحام قطعة نافذة الأطراف', cat: 'محطة اللحام', level: 'متوسط', time: '8 د',
    short: 'ضبط المكواة، تركيب مقاومة، فلكس، تسخين، إضافة القصدير، قص الأطراف، والفحص بالعدسة.',
    tools: ['fan', 'iron', 'cabinet', 'pliers', 'flux', 'solder', 'cutter', 'loupe', 'ipa'],
    goal: 'إتقان خطوات اللحام الصحيح لقطعة THT والحصول على نقطة لحام لامعة مخروطية.',
    theory: '<p>القاعدة: سخّن الوسادة والطرف معًا 2–3 ثوانٍ، ثم أضف القصدير إلى الوسادة (لا إلى رأس المكواة)، ثم ارفع القصدير ثم المكواة. حرارة 300–350°م لقصدير الرصاص. الحرارة أو الوقت القليل = لحام بارد، والزائد = احتراق الفلكس ورفع الوسادة.</p>',
    init: () => ({}),
    scene(s) {
      let h = D.jg + D.mat() + D.fan(500, 15, s.fan) + D.station(20, 15, 'المكواة', s.temp) + D.pcb(110, 110, 380, 220);
      h += `<rect x="205" y="175" width="190" height="50" fill="none" stroke="#e9fff2" stroke-dasharray="4 3"/>${D.t(300, 165, 'R1 — 1kΩ', 13, '#e9fff2')}`;
      const st1 = s.j1 ? 'good' : s.f1 ? 'flux' : s.h1 ? 'hot' : 'bare', st2 = s.j2 ? 'good' : 'bare';
      h += D.pad(220, 200, st1, s.placed) + D.pad(380, 200, st2, s.placed);
      if (s.placed) h += `<rect x="270" y="189" width="60" height="22" rx="9" fill="#e8cf9a"/>${Lab.resBands(1000).map((c, i) => `<rect x="${278 + i * 11 + (i === 3 ? 7 : 0)}" y="189" width="6" height="22" fill="${c}"/>`).join('')}<line x1="233" y1="200" x2="270" y2="200" stroke="#bbb" stroke-width="3"/><line x1="330" y1="200" x2="367" y2="200" stroke="#bbb" stroke-width="3"/>`;
      if (s.placed && !s.cut) h += D.t(300, 260, 'الأطراف الزائدة بارزة من الجهة الخلفية ✂️', 12, '#fcd34d');
      if (s.clean) h += D.t(300, 300, '✨ اللوحة نظيفة', 13, '#86efac');
      const hots = [['fan', 500, 15, 80, 90], ['board', 110, 110, 380, 220]];
      if (s.placed) hots.push(['pad1', 196, 176, 48, 48], ['pad2', 356, 176, 48, 48], ['leads', 250, 240, 100, 30]);
      return { svg: h, hots };
    },
    steps: [
      { tool: 'fan', target: 'fan', text: 'شغّل شفاط الدخان قبل البدء', do: s => s.fan = 1, obs: 'شفاط الدخان يعمل.' },
      { tool: 'iron', text: 'اضبط حرارة المكواة لقصدير Sn63/Pb37', param: { key: 'temp', label: 'حرارة المكواة', unit: '°م', min: 200, max: 480, step: 5, init: 250, range: [300, 350], bad: v => v < 300 ? `${v}°م منخفضة — سيكون اللحام باردًا وباهتًا.` : `${v}°م مرتفعة — تحرق الفلكس وتؤكسد الرأس وقد ترفع الوسادة.` }, obs: (s, v) => `ضُبطت المكواة على ${v}°م.`, record: (s, v) => ['حرارة المكواة', v + '°م'] },
      { tool: 'cabinet', text: 'خذ المقاومة R1 = 1kΩ حسب المخطط', choose: { q: 'أي مقاومة؟', options: ['1kΩ — بني، أسود، أحمر', '10kΩ — بني، أسود، برتقالي', '100Ω — بني، أسود، بني'], correct: 0, why: 'الحلقة الثالثة (المضاعف) الحمراء = ×100 ⇒ 10×100 = 1kΩ.' }, obs: 'أُخذت مقاومة 1kΩ.' },
      { tool: 'pliers', target: 'board', text: 'اثنِ الأطراف بالزرادية وأدخل المقاومة في ثقبي R1', do: s => s.placed = 1, obs: 'رُكّبت المقاومة وثُنيت الأطراف قليلًا لتثبيتها.' },
      { tool: 'flux', target: 'pad1', text: 'ضع قليلًا من الفلكس على الوسادة الأولى', do: s => s.f1 = 1, obs: 'أُضيف الفلكس.' },
      { tool: 'iron', text: 'ضع رأس المكواة ملامسًا للوسادة والطرف معًا — كم ثانية تسخّن قبل إضافة القصدير؟', param: { key: 'time', label: 'مدة التسخين', unit: 'ثانية', min: 0.5, max: 8, step: 0.5, init: 0.5, range: [1.5, 4], bad: v => v < 1.5 ? 'وقت قصير — لن تسخن الوسادة فيتكوّن لحام بارد.' : 'وقت طويل — يحترق الفلكس وقد تنفصل الوسادة النحاسية.' }, do: s => s.h1 = 1, obs: (s, v) => `سُخّنت الوسادة والطرف ${v} ثانية.`, record: (s, v) => ['زمن التسخين', v + ' ث'] },
      { tool: 'solder', target: 'pad1', text: 'أضف القصدير إلى الوسادة (في الجهة المقابلة للمكواة)', wrong: { iron: 'المكواة موضوعة بالفعل — الآن تحتاج سلك القصدير.' }, do: s => s.j1 = 1, obs: 'انساب القصدير حول الطرف وغطّى الوسادة.' },
      { tool: 'iron', target: 'pad2', text: 'الحم الطرف الثاني بالطريقة نفسها', do: s => s.j2 = 1, obs: 'لُحم الطرف الثاني.' },
      { tool: 'cutter', target: 'leads', text: 'قص الأطراف الزائدة فوق نقطة اللحام', why: 'وجّه الطرف المقصوص إلى الأسفل حتى لا يطير.', do: s => s.cut = 1, obs: 'قُصّت الأطراف بشكل مستوٍ.' },
      { tool: 'loupe', target: 'pad1', text: 'افحص نقطتي اللحام بالعدسة المكبرة', obs: 'النقطة لامعة مخروطية مقعّرة تغطي الوسادة بالكامل.' },
      { text: 'قيّم جودة اللحام', choose: { q: 'كيف تبدو نقطة اللحام الجيدة؟', options: ['لامعة مخروطية مقعرة تغطي الوسادة', 'كرة كبيرة باهتة', 'قليلة لا تغطي الحلقة'], correct: 0 } },
      { tool: 'ipa', target: 'board', text: 'نظّف بقايا الفلكس بالكحول والفرشاة', do: s => s.clean = 1, obs: 'نُظّفت اللوحة من بقايا الفلكس.' },
    ],
    quiz: [
      ['لماذا نسخّن الوسادة والطرف معًا قبل إضافة القصدير؟', ['حتى يتبلل الاثنان ويتدفق القصدير عليهما', 'لتوفير القصدير', 'لتبريد المكواة'], 0, ''],
      ['ما السبب الشائع للحام البارد؟', ['حرارة أو وقت غير كافيين أو تحرّك القطعة قبل التجمد', 'استخدام الفلكس', 'قص الأطراف'], 0, ''],
      ['لماذا نشغّل شفاط الدخان؟', ['أبخرة الفلكس مهيّجة للجهاز التنفسي', 'لتبريد اللوحة', 'لتسريع الانصهار'], 0, ''],
    ],
    conclusion: s => `لُحمت المقاومة R1 بحرارة ${s.temp}°م وزمن تسخين ${s.time} ث، ونتجت نقاط لحام لامعة مخروطية، وقُصّت الأطراف ونُظّفت اللوحة.`,
  });

  /* 5 — Desoldering */
  E.push({
    id: 'desolder', icon: '🪠', title: 'فك قطعة بالشفاط والشريط', cat: 'أدوات الفك', level: 'متوسط', time: '7 د',
    short: 'فك مقاومة من لوحة باستخدام المكواة وشفاط القصدير وشريط السحب دون إتلاف الوسادات.',
    tools: ['fan', 'iron', 'flux', 'solder', 'pump', 'wick', 'tweezers', 'loupe', 'ipa'],
    goal: 'إزالة قطعة نافذة الأطراف بأمان وترك الثقوب نظيفة لتركيب البديل.',
    theory: '<p>القصدير القديم صعب الانصهار؛ أضف فلكس وقليلًا من القصدير الطازج أولًا. سخّن حتى ينصهر ثم استخدم الشفاط فورًا، أو ضع الشريط فوق النقطة واضغط عليه بالمكواة. لا تسحب القطعة بالقوة.</p>',
    init: () => ({}),
    scene(s) {
      let h = D.jg + D.mat() + D.fan(500, 15, s.fan) + D.station(20, 15, 'المكواة', s.temp) + D.pcb(110, 110, 380, 220);
      h += D.t(300, 160, 'R2', 13, '#e9fff2');
      const p1 = s.c1 ? 'holes' : s.m1 ? 'hot' : s.f1 ? 'flux' : 'old', p2 = s.c2 ? 'holes' : s.f2 ? 'flux' : 'old';
      h += D.pad(220, 200, p1, !s.removed) + D.pad(380, 200, p2, !s.removed);
      if (!s.removed) h += `<rect x="270" y="189" width="60" height="22" rx="9" fill="#e8cf9a"/>${Lab.resBands(4700).map((c, i) => `<rect x="${278 + i * 11 + (i === 3 ? 7 : 0)}" y="189" width="6" height="22" fill="${c}"/>`).join('')}<line x1="233" y1="200" x2="270" y2="200" stroke="#bbb" stroke-width="3"/><line x1="330" y1="200" x2="367" y2="200" stroke="#bbb" stroke-width="3"/>`;
      else h += D.t(300, 260, '✅ أُزيلت القطعة — الثقوب نظيفة', 13, '#86efac');
      if (s.clean) h += D.t(300, 300, '✨ نُظّفت اللوحة', 12, '#86efac');
      const hots = [['fan', 500, 15, 80, 90], ['board', 110, 270, 380, 60], ['pad1', 196, 176, 48, 48], ['pad2', 356, 176, 48, 48]];
      if (!s.removed) hots.push(['comp', 262, 182, 76, 36]);
      return { svg: h, hots };
    },
    steps: [
      { tool: 'fan', target: 'fan', text: 'شغّل شفاط الدخان', do: s => s.fan = 1, obs: 'شفاط الدخان يعمل.' },
      { tool: 'iron', text: 'اضبط حرارة المكواة للفك', why: 'الفك يحتاج حرارة أعلى قليلًا من اللحام لأن القصدير القديم والوسادة تمتص الحرارة.', param: { key: 'temp', label: 'حرارة المكواة', unit: '°م', min: 200, max: 480, step: 5, init: 300, range: [340, 380] }, obs: (s, v) => `المكواة على ${v}°م.`, record: (s, v) => ['حرارة الفك', v + '°م'] },
      { tool: 'flux', target: 'pad1', text: 'أضف فلكس على النقطة الأولى', do: s => s.f1 = 1, obs: 'أُضيف الفلكس على النقطة الأولى.' },
      { tool: 'solder', target: 'pad1', text: 'أضف قليلًا من القصدير الطازج إلى النقطة القديمة', why: 'القصدير الطازج يخلط القديم ويخفض حرارة انصهاره ويحسّن انتقال الحرارة.', obs: 'أُضيف قصدير طازج.' },
      { tool: 'iron', target: 'pad1', text: 'سخّن النقطة حتى ينصهر القصدير بالكامل', do: s => s.m1 = 1, obs: '🔥 انصهر القصدير.' },
      { tool: 'pump', target: 'pad1', text: 'ضع فوهة الشفاط فوق القصدير المنصهر واضغط الزر فورًا', wrong: { wick: 'يمكن استخدامه، لكن في هذه الخطوة نتدرب على الشفاط.' }, do: s => s.c1 = 1, obs: 'سُحب القصدير من الثقب الأول.' },
      { tool: 'flux', target: 'pad2', text: 'أضف فلكس على النقطة الثانية', do: s => s.f2 = 1 },
      { tool: 'wick', target: 'pad2', text: 'ضع شريط السحب فوق النقطة الثانية واضغط عليه بالمكواة 2–3 ثوانٍ', do: s => s.c2 = 1, obs: 'امتص الشريط القصدير من النقطة الثانية.' },
      { tool: 'tweezers', target: 'comp', text: 'حرّك القطعة بلطف بالملقاط وأخرجها', why: 'يجب أن تخرج دون مقاومة؛ إن علقت فأعد التسخين ولا تشدّها.', do: s => s.removed = 1, obs: 'خرجت القطعة بسهولة.' },
      { tool: 'loupe', target: 'pad1', text: 'افحص الثقوب والوسادات بالعدسة', obs: 'الثقوب مفتوحة والوسادات سليمة وغير مرفوعة.' },
      { text: 'سؤال عملي', choose: { q: 'إذا بقي أحد الثقوب مسدودًا بالقصدير، ماذا تفعل؟', options: ['أضيف قصديرًا طازجًا وأسخّن ثم أستخدم الشفاط مرة أخرى', 'أدفع الطرف الجديد بالقوة', 'أثقبه بمثقاب'], correct: 0 } },
      { tool: 'ipa', target: 'board', text: 'نظّف المكان بالكحول', do: s => s.clean = 1, obs: 'نُظّف مكان القطعة.' },
    ],
    quiz: [
      ['لماذا نضيف قصديرًا طازجًا قبل الفك؟', ['يحتوي فلكسًا ويسهّل انصهار القصدير القديم', 'لزيادة كمية اللحام', 'لا داعي له'], 0, ''],
      ['متى يُفضّل شريط السحب على الشفاط؟', ['لتنظيف الوسادات المسطحة وإزالة جسور SMD', 'للثقوب العميقة فقط', 'لا يُستخدم أبدًا'], 0, ''],
      ['ما خطر شدّ القطعة قبل انصهار اللحام تمامًا؟', ['اقتلاع الوسادة والمسار النحاسي', 'لا يوجد خطر', 'تبريد المكواة'], 0, ''],
    ],
    conclusion: () => 'فُكّت المقاومة R2 باستخدام المكواة مع الشفاط للنقطة الأولى وشريط السحب للنقطة الثانية، وبقيت الثقوب نظيفة والوسادات سليمة وجاهزة لتركيب البديل.',
  });

  /* 6 — SMD rework */
  E.push({
    id: 'smd', icon: '💨', title: 'فك وتركيب شريحة SMD بالهواء الساخن', cat: 'محطة اللحام', level: 'متقدم', time: '12 د',
    short: 'حماية القطع المجاورة، مسخن سفلي، ضبط الهواء الساخن، فك شريحة SOIC وتركيب بديل وإزالة جسر تحت المجهر.',
    tools: ['esd', 'kapton', 'preheat', 'hotair', 'flux', 'tweezers', 'wick', 'cabinet', 'stereo', 'ipa'],
    goal: 'استبدال دارة متكاملة سطحية (SOIC-8) بالهواء الساخن دون إتلاف اللوحة أو القطع المجاورة.',
    theory: '<p>اضبط الهواء على 320–380°م بتدفق منخفض إلى متوسط (2–5) حتى لا تطير القطع الصغيرة. المسخن السفلي (100–150°م) يقلل الصدمة الحرارية ويمنع تقوس اللوحة. الشريط البرتقالي (كابتون) يحمي القطع المجاورة. طابق علامة الطرف 1 عند التركيب، وافحص الجسور تحت المجهر.</p>',
    init: () => ({}),
    scene(s) {
      let h = D.mat() + D.ground() + D.esdOn(s) + D.station(20, 15, 'المسخن', s.pre) + D.station(150, 15, 'الهواء', s.air) + D.pcb(120, 100, 360, 200);
      if (s.pre) h += `<rect x="120" y="295" width="360" height="10" fill="#f97316" opacity=".5"/>`;
      const cx = 300, cy = 200;
      // neighbours
      [[180, 150], [180, 250], [420, 150], [420, 250]].forEach(([x, y]) => h += `<rect x="${x - 12}" y="${y - 6}" width="24" height="12" fill="#b8865b"/><rect x="${x - 16}" y="${y - 6}" width="5" height="12" fill="#ccc"/><rect x="${x + 11}" y="${y - 6}" width="5" height="12" fill="#ccc"/>`);
      h += `<rect x="360" y="135" width="34" height="34" fill="#222"/>`;
      if (s.kapton) [[160, 135], [160, 235], [400, 135], [400, 235], [352, 127]].forEach(([x, y]) => h += `<rect x="${x}" y="${y}" width="${x === 352 ? 50 : 40}" height="${x === 352 ? 50 : 30}" fill="#f59e0b" opacity=".55"/>`);
      for (let i = 0; i < 4; i++) {
        const x = cx - 36 + i * 24;
        h += `<rect x="${x - 5}" y="${cy - 52}" width="10" height="22" fill="${s.cleaned || !s.removed ? '#c98a3a' : '#c9ccd1'}"/><rect x="${x - 5}" y="${cy + 30}" width="10" height="22" fill="${s.cleaned || !s.removed ? '#c98a3a' : '#c9ccd1'}"/>`;
      }
      h += `<circle cx="${cx - 52}" cy="${cy + 44}" r="4" fill="#e9fff2"/>${D.t(cx - 62, cy + 70, 'طرف 1', 10, '#e9fff2')}`;
      if (!s.removed || s.placed) {
        for (let i = 0; i < 4; i++) { const x = cx - 36 + i * 24; h += `<rect x="${x - 3}" y="${cy - 46}" width="6" height="18" fill="#d0d4da"/><rect x="${x - 3}" y="${cy + 28}" width="6" height="18" fill="#d0d4da"/>`; }
        h += `<rect x="${cx - 52}" y="${cy - 30}" width="104" height="60" rx="3" fill="#1b1b1b"/><circle cx="${cx - 40}" cy="${cy + 18}" r="4" fill="#444"/>${D.t(cx, cy + 5, 'LM358', 13, '#bbb')}`;
      }
      if (s.molten && !s.removed) h += `<circle cx="${cx}" cy="${cy}" r="80" fill="url(#hotg)" opacity=".8"/>`;
      if (s.flux && !s.removed) h += `<rect x="${cx - 58}" y="${cy - 56}" width="116" height="112" rx="10" fill="#f59e0b" opacity=".18"/>`;
      if (s.bridge && !s.fixed) h += `<ellipse cx="${cx - 24}" cy="${cy + 41}" rx="17" ry="6" fill="#e3e6ea"/>`;
      if (s.found && !s.fixed) h += `<circle cx="${cx - 24}" cy="${cy + 41}" r="22" fill="none" stroke="#ef4444" stroke-width="3"/>`;
      const hots = [['ground', 26, 306, 120, 30], ['board', 120, 100, 360, 40], ['neighbors', 150, 120, 80, 160], ['neighbors', 380, 120, 100, 160]];
      hots.push([s.removed && !s.placed ? 'pads' : 'ic', cx - 60, cy - 56, 120, 112]);
      if (s.found && !s.fixed) hots.push(['bridge', cx - 46, cy + 30, 44, 24]);
      return { svg: h, hots };
    },
    steps: [
      { tool: 'esd', target: 'ground', text: 'ارتدِ سوار ESD — الدارات المتكاملة حساسة جدًا للكهرباء الساكنة', do: s => s.esd = 1, obs: 'سوار ESD متصل.' },
      { tool: 'kapton', target: 'neighbors', text: 'غطِّ القطع المجاورة (المكثفات والموصل) بشريط الكابتون', do: s => s.kapton = 1, obs: 'غُطّيت القطع المجاورة بشريط كابتون.' },
      { tool: 'preheat', text: 'اضبط المسخن السفلي', param: { key: 'pre', label: 'حرارة المسخن السفلي', unit: '°م', min: 50, max: 250, step: 5, init: 60, range: [100, 150], bad: v => v > 150 ? 'حرارة سفلية عالية قد تتلف القطع البلاستيكية.' : 'منخفضة جدًا — لن تقلل الفرق الحراري.' }, obs: (s, v) => `المسخن على ${v}°م.`, record: (s, v) => ['المسخن السفلي', v + '°م'] },
      { tool: 'hotair', text: 'اضبط حرارة الهواء الساخن', param: { key: 'air', label: 'حرارة الهواء', unit: '°م', min: 100, max: 500, step: 5, init: 200, range: [320, 380], bad: v => v > 380 ? 'حرارة زائدة قد تحرق اللوحة وتغيّر لونها.' : 'منخفضة — ستطول مدة التسخين وتسخن اللوحة كلها.' }, obs: (s, v) => `الهواء على ${v}°م.`, record: (s, v) => ['حرارة الهواء الساخن', v + '°م'] },
      { tool: 'hotair', text: 'اضبط تدفق الهواء', param: { key: 'flow', label: 'تدفق الهواء', unit: '', min: 1, max: 9, step: 1, init: 8, range: [2, 5], bad: v => v > 5 ? 'تدفق قوي — سيطيّر المكثفات الصغيرة المجاورة!' : 'ضعيف جدًا.' }, obs: (s, v) => `التدفق على ${v}.`, record: (s, v) => ['تدفق الهواء', v] },
      { tool: 'flux', target: 'ic', text: 'ضع الفلكس على أطراف الشريحة', do: s => s.flux = 1, obs: 'أُضيف الفلكس على الأطراف.' },
      { tool: 'hotair', target: 'ic', text: 'حرّك الفوهة بشكل دائري فوق الشريحة حتى ينصهر القصدير في كل الأطراف', do: s => s.molten = 1, obs: '💨 انصهر القصدير تحت كل الأطراف (~30 ثانية).' },
      { tool: 'tweezers', target: 'ic', text: 'ارفع الشريحة بالملقاط مباشرة للأعلى', wrong: { pliers: 'الزرادية قد تكسر الشريحة — استخدم الملقاط.' }, do: s => s.removed = 1, obs: 'رُفعت الشريحة دون جرّ الوسادات.' },
      { tool: 'wick', target: 'pads', text: 'نظّف الوسادات من القصدير القديم بالشريط والمكواة', do: s => s.cleaned = 1, obs: 'الوسادات نظيفة ومستوية.' },
      { tool: 'cabinet', text: 'خذ شريحة بديلة مطابقة', choose: { q: 'أي قطعة؟', options: ['LM358 — غلاف SOIC-8', 'LM358 — غلاف DIP-8', 'NE555 — غلاف SOIC-8'], correct: 0, why: 'يجب أن يتطابق الرقم والغلاف معًا.' }, obs: 'أُخذت LM358 بغلاف SOIC-8.' },
      { text: 'حدّد اتجاه الشريحة', choose: { q: 'كيف تضع الشريحة على الوسادات؟', options: ['النقطة (الطرف 1) عند علامة الطرف 1 على اللوحة', 'بأي اتجاه، فالأطراف متماثلة'], correct: 0 } },
      { tool: 'tweezers', target: 'pads', text: 'ضع الشريحة الجديدة على الوسادات بدقة', do: s => s.placed = 1, obs: 'وُضعت الشريحة ومحاذاة الأطراف مضبوطة.' },
      { tool: 'hotair', target: 'ic', text: 'أعِد لحام الشريحة بالهواء الساخن', do: s => { s.bridge = 1; s.molten = 0; }, obs: 'لُحمت الشريحة — سحبها التوتر السطحي إلى مكانها.' },
      { tool: 'stereo', target: 'ic', text: 'افحص الأطراف تحت المجهر الستيريو', wrong: { lamp: 'تكبير المصباح (~2x) لا يكفي لرؤية جسور بين أطراف دقيقة.' }, do: s => s.found = 1, obs: '⚠ وُجد جسر قصدير بين الطرفين 2 و3!', record: () => ['الفحص المجهري', 'جسر بين الطرفين 2 و3'] },
      { tool: 'wick', target: 'bridge', text: 'أزل الجسر: فلكس + شريط السحب + المكواة', do: s => s.fixed = 1, obs: 'أُزيل الجسر والأطراف منفصلة.', record: () => ['بعد الإصلاح', 'لا جسور'] },
      { tool: 'ipa', target: 'board', text: 'نظّف بقايا الفلكس وانزع شريط الكابتون', do: s => s.kapton = 0, obs: 'نُظّفت اللوحة.' },
    ],
    quiz: [
      ['لماذا نستخدم المسخن السفلي؟', ['يقلل الفرق الحراري ويمنع تقوس اللوحة ويسرّع الفك', 'لتجفيف الفلكس', 'لتبريد اللوحة'], 0, ''],
      ['لماذا نغطي القطع المجاورة بشريط كابتون؟', ['لحمايتها من الهواء الساخن', 'لتأريضها', 'لتثبيت اللوحة'], 0, ''],
      ['كيف نعرف الاتجاه الصحيح للشريحة؟', ['النقطة أو الشق يحدد الطرف 1 ويطابق علامة اللوحة', 'من لون الشريحة', 'الاتجاه لا يهم'], 0, ''],
    ],
    conclusion: s => `استُبدلت LM358 (SOIC-8) بهواء ${s.air}°م وتدفق ${s.flow} مع مسخن سفلي ${s.pre}°م. كشف المجهر جسرًا بين الطرفين 2 و3 وأُزيل بشريط السحب.`,
  });

  /* 7 — Wire splice */
  E.push({
    id: 'wire', icon: '〰️', title: 'تمديد سلك ولحامه وعزله', cat: 'الأسلاك', level: 'متوسط', time: '8 د',
    short: 'اختيار مقاس ونوع السلك لتيار 3A، التقشير، أنبوب الانكماش، الجدل واللحام، ثم فحص الاستمرارية.',
    tools: ['wire', 'stripper', 'shrink', 'pliers', 'flux', 'iron', 'solder', 'hotair', 'meter'],
    goal: 'تنفيذ وصلة سلك متينة ومعزولة لتغذية محرك 12V يسحب 3A.',
    theory: '<p>كلما صغر رقم AWG زاد سُمك السلك والتيار الذي يتحمله. السلك المجدول مرن ويتحمل الحركة، والمصمت ينكسر مع الاهتزاز. أدخل أنبوب الانكماش قبل اللحام، ثم اسحبه فوق الوصلة وسخّنه بهواء 120–200°م.</p>',
    init: () => ({}),
    scene(s) {
      let h = D.jg + D.mat() + D.meter(s, 470, 140);
      const col = s.type ? '#d61f1f' : '#666', w = s.awg ? 12 : 6;
      h += `<line x1="30" y1="170" x2="${s.twisted ? 292 : 250}" y2="170" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><line x1="${s.twisted ? 308 : 350}" y1="170" x2="440" y2="170" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
      if (s.stripped) h += s.twisted ? `<path d="M286 170 q14 -8 28 0 q-14 8 -28 0" fill="${s.soldered ? '#d0d4da' : '#d08a3c'}" stroke="${s.soldered ? '#aaa' : '#a0601c'}" stroke-width="5"/>` : `<line x1="250" y1="170" x2="266" y2="170" stroke="#d08a3c" stroke-width="5"/><line x1="334" y1="170" x2="350" y2="170" stroke="#d08a3c" stroke-width="5"/>`;
      if (s.flux && !s.soldered) h += `<circle cx="300" cy="170" r="20" fill="#f59e0b" opacity=".3"/>`;
      if (s.heated && !s.soldered) h += `<circle cx="300" cy="170" r="30" fill="url(#hotg)"/>`;
      if (s.tube) h += s.shrunk ? `<rect x="270" y="160" width="60" height="20" rx="8" fill="#111"/>` : `<rect x="${s.slid ? 268 : 110}" y="${s.slid ? 157 : 158}" width="64" height="24" rx="6" fill="#111" opacity=".85"/>`;
      if (s.tested) h += D.probes([[30, 170], [440, 170]], 470, 140);
      h += D.t(235, 230, s.awg ? `سلك ${s.awg}${s.type ? ' — ' + s.type : ''}` : 'سلك التغذية (12V / 3A)', 13, '#cbd5e1');
      const hots = [['wire', 30, 140, 200, 60], ['ends', 240, 140, 120, 60], ['far', 20, 150, 30, 40], ['far', 425, 150, 30, 40]];
      return { svg: h, hots };
    },
    steps: [
      { tool: 'wire', text: 'اختر مقاس السلك المناسب لتيار 3A', choose: { q: 'المقاس (مع الحد الأقصى للتيار في التمديدات الداخلية):', options: ['30 AWG — حتى 0.86A', '26 AWG — حتى 2.2A', '18 AWG — حتى 16A'], correct: 2, why: 'هذا المقاس لا يتحمل 3A — سيسخن العزل وقد يحترق.' }, do: s => s.awg = '18 AWG', obs: 'اختير سلك 18 AWG.', record: () => ['مقاس السلك', '18 AWG'] },
      { tool: 'wire', text: 'اختر نوع السلك — السلك متصل بمحرك يهتز', choose: { q: 'النوع:', options: ['مجدول مرن (Stranded)', 'مصمت (Solid core)'], correct: 0, why: 'السلك المصمت ينكسر مع الاهتزاز والحركة المتكررة.' }, do: s => s.type = 'مجدول', obs: 'اختير سلك مجدول مرن.' },
      { tool: 'stripper', text: 'اضبط طول التقشير', param: { key: 'strip', label: 'طول العزل المنزوع', unit: 'مم', min: 2, max: 25, step: 1, init: 2, range: [6, 10], bad: v => v < 6 ? 'قصير — الوصلة ستكون ضعيفة.' : 'طويل — سيبقى نحاس مكشوف خارج العزل.' }, do: s => s.stripped = 1, obs: (s, v) => `نُزع ${v} مم من عزل كل طرف دون قطع الشعيرات.`, record: (s, v) => ['طول التقشير', v + ' مم'] },
      { tool: 'shrink', target: 'wire', text: 'أدخل أنبوب الانكماش على أحد السلكين الآن', why: 'بعد اللحام لن تستطيع إدخاله!', do: s => s.tube = 1, obs: 'أُدخل أنبوب الانكماش بعيدًا عن مكان اللحام.' },
      { tool: 'pliers', target: 'ends', text: 'اجدل الطرفين المكشوفين معًا (وصلة متوازية أو مجدولة)', do: s => s.twisted = 1, obs: 'جُدل الطرفان بإحكام.' },
      { tool: 'flux', target: 'ends', text: 'أضف الفلكس على الوصلة', do: s => s.flux = 1 },
      { tool: 'iron', target: 'ends', text: 'سخّن الوصلة من الأسفل بالمكواة', do: s => s.heated = 1, obs: 'سخنت الوصلة.' },
      { tool: 'solder', target: 'ends', text: 'أضف القصدير من الأعلى حتى يتغلغل بين الشعيرات', do: s => s.soldered = 1, obs: 'تغلغل القصدير في الوصلة وأصبحت لامعة.' },
      { tool: 'hotair', text: 'اضبط حرارة الهواء لانكماش الأنبوب', param: { key: 'shrinkT', label: 'حرارة الهواء', unit: '°م', min: 100, max: 500, step: 10, init: 350, range: [120, 200], bad: v => v > 200 ? 'حرارة عالية تذيب عزل السلك والأنبوب.' : 'منخفضة جدًا.' }, record: (s, v) => ['حرارة انكماش الأنبوب', v + '°م'] },
      { tool: 'hotair', target: 'ends', text: 'اسحب الأنبوب فوق الوصلة ثم سخّنه حتى ينكمش', do: s => { s.slid = 1; s.shrunk = 1; }, obs: 'انكمش الأنبوب وعزل الوصلة تمامًا.' },
      { tool: 'meter', text: 'اضبط الملتيميتر لفحص الاستمرارية', choose: { q: 'الوضع:', options: ['🔊 استمرارية', 'V⎓ جهد', 'F سعة'], correct: 0 }, do: s => { s.mode = '🔊'; s.modeIdx = 0; s.lcd = 'OL'; } },
      { tool: 'meter', target: 'far', text: 'ضع المجسين على الطرفين البعيدين للسلك', beep: true, do: s => { s.tested = 1; s.lcd = '0.03Ω'; }, obs: '🔊 صفارة — القراءة 0.03Ω ⇒ الوصلة سليمة.', record: () => ['مقاومة الوصلة', '0.03Ω (صفارة)'] },
    ],
    quiz: [
      ['لماذا نُدخل أنبوب الانكماش قبل اللحام؟', ['لأنه لا يمكن إدخاله بعد توصيل الطرفين', 'لتبريد الوصلة', 'لا فرق'], 0, ''],
      ['ما ميزة السلك المجدول؟', ['مرن ويتحمل الحركة والاهتزاز', 'أرخص دائمًا', 'يدخل في لوحات التجارب بسهولة'], 0, ''],
      ['ماذا يعني رقم AWG أصغر؟', ['سلك أسمك يتحمل تيارًا أكبر', 'سلك أرفع', 'لا علاقة له بالسُّمك'], 0, ''],
    ],
    conclusion: s => `نُفّذت وصلة بسلك 18 AWG مجدول، بتقشير ${s.strip} مم، ولحام كامل، وعزل بأنبوب انكماش على ${s.shrinkT}°م. فحص الاستمرارية: 0.03Ω ⇒ وصلة سليمة.`,
  });

  /* 8 — Microscope inspection & bridge repair */
  E.push({
    id: 'scope', icon: '🔬', title: 'الفحص المجهري وإصلاح جسر لحام', cat: 'أجهزة التكبير', level: 'متقدم', time: '8 د',
    short: 'مقارنة المصباح المكبر بالمجهر، ضبط التكبير والبؤرة، اكتشاف جسر خفي، تأكيده بالقياس، إزالته وتوثيقه.',
    tools: ['lamp', 'stereo', 'meter', 'flux', 'wick', 'digital', 'ipa'],
    goal: 'استخدام أجهزة التكبير المناسبة لاكتشاف عيب مجهري وإصلاحه والتحقق منه.',
    theory: '<p>المصباح المكبر (~2x) للرؤية العامة، والمجهر الستيريو (7–45x) للتفاصيل الدقيقة. كلما زاد التكبير قلّ عمق الميدان، فيجب إعادة ضبط البؤرة. أكّد العيب البصري بالقياس (الاستمرارية) قبل الإصلاح وبعده.</p>',
    init: () => ({ ideal: Math.round(rnd(25, 75)), br: Math.floor(rnd(1, 6)) }),
    scene(s) {
      let h = D.mat() + D.meter(s);
      const zoomed = s.zoom || s.view === 'stereo';
      if (!zoomed) {
        h += D.pcb(70, 70, 360, 230);
        h += `<rect x="200" y="150" width="90" height="70" fill="#1b1b1b"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${204 + i * 11}" y="220" width="5" height="10" fill="#d0d4da"/><rect x="${204 + i * 11}" y="140" width="5" height="10" fill="#d0d4da"/>`).join('')}`;
        h += D.t(250, 270, s.view === 'lamp' ? 'تحت المصباح المكبر: لا يظهر عيب واضح' : 'لوحة تحكم — شكوى: الجهاز لا يعمل', 13, '#e9fff2');
        return { svg: h, hots: [['board', 70, 70, 360, 230]] };
      }
      const z = s.zoom || 7, blur = Math.abs((s.focus ?? 0) - s.ideal) / 5, k = 0.5 + z / 30;
      h += `<defs><clipPath id="lens"><circle cx="230" cy="180" r="165"/></clipPath><filter id="fb"><feGaussianBlur stdDeviation="${blur.toFixed(1)}"/></filter></defs>
        <g clip-path="url(#lens)"><rect x="60" y="10" width="340" height="340" fill="#0d5c36"/>
        <g filter="url(#fb)" transform="translate(230 180) scale(${k}) translate(-230 -180)">
        <rect x="60" y="40" width="340" height="90" fill="#1b1b1b"/>`;
      for (let i = 0; i < 7; i++) {
        const x = 95 + i * 42;
        h += `<rect x="${x - 12}" y="150" width="24" height="120" fill="#c98a3a"/><rect x="${x - 9}" y="130" width="18" height="90" fill="#d0d4da"/><ellipse cx="${x}" cy="215" rx="13" ry="9" fill="#e3e6ea"/>`;
      }
      if (!s.fixed) h += `<rect x="${95 + s.br * 42 - 34}" y="200" width="26" height="22" rx="8" fill="#e3e6ea"/>`;
      h += `</g></g><circle cx="230" cy="180" r="165" fill="none" stroke="#111" stroke-width="12"/>`;
      if (s.found && !s.fixed) h += `<circle cx="${230 + (95 + s.br * 42 - 21 - 230) * k}" cy="${180 + (211 - 180) * k}" r="${22 * k}" fill="none" stroke="#ef4444" stroke-width="3"/>`;
      if (s.meterOn && s.probeOn) h += D.probes([[230 + (95 + (s.br - 1) * 42 - 230) * k, 180 + (150 - 180) * k], [230 + (95 + s.br * 42 - 230) * k, 180 + (150 - 180) * k]]);
      h += `<text x="390" y="30" font-size="12" fill="#9ef" direction="ltr" text-anchor="end">${z}x | ${blur < 1 ? 'FOCUS ✓' : 'BLUR'}</text>`;
      const hots = [['view', 60, 15, 30, 30]];
      for (let i = 1; i < 7; i++) hots.push([i === s.br ? 'bridge' : 'gap' + i, 230 + (95 + i * 42 - 36 - 230) * k, 180 + (195 - 180) * k, 30 * k, 32 * k]);
      return { svg: h, hots: hots.concat([['photo', 60, 300, 80, 40]]) };
    },
    steps: [
      { tool: 'lamp', target: 'board', text: 'افحص اللوحة أولًا بالمصباح المكبر', do: s => s.view = 'lamp', obs: 'المصباح المكبر (~2x): اللوحة تبدو سليمة، والأطراف الدقيقة غير واضحة.', record: () => ['المصباح المكبر', 'لا عيب ظاهر'] },
      { tool: 'stereo', text: 'انتقل إلى المجهر الستيريو واضبط التكبير لرؤية الفواصل بين الأطراف', param: { key: 'zoom', label: 'التكبير', unit: 'x', min: 7, max: 45, step: 1, init: 7, live: true, range: [20, 45], bad: () => 'التكبير غير كافٍ لرؤية الفواصل الدقيقة بين الأطراف — زِده.' }, do: s => s.view = 'stereo', obs: (s, v) => `التكبير ${v}x.`, record: (s, v) => ['تكبير المجهر', v + 'x'] },
      { tool: 'stereo', text: 'اضبط البؤرة حتى تصبح الصورة حادة (راقب المشهد أثناء التحريك)', param: { key: 'focus', label: 'البؤرة (Focus)', unit: '', min: 0, max: 100, step: 1, init: 0, live: true, ok: (s, v) => Math.abs(v - s.ideal) <= 5, bad: () => 'الصورة ما زالت ضبابية — حرّك المنزلق ببطء وراقب الحواف.' }, obs: 'الصورة واضحة الآن.' },
      { tool: 'stereo', target: 'bridge', text: 'ابحث عن العيب بين الأطراف وانقر عليه', wrongTarget: 'هذا الفاصل سليم — تابع البحث.', do: s => s.found = 1, obs: s => `⚠ جسر قصدير بين الطرفين ${s.br} و${s.br + 1}.`, record: s => ['العيب المكتشف', `جسر بين الطرفين ${s.br} و${s.br + 1}`] },
      { tool: 'meter', text: 'أكّد العيب بالقياس — اضبط الملتيميتر', choose: { q: 'الوضع المناسب لكشف القصر:', options: ['🔊 استمرارية', 'F سعة', 'V⎓ جهد'], correct: 0 }, do: s => { s.mode = '🔊'; s.modeIdx = 0; s.lcd = 'OL'; s.meterOn = 1; } },
      { tool: 'meter', target: 'bridge', text: 'ضع المجسين على الطرفين المتجاورين', beep: true, do: s => { s.probeOn = 1; s.lcd = '0.1Ω'; }, obs: '🔊 صفارة ⇒ قصر مؤكد بين الطرفين.', record: () => ['الاستمرارية قبل الإصلاح', 'قصر 0.1Ω'] },
      { tool: 'flux', target: 'bridge', text: 'أضف الفلكس على الجسر', do: s => s.probeOn = 0 },
      { tool: 'wick', target: 'bridge', text: 'ضع شريط السحب على الجسر واضغط بالمكواة', do: s => s.fixed = 1, obs: 'امتص الشريط الجسر.' },
      { tool: 'meter', target: 'view', text: 'أعِد فحص الاستمرارية بين الطرفين (انقر على أيقونة القياس أعلى المنظر)', do: s => s.lcd = 'OL', obs: 'لا صفارة — OL ⇒ زال القصر.', record: () => ['الاستمرارية بعد الإصلاح', 'OL (لا قصر)'] },
      { tool: 'digital', target: 'photo', text: 'وثّق الإصلاح بصورة من المجهر الرقمي (انقر على منطقة التصوير أسفل اليسار)', obs: '📸 حُفظت صورة توثيقية للأطراف بعد الإصلاح.' },
      { tool: 'ipa', target: 'view', text: 'نظّف بقايا الفلكس (انقر على أيقونة المنظر)', obs: 'نُظّفت المنطقة.' },
    ],
    quiz: [
      ['لماذا لم يكشف المصباح المكبر الجسر؟', ['تكبيره ~2x فقط ولا يكفي للتفاصيل الدقيقة', 'لأنه بلا إضاءة', 'لأنه يحتاج كهرباء'], 0, ''],
      ['لماذا نعيد ضبط البؤرة بعد تغيير التكبير؟', ['لأن عمق الميدان يقل كلما زاد التكبير', 'لأن الإضاءة تتغير', 'لا داعي لذلك'], 0, ''],
      ['كيف تتأكد أن الجسر أُزيل فعلًا؟', ['فحص الاستمرارية بين الطرفين مع الفحص المجهري', 'بالنظر بالعين المجردة', 'بتشغيل الجهاز مباشرة'], 0, ''],
    ],
    conclusion: s => `لم يُظهر المصباح المكبر أي عيب، بينما كشف المجهر الستيريو بتكبير ${s.zoom}x جسرًا بين الطرفين ${s.br} و${s.br + 1}، وأكدته صفارة الاستمرارية. بعد إزالته بشريط السحب أصبحت القراءة OL ووُثّق الإصلاح بالمجهر الرقمي.`,
  });
  // hide the helper hotspots that are only used as small icons
  const sc8 = E[E.length - 1].scene;
  E[E.length - 1].scene = s => {
    const r = sc8(s);
    if (s.zoom || s.view === 'stereo') r.svg += `<rect x="60" y="15" width="30" height="30" rx="6" fill="#1f2937" stroke="#64748b"/>${D.t(75, 36, '🎯', 16)}<rect x="60" y="300" width="80" height="40" rx="8" fill="#1f2937" stroke="#64748b"/>${D.t(100, 326, '📸 تصوير', 12)}`;
    return r;
  };

  /* 9 — Powering a circuit with the PSU */
  E.push({
    id: 'psu', icon: '🔌', title: 'تشغيل دائرة بمزود الطاقة وقياس الجهد', cat: 'محطة اللحام', level: 'مبتدئ', time: '6 د',
    short: 'ضبط الجهد وحد التيار، توصيل الأسلاك بالقطبية الصحيحة، التشغيل، وقياس جهد التغذية.',
    tools: ['psu', 'wire', 'meter'],
    goal: 'تشغيل لوحة إلكترونية بأمان من مزود الطاقة المدمج في محطة اللحام وقياس جهد التغذية عليها.',
    theory: '<p>اضبط الجهد على قيمة تصميم الدائرة (9V هنا)، واجعل حد التيار منخفضًا (0.1–0.5A) لحماية الدائرة من الاحتراق إن كان فيها قصر. الأحمر للموجب والأسود للسالب. وضع CV = جهد ثابت؛ إذا ظهر CC وانخفض الجهد فهناك استهلاك زائد أو قصر.</p>',
    init: () => ({}),
    scene(s) {
      let h = D.mat() + D.meter(s, 470, 150);
      h += `<rect x="20" y="40" width="170" height="160" rx="10" fill="#2b2f36" stroke="#0b0d10" stroke-width="3"/>
        <rect x="32" y="52" width="70" height="36" rx="4" fill="#050607"/><text x="67" y="77" font-size="18" font-family="monospace" fill="#4ade80" text-anchor="middle">${s.v != null ? (+s.v).toFixed(1) : '--.-'}</text>
        <rect x="108" y="52" width="70" height="36" rx="4" fill="#050607"/><text x="143" y="77" font-size="18" font-family="monospace" fill="#38bdf8" text-anchor="middle">${s.out ? '0.02' : s.a != null ? (+s.a).toFixed(2) : '-.--'}</text>
        ${D.t(67, 102, 'VOLT', 10, '#9ca3af')}${D.t(143, 102, 'AMP', 10, '#9ca3af')}
        <rect x="40" y="120" width="90" height="30" rx="6" fill="${s.out ? '#14532d' : '#3a1a1a'}" stroke="${s.out ? '#22c55e' : '#7f2d2d'}"/>${D.t(85, 140, s.out ? 'OUTPUT ON' : 'OUTPUT OFF', 11)}
        <circle cx="70" cy="178" r="10" fill="#d61f1f"/><circle cx="110" cy="178" r="10" fill="#111" stroke="#666"/>${D.t(150, 183, s.out ? 'CV' : '', 12, '#4ade80')}`;
      h += D.pcb(230, 60, 220, 180) + `<rect x="245" y="160" width="34" height="50" fill="#1b5fa8"/>${D.t(262, 152, 'J1', 11, '#fff')}<circle cx="262" cy="174" r="6" fill="#c98a3a"/><circle cx="262" cy="196" r="6" fill="#c98a3a"/>${D.t(288, 178, '+', 13, '#fff')}${D.t(288, 200, '−', 13, '#fff')}
        <rect x="320" y="110" width="60" height="40" fill="#1b1b1b"/>${D.t(350, 135, 'NE555', 10, '#bbb')}
        <circle cx="410" cy="100" r="12" fill="#ff2a2a" opacity="${s.out ? 1 : .4}" ${s.out ? 'class="led-on"' : ''}/>
        <circle cx="330" cy="205" r="8" fill="#c8ccd2"/>${D.t(330, 228, 'VCC', 10, '#e9fff2')}<circle cx="390" cy="205" r="8" fill="#c8ccd2"/>${D.t(390, 228, 'GND', 10, '#e9fff2')}`;
      if (s.wired) h += `<path d="M70 178 C 70 260, 200 250, 262 174" stroke="#d61f1f" stroke-width="5" fill="none"/><path d="M110 178 C 110 280, 210 270, 262 196" stroke="#111" stroke-width="5" fill="none"/>`;
      if (s.probe) h += D.probes([[330, 205], [390, 205]], 470, 150);
      return { svg: h, hots: [['out', 40, 120, 90, 30], ['plus', 240, 160, 60, 50], ['vcc', 316, 192, 28, 28], ['gnd', 376, 192, 28, 28]] };
    },
    steps: [
      { tool: 'psu', text: 'اضبط جهد المزود لهذه الدائرة (مصممة على 9V)', param: { key: 'v', label: 'الجهد', unit: 'V', min: 0, max: 30, step: 0.1, init: 12, range: [8.5, 9.5], bad: v => v > 9.5 ? 'أعلى من جهد التصميم — قد تتلف المكونات.' : 'منخفض — قد لا تعمل الدائرة بشكل صحيح.' }, obs: (s, v) => `الجهد ${v}V.`, record: (s, v) => ['جهد المزود', v + ' V'] },
      { tool: 'psu', text: 'اضبط حد التيار (الحماية)', param: { key: 'a', label: 'حد التيار', unit: 'A', min: 0.05, max: 5, step: 0.05, init: 3, range: [0.1, 0.5], bad: v => v > 0.5 ? 'حد مرتفع لا يحمي الدائرة عند وجود قصر.' : 'منخفض جدًا — قد لا تبدأ الدائرة.' }, obs: (s, v) => `حد التيار ${v}A.`, record: (s, v) => ['حد التيار', v + ' A'] },
      { tool: 'wire', text: 'اختر لون سلك الطرف الموجب', choose: { q: 'أي سلك للطرف الموجب +؟', options: ['الأحمر', 'الأسود'], correct: 0 } },
      { tool: 'wire', target: 'plus', text: 'وصّل الأحمر من + المزود إلى J1+ والأسود إلى J1−', do: s => s.wired = 1, obs: 'وُصلت الأسلاك بالقطبية الصحيحة.' },
      { tool: 'psu', target: 'out', text: 'فعّل خرج المزود (OUTPUT ON)', do: s => s.out = 1, obs: 'الليد يومض، والمزود في وضع CV ويسحب 0.02A.', record: () => ['التيار المسحوب', '0.02 A (CV)'] },
      { tool: 'meter', text: 'اضبط الملتيميتر لقياس جهد التغذية', choose: { q: 'الوضع:', options: ['Ω أوم', 'V⎓ جهد مستمر', 'V~ جهد متردد', 'A تيار'], correct: 1 }, do: s => { s.mode = 'V⎓'; s.modeIdx = 4; s.lcd = '0.00V'; } },
      { tool: 'meter', target: 'vcc', text: 'ضع الأسود على GND والأحمر على نقطة VCC', wrongTarget: 'انقر على نقطة VCC.', do: s => { s.probe = 1; s.lcd = (s.v - 0.66).toFixed(2) + 'V'; }, obs: s => `الجهد على VCC = ${(s.v - 0.66).toFixed(2)}V (أقل بـ 0.66V بسبب دايود الحماية).`, record: s => ['جهد VCC على اللوحة', (s.v - 0.66).toFixed(2) + ' V'] },
      { text: 'سؤال تشخيصي', choose: { q: 'لو ظهر CC على المزود وانخفض الجهد إلى قرب الصفر، ماذا يعني ذلك؟', options: ['يوجد قصر أو استهلاك زائد — افصل وافحص', 'الدائرة تعمل بشكل ممتاز', 'يجب رفع حد التيار إلى 5A'], correct: 0 } },
      { tool: 'psu', target: 'out', text: 'افصل خرج المزود قبل أي قياس مقاومة أو لحام', do: s => { s.out = 0; s.probe = 0; }, obs: 'فُصلت الطاقة.' },
    ],
    quiz: [
      ['لماذا نضبط حد التيار قبل التشغيل؟', ['لحماية الدائرة من الاحتراق عند وجود قصر', 'لزيادة سطوع الليد', 'لا ضرورة لذلك'], 0, ''],
      ['أين تضع المجس الأسود عند قياس الجهد؟', ['على الأرضي GND', 'على VCC', 'لا يهم'], 0, ''],
      ['وضع CV في المزود يعني:', ['جهد ثابت والتيار حسب الحمل', 'تيار ثابت', 'المزود مطفأ'], 0, ''],
    ],
    conclusion: s => `شُغّلت اللوحة على ${s.v}V بحد تيار ${s.a}A، وعملت في وضع CV وسحبت 0.02A، وكان جهد VCC ${(s.v - 0.66).toFixed(2)}V، وهو طبيعي بعد دايود الحماية.`,
  });

  /* 10 — Device teardown */
  E.push({
    id: 'teardown', icon: '🪛', title: 'فك جهاز واستخراج اللوحة', cat: 'أدوات الفك', level: 'مبتدئ', time: '6 د',
    short: 'اختيار رأس المفك الصحيح، فتح المشابك، فصل البطارية أولًا، وفصل الكابل المرن واستخراج اللوحة.',
    tools: ['esd', 'screwdriver', 'spudger', 'tweezers'],
    goal: 'فتح جهاز إلكتروني واستخراج لوحته بالترتيب الآمن دون إتلاف البراغي أو الموصلات.',
    theory: '<p>طابق رأس المفك مع شكل البرغي تمامًا. استخدم أدوات بلاستيكية (Spudger) للمشابك والموصلات. افصل البطارية قبل أي عمل آخر. موصلات الكابلات المرنة (FPC) لها قفل يُرفع أولًا قبل سحب الكابل.</p>',
    init: () => ({}),
    scene(s) {
      let h = D.mat() + D.ground() + D.esdOn(s);
      if (!s.open) {
        h += `<rect x="150" y="40" width="300" height="260" rx="18" fill="#334155" stroke="#1e293b" stroke-width="4"/>${D.t(300, 175, 'الغطاء الخلفي', 16, '#cbd5e1')}`;
        if (!s.screws) [[175, 65], [425, 65], [175, 275], [425, 275]].forEach(([x, y]) => h += `<circle cx="${x}" cy="${y}" r="9" fill="#b8bcc2" stroke="#555"/>${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${x}" y1="${y}" x2="${x + 5 * Math.cos(i * 1.047)}" y2="${y + 5 * Math.sin(i * 1.047)}" stroke="#333" stroke-width="1.5"/>`).join('')}`);
        return { svg: h, hots: [['ground', 26, 306, 120, 30], ['screws', 160, 50, 30, 30], ['screws', 410, 50, 30, 30], ['screws', 160, 260, 30, 30], ['screws', 410, 260, 30, 30], ['edge', 150, 130, 30, 90]] };
      }
      h += `<rect x="150" y="40" width="300" height="260" rx="18" fill="#1f2937" stroke="#1e293b" stroke-width="4"/>
        <rect x="165" y="55" width="110" height="230" rx="8" fill="#1e3a5f" stroke="#2563eb"/>${D.t(220, 175, 'البطارية', 13, '#93c5fd')}
        <rect x="${s.board ? 470 : 285}" y="60" width="150" height="225" rx="6" fill="#0d5c36"/>`;
      const bx = s.board ? 470 : 285;
      h += `<rect x="${bx + 40}" y="120" width="50" height="50" fill="#1b1b1b"/>`;
      if (!s.board) [[bx + 12, 72], [bx + 138, 72], [bx + 75, 272]].forEach(([x, y]) => { if (!s.bscrews) h += `<circle cx="${x}" cy="${y}" r="8" fill="#b8bcc2" stroke="#555"/><path d="M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}" stroke="#333" stroke-width="2"/>`; });
      h += `<rect x="${s.batt ? 268 : 255}" y="80" width="34" height="18" rx="3" fill="#d4a017"/>${D.t(285, 113, s.batt ? 'مفصولة ✓' : 'موصل البطارية', 10, '#fde68a')}`;
      if (!s.board) h += `<rect x="${bx + 30}" y="220" width="70" height="14" fill="#e5b13a"/><rect x="${bx + 30}" y="${s.latch ? 212 : 216}" width="70" height="6" fill="#111"/>${D.t(bx + 65, 250, s.fpc ? 'الكابل مفصول ✓' : 'موصل FPC', 10, '#fde68a')}`;
      return { svg: h, hots: [['ground', 26, 306, 120, 30], ['batt', 250, 75, 60, 30], ['bscrews', bx, 60, 30, 28], ['bscrews', bx + 124, 60, 30, 28], ['bscrews', bx + 60, 258, 30, 28], ['fpc', bx + 25, 205, 80, 34], ['boardArea', bx + 30, 110, 90, 70]] };
    },
    steps: [
      { tool: 'esd', target: 'ground', text: 'ارتدِ سوار ESD قبل فتح الجهاز', do: s => s.esd = 1, obs: 'سوار ESD متصل.' },
      { tool: 'screwdriver', text: 'البراغي برأس نجمة سداسية — اختر رأس المفك', choose: { q: 'الرأس المناسب:', options: ['فيليبس PH00 (+)', 'توركس T5 (نجمة سداسية)', 'بنتالوب P2 (خماسي)'], correct: 1, why: 'رأس غير مطابق يتلف تجويف البرغي.' }, obs: 'اختير رأس توركس T5.' },
      { tool: 'screwdriver', target: 'screws', text: 'فك براغي الغطاء الخلفي الأربعة', do: s => s.screws = 1, obs: 'فُكّت 4 براغٍ ووُضعت على الحصيرة المغناطيسية بالترتيب.' },
      { tool: 'spudger', target: 'edge', text: 'افتح المشابك البلاستيكية من الحافة بأداة Spudger', wrong: { screwdriver: 'المفك المعدني يخدش الغطاء ويكسر المشابك — استخدم أداة بلاستيكية.' }, do: s => s.open = 1, obs: 'فُتحت المشابك ورُفع الغطاء.' },
      { tool: 'spudger', target: 'batt', text: 'افصل موصل البطارية أولًا', why: 'أي تلامس معدني والبطارية موصولة قد يسبب قصرًا ويتلف اللوحة.', wrongTarget: 'افصل البطارية قبل أي شيء آخر!', do: s => s.batt = 1, obs: '🔋 فُصلت البطارية بأمان.' },
      { tool: 'screwdriver', text: 'براغي اللوحة برأس صليب (+) صغير — اختر الرأس', choose: { q: 'الرأس:', options: ['توركس T5', 'فيليبس PH00', 'مسطح 2 مم'], correct: 1 } },
      { tool: 'screwdriver', target: 'bscrews', text: 'فك براغي اللوحة الثلاثة', do: s => s.bscrews = 1, obs: 'فُكّت براغي اللوحة (أطوالها مختلفة — رُتّبت حسب أماكنها).' },
      { tool: 'spudger', target: 'fpc', text: 'ارفع قفل موصل الكابل المرن (FPC) ثم اسحب الكابل', do: s => { s.latch = 1; s.fpc = 1; }, obs: 'رُفع القفل وسُحب الكابل دون شد.' },
      { tool: 'tweezers', target: 'boardArea', text: 'ارفع اللوحة من حافتها بلطف (أو بيدك مع سوار ESD)', wrong: { spudger: 'مقبول، لكن في هذه الخطوة ارفع اللوحة بالملقاط من الحافة.' }, do: s => s.board = 1, obs: '✅ استُخرجت اللوحة سليمة.' },
    ],
    quiz: [
      ['لماذا تُفصل البطارية قبل أي عمل داخل الجهاز؟', ['لمنع القصر وإتلاف اللوحة', 'لتخفيف الوزن', 'ليس ضروريًا'], 0, ''],
      ['ماذا يحدث عند استخدام رأس مفك غير مطابق؟', ['يتلف تجويف البرغي فيصعب فكه', 'يُفك أسرع', 'لا شيء'], 0, ''],
      ['كيف يُفصل كابل FPC الصحيح؟', ['برفع قفل الموصل أولًا ثم سحب الكابل', 'بسحب الكابل بقوة', 'بقصه'], 0, ''],
    ],
    conclusion: () => 'فُتح الجهاز برأس توركس T5 وأداة Spudger، وفُصلت البطارية أولًا، ثم فُكّت براغي اللوحة برأس PH00، ورُفع قفل موصل FPC، واستُخرجت اللوحة سليمة.',
  });

  Lab.EXPERIMENTS = E;
})();
