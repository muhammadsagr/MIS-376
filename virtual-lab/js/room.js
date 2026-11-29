/* Room layout: entrance, movement space, workbench & work chair ergonomics */
Lab.Room = (() => {
  const { $, el } = Lab;
  let view = 'front';
  const P = { h: 175, mode: 'sit', door: 90, walk: 110, depth: 350 };

  const INFO = {
    door: ['🚪 مدخل الغرفة', 'يُفضّل عرض صافٍ 80–90 سم على الأقل لإدخال الطاولة والدواليب والأجهزة. ثبّت بجانبه طفاية حريق CO₂ ومفتاح فصل الكهرباء الرئيسي، واجعل الباب يفتح دون أن يصطدم بالكرسي.'],
    walk: ['↔️ مساحة الحركة', 'ممر خالٍ من الأسلاك والصناديق بعرض 90 سم كحد أدنى و120 سم للراحة، حتى تتحرك وأنت تحمل جهازًا أو مكواة ساخنة دون أن تتعثر.'],
    chair: ['🪑 كرسي العمل', 'اختر كرسيًا قابلًا لضبط الارتفاع بخمس عجلات، ومسند ظهر قطني، وبلا مساند ذراعين (أو بمساند تنخفض تحت الطاولة). يُفضّل أن يكون مضادًا للكهرباء الساكنة ESD ومعه سلسلة تأريض.'],
    chairZone: ['📐 مساحة سحب الكرسي', 'اترك 100 سم تقريبًا خلف حافة الطاولة لتسحب الكرسي وتقوم بسهولة.'],
    bench: ['🧰 طاولة العمل', 'عمقها 60–80 سم، وعرضها 120–180 سم، وسطحها مغطى بحصيرة ESD مؤرّضة. ضع رفًا علويًا للأجهزة (المحطة، مزود الطاقة، الأوسيلوسكوب) حتى يبقى السطح فارغًا للعمل.'],
    shelf: ['🗄️ رف الأجهزة', 'رف علوي على ارتفاع 30–40 سم فوق سطح الطاولة يحمل الأجهزة ذات الشاشات في مستوى النظر.'],
    cabinet: ['🗃️ دواليب القطع', 'دولاب أدراج قريب من يدك (على بعد خطوة واحدة). القطع الأكثر استخدامًا في الأدراج بين مستوى الكتف والخصر.'],
    light: ['💡 الإضاءة', 'إضاءة سقف بيضاء محايدة (4000–5000K) مع إضاءة موضعية فوق الطاولة تصل إلى 1000 لوكس تقريبًا، ومصباح مكبر بذراع.'],
    outlet: ['🔌 المقابس', 'مقابس فوق سطح الطاولة على ارتفاع 100–110 سم، أو مشترك كهرباء بمفتاح وحماية من التيار الزائد مثبّت تحت الرف. لا تمرّر الأسلاك في ممر الحركة.'],
    ext: ['🧯 طفاية الحريق', 'طفاية CO₂ مناسبة للأجهزة الكهربائية، معلّقة بجوار المدخل على ارتفاع لا يزيد عن 150 سم.'],
    fume: ['🌀 شفاط الدخان', 'يوضع بجانب منطقة اللحام وفوهته على بعد 15–25 سم من نقطة اللحام.'],
    mat: ['🟦 حصيرة مضادة للتعب', 'في وضعية الوقوف، حصيرة ESD مضادة للتعب تخفف الضغط على الظهر والقدمين.'],
  };

  function calc() {
    const H = P.h;
    const lower = Math.round(H * 0.25);          // popliteal height ≈ ideal seat height
    const elbowAbove = Math.round(H * 0.135);    // seated elbow height above the seat
    let seat, bench, foot = 0;
    if (P.mode === 'sit') { seat = lower; bench = seat + elbowAbove + 5; }
    else if (P.mode === 'high') { bench = 90; seat = bench - elbowAbove - 5; foot = Math.max(0, seat - lower); }
    else { seat = 0; bench = Math.round(H * 0.63) + 5; }
    const chairZone = 100, benchDepth = 75;
    const need = benchDepth + (P.mode === 'stand' ? 70 : chairZone) + P.walk;
    return { seat, bench, foot, elbow: P.mode === 'stand' ? Math.round(H * 0.63) : seat + elbowAbove, need, benchDepth, chairZone, shelf: bench + 35 };
  }

  /* ---------- front elevation ---------- */
  function front(c) {
    const k = 1.6, F = 570, Y = cm => F - cm * k;
    const doorX = 30, doorR = doorX + P.door * k;
    const walkR = doorR + Math.max(P.walk, 60) * k;
    const bX = walkR + 8, bW = 150 * k, bR = bX + bW;
    const cabX = Math.min(bR + 14, 860 - 96);
    const by = Y(c.bench);
    let s = `<defs><linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8d0" stop-opacity=".35"/><stop offset="1" stop-color="#fff8d0" stop-opacity="0"/></linearGradient>
      <pattern id="tiles" width="40" height="12" patternUnits="userSpaceOnUse"><rect width="40" height="12" fill="#2a2f36"/><path d="M0 0H40M0 0V12" stroke="#363c45"/></pattern></defs>
      <rect x="0" y="0" width="900" height="${F}" fill="#1c2530"/>
      <rect x="0" y="${F}" width="900" height="30" fill="url(#tiles)"/>
      <line x1="0" y1="${F}" x2="900" y2="${F}" stroke="#56606c" stroke-width="2"/>`;
    // ceiling light
    const lx = bX + bW / 2;
    s += `<g class="el" data-i="light"><polygon points="${lx - 60},${Y(268)} ${lx + 60},${Y(268)} ${bR + 30},${by} ${bX - 30},${by}" fill="url(#cone)"/>
      <rect x="${lx - 60}" y="${Y(270)}" width="120" height="8" rx="2" fill="#f8f3d8"/></g>`;
    // door
    s += `<g class="el" data-i="door"><rect x="${doorX - 6}" y="${Y(216)}" width="${P.door * k + 12}" height="${216 * k}" fill="#4b3a2a"/>
      <rect x="${doorX}" y="${Y(210)}" width="${P.door * k}" height="${210 * k}" fill="#7a5a3a" stroke="#3a2a1a"/>
      <rect x="${doorX + 10}" y="${Y(195)}" width="${P.door * k - 20}" height="${80 * k}" fill="none" stroke="#5e4329"/>
      <rect x="${doorX + 10}" y="${Y(100)}" width="${P.door * k - 20}" height="${85 * k}" fill="none" stroke="#5e4329"/>
      <circle cx="${doorR - 14}" cy="${Y(100)}" r="5" fill="#d4af37"/>
      <text x="${(doorX + doorR) / 2}" y="${Y(150)}" text-anchor="middle" fill="#f3e6d6" font-size="15">المدخل</text></g>`;
    s += dimH(doorX, doorR, Y(222), `${P.door} سم`, P.door >= 80 ? '#22d3ee' : '#ef4444');
    s += dimV(doorX - 14, Y(210), F, '210', '#8fa3b8');
    // fire extinguisher + main switch
    s += `<g class="el" data-i="ext"><rect x="${doorR + 12}" y="${Y(60)}" width="22" height="${55 * k}" rx="8" fill="#d61f1f"/><rect x="${doorR + 17}" y="${Y(68)}" width="12" height="12" fill="#222"/>
      <rect x="${doorR + 12}" y="${Y(140)}" width="22" height="30" rx="3" fill="#f4d71b"/><text x="${doorR + 23}" y="${Y(140) + 20}" text-anchor="middle" font-size="12">⚡</text></g>`;
    // walkway (floor band)
    s += `<g class="el" data-i="walk"><rect x="${doorR}" y="${F + 2}" width="${walkR - doorR}" height="26" fill="${P.walk >= 90 ? '#22c55e33' : '#ef444433'}" stroke="${P.walk >= 90 ? '#22c55e' : '#ef4444'}" stroke-dasharray="6 4"/>
      <text x="${(doorR + walkR) / 2}" y="${F + 20}" text-anchor="middle" fill="#d1fae5" font-size="13">ممر الحركة ${P.walk} سم</text></g>`;
    // outlet on wall
    s += `<g class="el" data-i="outlet"><rect x="${bR - 60}" y="${Y(108)}" width="44" height="22" rx="3" fill="#e5e7eb"/><circle cx="${bR - 46}" cy="${Y(108) + 11}" r="4" fill="#555"/><circle cx="${bR - 30}" cy="${Y(108) + 11}" r="4" fill="#555"/></g>`;
    // bench + shelf
    s += `<g class="el" data-i="shelf"><rect x="${bX + 10}" y="${Y(c.shelf)}" width="${bW - 20}" height="6" fill="#8b6b4a"/>
      <rect x="${bX + 14}" y="${Y(c.shelf) - 34}" width="70" height="34" rx="3" fill="#2b2f36"/><rect x="${bX + 20}" y="${Y(c.shelf) - 28}" width="26" height="12" fill="#ff3b30" opacity=".8"/>
      <rect x="${bX + 92}" y="${Y(c.shelf) - 30}" width="60" height="30" rx="3" fill="#1f2937"/><rect x="${bX + 98}" y="${Y(c.shelf) - 25}" width="22" height="10" fill="#4ade80" opacity=".8"/>
      <rect x="${bX + 160}" y="${Y(c.shelf) - 38}" width="62" height="38" rx="3" fill="#0f172a"/><path d="M${bX + 165} ${Y(c.shelf) - 18} q8 -14 16 0 t16 0 t16 0" stroke="#facc15" fill="none"/>
      <rect x="${bX + 10}" y="${Y(c.shelf)}" width="6" height="${(c.shelf - c.bench) * k}" fill="#6b5236"/><rect x="${bR - 16}" y="${Y(c.shelf)}" width="6" height="${(c.shelf - c.bench) * k}" fill="#6b5236"/></g>`;
    s += `<g class="el" data-i="bench"><rect x="${bX}" y="${by}" width="${bW}" height="${4 * k}" fill="#a07a52"/><rect x="${bX}" y="${by - 3}" width="${bW}" height="3" fill="#3b82f6"/>
      <rect x="${bX + 6}" y="${by + 4 * k}" width="8" height="${F - by - 4 * k}" fill="#555"/><rect x="${bR - 14}" y="${by + 4 * k}" width="8" height="${F - by - 4 * k}" fill="#555"/>
      <rect x="${bX + 6}" y="${F - 30}" width="${bW - 12}" height="5" fill="#444"/>
      <text x="${bX + 22}" y="${by + 22}" text-anchor="end" fill="#cbd5e1" font-size="12">طاولة العمل</text></g>`;
    // magnifier lamp + fume extractor
    s += `<g class="el" data-i="light"><path d="M${bX + 20} ${by - 3} L${bX + 30} ${by - 70} L${bX + 80} ${by - 60}" stroke="#ccc" stroke-width="4" fill="none"/><ellipse cx="${bX + 92}" cy="${by - 56}" rx="20" ry="8" fill="#e5e7eb"/><ellipse cx="${bX + 92}" cy="${by - 52}" rx="15" ry="4" fill="#bae6fd" opacity=".7"/></g>`;
    s += `<g class="el" data-i="fume"><rect x="${bR - 50}" y="${by - 40}" width="38" height="37" rx="4" fill="#374151"/><circle cx="${bR - 31}" cy="${by - 22}" r="12" fill="#111" stroke="#666"/></g>`;
    s += dimV(bX - 10, by, F, `${c.bench}`, '#a78bfa');
    // chair / mat
    const cx = bX + bW / 2;
    if (P.mode === 'stand') {
      s += `<g class="el" data-i="mat"><rect x="${cx - 70}" y="${F - 4}" width="140" height="6" rx="3" fill="#1e3a8a"/></g>`;
    } else {
      const sy = Y(c.seat);
      s += `<g class="el" data-i="chair" opacity=".96">
        <rect x="${cx - 6}" y="${sy + 8}" width="12" height="${F - sy - 30}" fill="#6b7280"/>
        <path d="M${cx - 50} ${F - 14} L${cx} ${F - 24} L${cx + 50} ${F - 14}" stroke="#374151" stroke-width="6" fill="none"/>
        ${[-50, -25, 25, 50].map(o => `<circle cx="${cx + o}" cy="${F - 7}" r="7" fill="#111"/>`).join('')}
        <rect x="${cx - 40}" y="${sy}" width="80" height="11" rx="5" fill="#1f2937"/>
        <rect x="${cx - 34}" y="${sy - 75}" width="68" height="62" rx="12" fill="#1f2937" stroke="#334155"/>
        <rect x="${cx - 4}" y="${sy - 13}" width="8" height="13" fill="#475569"/>
        ${c.foot > 0 ? `<ellipse cx="${cx}" cy="${Y(c.foot)}" rx="40" ry="5" fill="none" stroke="#9ca3af" stroke-width="4"/>` : ''}
      </g>`;
      s += dimV(cx + 56, sy, F, `${c.seat}`, '#f59e0b');
      if (c.foot > 0) s += `<text x="${cx - 48}" y="${Y(c.foot) + 4}" text-anchor="end" fill="#9ca3af" font-size="11">مسند قدمين ${c.foot} سم</text>`;
    }
    // elbow line
    s += `<line x1="${bX - 20}" y1="${Y(c.elbow)}" x2="${bR + 10}" y2="${Y(c.elbow)}" stroke="#22c55e" stroke-dasharray="4 4"/><text x="${bR + 12}" y="${Y(c.elbow) + 4}" fill="#86efac" font-size="11">المرفق ${c.elbow}</text>`;
    // cabinet
    s += `<g class="el" data-i="cabinet"><rect x="${cabX}" y="${Y(150)}" width="96" height="${150 * k}" fill="#475569" stroke="#1e293b" stroke-width="3"/>
      ${Array.from({ length: 30 }, (_, i) => `<rect x="${cabX + 6 + (i % 3) * 30}" y="${Y(150) + 6 + Math.floor(i / 3) * 23.4}" width="26" height="19" fill="#cbd5e1"/>`).join('')}</g>`;
    return s;
  }
  function dimH(x1, x2, y, t, col) {
    return `<g stroke="${col}" fill="${col}"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line x1="${x1}" y1="${y - 5}" x2="${x1}" y2="${y + 5}"/><line x1="${x2}" y1="${y - 5}" x2="${x2}" y2="${y + 5}"/>
      <text x="${(x1 + x2) / 2}" y="${y - 6}" text-anchor="middle" font-size="12" stroke="none">${t}</text></g>`;
  }
  function dimV(x, y1, y2, t, col) {
    return `<g stroke="${col}" fill="${col}"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><line x1="${x - 5}" y1="${y1}" x2="${x + 5}" y2="${y1}"/>
      <text x="${x - 4}" y="${(y1 + y2) / 2}" text-anchor="end" font-size="12" stroke="none">${t}</text></g>`;
  }

  /* ---------- floor plan ---------- */
  function plan(c) {
    const W = 520, D = P.depth, k = Math.min(840 / W, 540 / D), ox = (900 - W * k) / 2, oy = 20;
    const X = v => ox + v * k, Yp = v => oy + v * k;
    const doorX = 30, bX = 200, bW = 180, chairY = c.benchDepth, chairD = P.mode === 'stand' ? 70 : c.chairZone;
    const walkY = chairY + chairD, walkEnd = walkY + P.walk;
    const swingTop = D - P.door;
    let s = `<rect x="0" y="0" width="900" height="600" fill="#0f141a"/>
      <rect x="${X(0)}" y="${Yp(0)}" width="${W * k}" height="${D * k}" fill="#1c2530" stroke="#94a3b8" stroke-width="6"/>`;
    // door opening on bottom wall + swing
    s += `<g class="el" data-i="door"><rect x="${X(doorX)}" y="${Yp(D) - 4}" width="${P.door * k}" height="8" fill="#0f141a"/>
      <path d="M${X(doorX)} ${Yp(D)} L${X(doorX)} ${Yp(swingTop)} A${P.door * k} ${P.door * k} 0 0 1 ${X(doorX + P.door)} ${Yp(D)}" fill="#7a5a3a33" stroke="#c08a5a" stroke-dasharray="5 4"/>
      <line x1="${X(doorX)}" y1="${Yp(D)}" x2="${X(doorX)}" y2="${Yp(swingTop)}" stroke="#c08a5a" stroke-width="5"/>
      <text x="${X(doorX + P.door / 2)}" y="${Yp(D) + 18}" text-anchor="middle" fill="#f3e6d6" font-size="13">المدخل ${P.door} سم</text></g>`;
    // walkway band
    const bad = walkEnd > D;
    s += `<g class="el" data-i="walk"><rect x="${X(0) + 3}" y="${Yp(walkY)}" width="${W * k - 6}" height="${Math.max(0, Math.min(P.walk, D - walkY)) * k}" fill="${bad || P.walk < 90 ? '#ef444422' : '#22c55e22'}" stroke="${bad || P.walk < 90 ? '#ef4444' : '#22c55e'}" stroke-dasharray="8 5"/>
      <text x="${X(W - 20)}" y="${Yp(walkY + Math.min(P.walk, D - walkY) / 2) + 5}" text-anchor="start" fill="#d1fae5" font-size="14">ممر الحركة ${P.walk} سم</text></g>`;
    // path arrow from door
    s += `<path d="M${X(doorX + P.door / 2)} ${Yp(D - 10)} L${X(doorX + P.door / 2)} ${Yp(walkY + 25)} L${X(bX - 10)} ${Yp(walkY + 25)}" stroke="#22d3ee" stroke-width="3" fill="none" marker-end="url(#arr)"/>
      <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#22d3ee"/></marker></defs>`;
    // bench along top wall
    s += `<g class="el" data-i="bench"><rect x="${X(bX)}" y="${Yp(0) + 3}" width="${bW * k}" height="${c.benchDepth * k - 3}" fill="#a07a52"/><rect x="${X(bX + 10)}" y="${Yp(8)}" width="${(bW - 20) * k}" height="${(c.benchDepth - 16) * k}" fill="#3b82f6" opacity=".7"/>
      <text x="${X(bX + bW / 2)}" y="${Yp(c.benchDepth / 2) + 5}" text-anchor="middle" fill="#fff" font-size="13">طاولة العمل ${bW}×${c.benchDepth}</text></g>`;
    // chair zone + chair
    s += `<g class="el" data-i="chairZone"><rect x="${X(bX)}" y="${Yp(chairY)}" width="${bW * k}" height="${chairD * k}" fill="#f59e0b18" stroke="#f59e0b" stroke-dasharray="4 4"/>
      <text x="${X(bX + bW) - 6}" y="${Yp(chairY + chairD) - 6}" text-anchor="start" fill="#fcd34d" font-size="11">${P.mode === 'stand' ? 'منطقة الوقوف' : 'مساحة سحب الكرسي'} ${chairD} سم</text></g>`;
    if (P.mode !== 'stand') {
      const ccx = X(bX + bW / 2), ccy = Yp(chairY + 30);
      s += `<g class="el" data-i="chair"><circle cx="${ccx}" cy="${ccy}" r="${30 * k}" fill="none" stroke="#475569" stroke-dasharray="2 3"/><rect x="${ccx - 22 * k}" y="${ccy - 20 * k}" width="${44 * k}" height="${42 * k}" rx="${8 * k}" fill="#1f2937" stroke="#64748b"/><rect x="${ccx - 22 * k}" y="${ccy + 16 * k}" width="${44 * k}" height="${8 * k}" rx="3" fill="#334155"/></g>`;
    } else s += `<g class="el" data-i="mat"><rect x="${X(bX + 50)}" y="${Yp(chairY + 10)}" width="${80 * k}" height="${50 * k}" rx="6" fill="#1e3a8a"/></g>`;
    // cabinet right wall, shelf left wall, extinguisher
    s += `<g class="el" data-i="cabinet"><rect x="${X(W - 50)}" y="${Yp(20)}" width="${47 * k}" height="${100 * k}" fill="#475569" stroke="#1e293b"/><text x="${X(W - 26)}" y="${Yp(75)}" text-anchor="middle" fill="#e2e8f0" font-size="11" transform="rotate(-90 ${X(W - 26)} ${Yp(75)})">دولاب القطع</text></g>
      <g class="el" data-i="fume"><circle cx="${X(bX + bW - 20)}" cy="${Yp(20)}" r="${12 * k}" fill="#374151" stroke="#9ca3af"/></g>
      <g class="el" data-i="ext"><circle cx="${X(doorX + P.door + 15)}" cy="${Yp(D - 12)}" r="${9 * k}" fill="#d61f1f"/></g>
      <g class="el" data-i="outlet"><rect x="${X(bX + 30)}" y="${Yp(0) - 2}" width="${40 * k}" height="7" fill="#e5e7eb"/></g>`;
    if (bad) s += `<text x="450" y="${Yp(D / 2)}" text-anchor="middle" fill="#fca5a5" font-size="16">⚠ عمق الغرفة لا يكفي: تحتاج ${c.need} سم</text>`;
    // room dims
    s += `<text x="${X(W / 2)}" y="${Yp(0) - 4}" text-anchor="middle" fill="#94a3b8" font-size="12">${W} سم</text>
      <text x="${X(0) + 8}" y="${Yp(D / 2)}" text-anchor="middle" fill="#94a3b8" font-size="12" transform="rotate(-90 ${X(0) + 8} ${Yp(D / 2)})">${D} سم</text>`;
    return s;
  }

  function render() {
    const c = calc();
    $('#room-svg').innerHTML = view === 'front' ? front(c) : plan(c);
    const items = [];
    if (P.mode !== 'stand') items.push([c.seat + ' سم', 'ارتفاع المقعد']);
    items.push([c.bench + ' سم', 'ارتفاع سطح الطاولة'], [c.elbow + ' سم', 'ارتفاع المرفق']);
    if (P.mode === 'high') items.push([c.foot + ' سم', 'ارتفاع مسند القدمين']);
    items.push([c.shelf + ' سم', 'رف الأجهزة'], [c.need + ' سم', 'أقل عمق للغرفة']);
    $('#rm-out').innerHTML = items.map(([v, l]) => `<div class="o"><b>${v}</b><span>${l}</span></div>`).join('') +
      `<div class="awg-verdict" style="background:#1d2c3c;font-weight:400;font-size:.8rem">قيم تقديرية من نِسب الجسم المتوسطة — جرّبها واضبطها حتى يكون ساعداك موازيين للطاولة وكتفاك مرتاحين.</div>`;
    const checks = [
      [P.door >= 80, `عرض المدخل ${P.door} سم`, P.door >= 80 ? 'كافٍ لإدخال الطاولة والدواليب.' : 'أقل من 80 سم — قد لا تدخل الطاولة مركّبة.'],
      [P.walk >= 90, `ممر الحركة ${P.walk} سم`, P.walk >= 120 ? 'مريح جدًا.' : P.walk >= 90 ? 'مقبول (الحد الأدنى 90 سم).' : 'ضيق — خطر التعثر وأنت تحمل أدوات ساخنة.'],
      [c.need <= P.depth, `عمق الغرفة ${P.depth} سم`, c.need <= P.depth ? `يكفي (المطلوب ${c.need} سم: طاولة + مساحة الكرسي + الممر).` : `لا يكفي — المطلوب ${c.need} سم. قلّل عرض الممر أو ضع الطاولة على الجدار الأطول.`],
      [true, 'طفاية CO₂ ومفتاح فصل الكهرباء بجوار المدخل', 'حتى تصل إليهما وأنت خارج من الغرفة في حالة الطوارئ.'],
      [true, 'لا أسلاك على الأرض في ممر الحركة', 'مرّر الأسلاك خلف الطاولة أو في قنوات على الجدار.'],
      [true, 'أرضية غير قابلة للانزلاق وتسهّل حركة العجلات', 'ويُفضّل أرضية أو حصيرة مضادة للكهرباء الساكنة.'],
    ];
    $('#rm-checks').innerHTML = checks.map(([ok, t, d]) => `<li>${ok ? '✅' : '⚠️'}<span><b>${t}</b><small>${d}</small></span></li>`).join('');
    const chair = P.mode === 'sit' ? [
      `كرسي مكتب بارتفاع مقعد قابل للضبط يغطي ${c.seat} سم (المدى الشائع 42–55 سم).`,
      'مسند ظهر بدعم قطني، وقابل لضبط الارتفاع والميل.',
      'بلا مساند ذراعين، أو بمساند تنخفض حتى لا تصطدم بحافة الطاولة.',
      'قاعدة بخمس عجلات مناسبة لنوع الأرضية.',
      'كسوة مضادة للكهرباء الساكنة (ESD) مع سلسلة أو عجلات تأريض.',
      'قماش أو جلد غير قابل للاشتعال بسهولة (بسبب المكواة والقصدير).',
    ] : P.mode === 'high' ? [
      `كرسي رسم هندسي (Drafting) بارتفاع مقعد يصل إلى ${c.seat} سم (المدى الشائع 55–80 سم).`,
      `حلقة قدمين قابلة للضبط على ارتفاع ${c.foot} سم تقريبًا حتى لا تتدلى قدماك.`,
      'مسند ظهر قطني وقاعدة عريضة بخمس عجلات لثبات أعلى.',
      'كسوة مضادة للكهرباء الساكنة ESD مع سلسلة تأريض.',
    ] : [
      'حصيرة مضادة للتعب ومضادة للكهرباء الساكنة (ESD) على مساحة الوقوف.',
      'كرسي مسند (Sit-Stand Stool) للاستراحة دون ترك الطاولة.',
      'أحذية مريحة مع شريط تأريض للكعب عند العمل على قطع حساسة.',
      `سطح الطاولة على ارتفاع ${c.bench} سم تقريبًا — والطاولة القابلة لضبط الارتفاع هي الحل الأمثل.`,
    ];
    $('#rm-chair').innerHTML = chair.map(t => `<li>${t}</li>`).join('');
  }

  function init() {
    const form = $('#sec-room .form.one');
    form.appendChild(el('label', {}, `عمق الغرفة (سم): <b id="rm-depth-v">${P.depth}</b><input type="range" id="rm-depth" min="220" max="500" step="10" value="${P.depth}">`));
    [['rm-h', 'h'], ['rm-door', 'door'], ['rm-walk', 'walk'], ['rm-depth', 'depth']].forEach(([id, key]) => {
      $('#' + id).oninput = e => { P[key] = +e.target.value; $('#' + id + '-v').textContent = P[key]; render(); };
    });
    $('#rm-mode').onchange = e => { P.mode = e.target.value; render(); };
    $('#room-views').querySelectorAll('button').forEach(b => b.onclick = () => {
      view = b.dataset.view; $('#room-views').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render();
    });
    $('#room-svg').addEventListener('click', e => {
      const g = e.target.closest('.el'); if (!g) return;
      const [t, d] = INFO[g.dataset.i]; $('#rm-info').innerHTML = `<b>${t}</b><br>${d}`;
    });
    render();
  }
  return { init };
})();
