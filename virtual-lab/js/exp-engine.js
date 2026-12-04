/* Guided interactive experiments engine */
Lab.Exp = (() => {
  const { $, el } = Lab;
  const KEY = 'vlab-exp-v1';

  /* Tool tray — grouped exactly by the lab's equipment families */
  const GROUPS = [
    ['أدوات الفك', [
      ['screwdriver', '🪛', 'مفك دقيق', 'لفك وربط البراغي الدقيقة'],
      ['spudger', '🧷', 'Spudger', 'لفصل الموصلات وفتح المشابك البلاستيكية'],
      ['tweezers', '🥢', 'ملقاط ESD', 'لإمساك القطع الصغيرة ورفعها ووضعها'],
      ['pliers', '🗜️', 'زرادية دقيقة', 'لثني الأطراف وإمساكها'],
      ['cutter', '✂️', 'قاطعة أطراف', 'لقص الأطراف الزائدة والأسلاك'],
      ['stripper', '🔧', 'قشّارة أسلاك', 'لنزع عزل الأسلاك'],
      ['pump', '🪠', 'شفاط قصدير', 'لسحب القصدير المنصهر من الثقوب'],
      ['wick', '🧵', 'شريط سحب القصدير', 'لامتصاص القصدير الزائد والجسور'],
      ['flux', '🧴', 'فلكس', 'لإزالة الأكسدة وتحسين انسياب القصدير'],
      ['kapton', '🟧', 'شريط كابتون', 'لحماية القطع المجاورة من الحرارة'],
      ['ipa', '🧪', 'كحول أيزوبروبيل', 'لتنظيف بقايا الفلكس'],
    ]],
    ['أجهزة التكبير', [
      ['lamp', '💡', 'مصباح مكبر', 'رؤية عامة بتكبير ~2x'],
      ['loupe', '🔍', 'عدسة يدوية 10x', 'فحص سريع للقطع والعلامات'],
      ['stereo', '🔬', 'مجهر ستيريو', 'تكبير 7–45x للتفاصيل الدقيقة'],
      ['digital', '📷', 'مجهر رقمي', 'تكبير عالٍ مع تصوير وتوثيق'],
    ]],
    ['دواليب القطع', [
      ['cabinet', '🗄️', 'دولاب القطع', 'لأخذ القطع وإعادتها إلى أدراجها'],
      ['scrap', '🗑️', 'صندوق التالف', 'لعزل القطع التالفة'],
    ]],
    ['الأسلاك', [
      ['wire', '〰️', 'بكرة الأسلاك', 'لاختيار نوع ومقاس السلك'],
      ['solder', '➰', 'سلك القصدير', 'لإضافة القصدير إلى نقطة اللحام'],
      ['shrink', '🟥', 'أنبوب انكماش', 'لعزل وصلات الأسلاك'],
      ['discharge', '🔗', 'سلك تفريغ 1kΩ', 'لتفريغ المكثفات بأمان'],
    ]],
    ['محطة اللحام', [
      ['iron', '🔥', 'مكواة اللحام', 'لصهر القصدير ولحام القطع'],
      ['hotair', '💨', 'الهواء الساخن', 'لفك ولحام قطع SMD وانكماش الأنابيب'],
      ['preheat', '♨️', 'المسخن السفلي', 'لتسخين اللوحة من الأسفل تدريجيًا'],
      ['psu', '🔌', 'مزود طاقة DC', 'لتغذية الدوائر بجهد وتيار محددين'],
      ['fan', '🌀', 'شفاط الدخان', 'لسحب أبخرة الفلكس'],
    ]],
    ['القياس والسلامة', [
      ['meter', '📟', 'ملتيميتر', 'لقياس المقاومة والجهد والسعة والاستمرارية'],
      ['esd', '🖐️', 'سوار ESD', 'لتفريغ الشحنات الساكنة من جسمك'],
    ]],
  ];
  const TOOL = {};
  GROUPS.forEach(([, list]) => list.forEach(([id, ic, name, use]) => TOOL[id] = { id, ic, name, use }));

  let R = null, timer = null, progress = {};
  try { progress = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const V = (x, ...a) => typeof x === 'function' ? x(R.s, ...a) : x;

  /* ---------- list view ---------- */
  function renderList() {
    const list = Lab.EXPERIMENTS;
    const done = list.filter(e => progress[e.id]).length;
    $('#ex-stats').innerHTML = `<span class="badge">✅ المكتملة: ${done} / ${list.length}</span>
      <span class="badge">⭐ النجوم: ${list.reduce((a, e) => a + (progress[e.id]?.stars || 0), 0)} / ${list.length * 3}</span>`;
    const box = $('#ex-cards'); box.innerHTML = '';
    list.forEach((e, i) => {
      const p = progress[e.id];
      const c = el('div', { class: 'ex-card' + (p ? ' done' : '') }, `
        <span class="num">${String(i + 1).padStart(2, '0')}</span>
        <span class="tag">${e.cat}</span>
        <h3>${e.icon} ${e.title}</h3>
        <p>${e.short}</p>
        <div class="tl" title="الأدوات المستخدمة">${e.tools.map(t => TOOL[t].ic).join(' ')}</div>
        <div class="meta"><span class="tag">المستوى: ${e.level}</span><span class="tag">${e.steps.length} خطوة</span><span class="tag">⏱ ${e.time}</span>
        ${p ? `<span class="stars">${'★'.repeat(p.stars)}${'☆'.repeat(3 - p.stars)}</span><span class="tag">${p.score}%</span>` : ''}</div>`);
      c.onclick = () => start(e);
      box.appendChild(c);
    });
  }

  /* ---------- run ---------- */
  function start(exp) {
    R = { exp, s: exp.init ? exp.init() : {}, i: 0, mist: 0, stepMist: 0, tool: null, t0: Date.now(), log: [], rec: [] };
    $('#ex-list-view').hidden = true; $('#ex-run-view').hidden = false; $('#ex-end').hidden = true;
    $('.ex-layout').style.display = ''; $('#ex-title').textContent = `${exp.icon} ${exp.title}`;
    $('#ex-sub').textContent = `${exp.cat} · المستوى: ${exp.level}`;
    $('#ex-theory').innerHTML = `<p><b>الهدف:</b> ${exp.goal}</p>${exp.theory}
      <p><b>الأدوات:</b> ${exp.tools.map(t => TOOL[t].ic + ' ' + TOOL[t].name).join('، ')}</p>`;
    $('#ex-log').innerHTML = '';
    clearInterval(timer);
    timer = setInterval(() => {
      const t = Math.floor((Date.now() - R.t0) / 1000);
      $('#ex-time').textContent = `⏱ ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    }, 1000);
    renderTray(); render(); window.scrollTo({ top: 0 });
  }
  function step() { return R.exp.steps[R.i]; }

  function renderTray() {
    const box = $('#ex-tray'); box.innerHTML = '';
    GROUPS.forEach(([g, list]) => {
      const grp = el('div', { class: 'grp' }, `<b>${g}</b>`);
      const tl = el('div', { class: 'tools' });
      list.forEach(([id, ic, name]) => {
        const b = el('button', { class: 'ex-tool', 'data-t': id, title: TOOL[id].use }, `<i>${ic}</i>${name}`);
        b.onclick = () => pickTool(id);
        tl.appendChild(b);
      });
      grp.appendChild(tl); box.appendChild(grp);
    });
  }
  function markTray() {
    document.querySelectorAll('.ex-tool').forEach(b => {
      b.classList.toggle('active', b.dataset.t === R.tool);
      b.classList.remove('hint');
    });
    $('#ex-cur').innerHTML = R.tool ? `الأداة في يدك: <b>${TOOL[R.tool].ic} ${TOOL[R.tool].name}</b> — ${TOOL[R.tool].use}` : 'لم تختر أداة بعد';
  }

  function render() {
    const st = step();
    $('#ex-stepno').textContent = `الخطوة ${Math.min(R.i + 1, R.exp.steps.length)} / ${R.exp.steps.length}`;
    $('#ex-mist').textContent = `❌ ${R.mist}`;
    $('#ex-prog').style.width = (R.i / R.exp.steps.length * 100) + '%';
    drawScene();
    if (!st) return;
    $('#ex-step').innerHTML = `<div class="sn">الخطوة ${R.i + 1}</div><div class="tx">${V(st.text)}</div>${st.why ? `<div class="why">${V(st.why)}</div>` : ''}`;
    renderParam();
  }
  function drawScene() {
    const sc = R.exp.scene(R.s);
    const st = step();
    const hots = (sc.hots || []).map(([id, x, y, w, h]) =>
      `<rect class="hot ${R.showTarget && st && V(st.target) === id ? 'target-hint' : ''}" data-hot="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`).join('');
    $('#ex-svg').innerHTML = DEFS + sc.svg + hots;
  }
  const DEFS = `<defs>
    <pattern id="esdg" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#1d4f7a"/><path d="M24 0H0V24" fill="none" stroke="#24608f" stroke-width="1"/></pattern>
    <radialGradient id="hotg"><stop offset="0" stop-color="#ffcf70"/><stop offset=".6" stop-color="#ff6a00" stop-opacity=".6"/><stop offset="1" stop-color="#ff4d00" stop-opacity="0"/></radialGradient>
    <filter id="blurF"><feGaussianBlur stdDeviation="0"/></filter></defs>`;

  /* parameter / choice panel for the current step */
  function renderParam() {
    const st = step(), box = $('#ex-param'); box.innerHTML = '';
    if (!st) return;
    const needTool = st.tool && R.tool !== st.tool;
    if (st.param && !needTool) {
      const p = st.param; let v = R.s['_' + p.key] ?? V(p.init);
      const b = el('div', { class: 'box' }, `<label>${p.label}<div class="val"><span id="pv">${v}</span> ${p.unit || ''}</div>
        <input type="range" id="pr" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${v}"></label>
        <button class="btn on" id="papply" style="width:100%;margin-top:.5rem">✔ تطبيق</button>`);
      box.appendChild(b);
      const r = b.querySelector('#pr');
      r.oninput = () => { v = +r.value; b.querySelector('#pv').textContent = v; if (p.live) { R.s[p.key] = v; drawScene(); } };
      b.querySelector('#papply').onclick = () => {
        R.s['_' + p.key] = v;
        const ok = p.ok ? V(p.ok, v) : v >= p.range[0] && v <= p.range[1];
        if (ok) { R.s[p.key] = v; complete(st, v); }
        else mistake((typeof p.bad === 'function' ? p.bad(v) : p.bad) || `القيمة ${v} ${p.unit || ''} غير مناسبة. المدى الصحيح ${p.range[0]}–${p.range[1]} ${p.unit || ''}.`);
      };
    } else if (st.choose && !needTool) {
      const c = st.choose, opts = V(c.options);
      const b = el('div', { class: 'box' }, `<label>${V(c.q) || 'اختر:'}</label><div class="ex-opts"></div>`);
      opts.forEach((o, i) => {
        const btn = el('button', {}, o);
        btn.onclick = () => {
          const corr = V(c.correct);
          if (i === corr) complete(st, o);
          else mistake(V(c.why, i) || 'اختيار غير صحيح، فكّر مرة أخرى.');
        };
        b.querySelector('.ex-opts').appendChild(btn);
      });
      box.appendChild(b);
    } else if (st.tool && needTool) {
      box.innerHTML = `<p class="muted small">اختر الأداة المناسبة من صينية الأدوات${st.target ? ' ثم انقر على المكان المطلوب في المشهد' : ''}.</p>`;
    } else if (st.target) {
      box.innerHTML = `<p class="muted small">انقر على المكان المطلوب في المشهد.</p>`;
    }
  }

  function pickTool(id) {
    R.tool = id; markTray();
    const st = step(); if (!st) return;
    if (st.tool && id !== st.tool && !st.target && (st.param || st.choose)) {
      mistake(`${TOOL[id].ic} ${TOOL[id].name} — ${TOOL[id].use}. ليست الأداة المطلوبة لهذه الخطوة.`);
    }
    renderParam();
  }

  function clickHot(id, rect) {
    const st = step(); if (!st) return;
    if (!st.target) { Lab.toast('نفّذ هذه الخطوة من اللوحة الجانبية.', 'warn'); return; }
    if (st.tool && !R.tool) { Lab.toast('اختر أداة من صينية الأدوات أولًا.', 'warn'); return; }
    if (st.tool && R.tool !== st.tool) {
      const custom = st.wrong && st.wrong[R.tool];
      mistake(custom ? V(custom) : `${TOOL[R.tool].ic} ${TOOL[R.tool].name} غير مناسب هنا — ${TOOL[R.tool].use}.`);
      return;
    }
    if (id !== V(st.target)) { mistake(V(st.wrongTarget, id) || 'ليس هذا المكان المطلوب. اقرأ تعليمات الخطوة جيدًا.'); return; }
    fx(rect, st.tool ? TOOL[st.tool].ic : '👆');
    complete(st);
  }
  function fx(rect, ic) {
    if (!rect) return;
    const svg = $('#ex-svg').getBoundingClientRect(), r = rect.getBoundingClientRect(), box = $('#ex-fx');
    const d = el('div', { class: 'fx' }, ic);
    d.style.right = (svg.right - r.right + r.width / 2) + 'px'; d.style.top = (r.top - svg.top + r.height / 2) + 'px';
    box.appendChild(d); setTimeout(() => d.remove(), 1000);
  }

  function mistake(msg) {
    R.mist++; R.stepMist++;
    $('#ex-mist').textContent = `❌ ${R.mist}`;
    Lab.toast('✗ ' + msg, 'bad');
    $('#ex-step').classList.remove('shake'); void $('#ex-step').offsetWidth; $('#ex-step').classList.add('shake');
    if (R.stepMist >= 2) showHint(true);
  }
  function showHint(auto) {
    const st = step(); if (!st) return;
    if (st.tool) document.querySelector(`.ex-tool[data-t="${st.tool}"]`)?.classList.add('hint');
    R.showTarget = true; drawScene();
    if (st.tool) document.querySelector(`.ex-tool[data-t="${st.tool}"]`)?.classList.add('hint');
    Lab.toast('💡 ' + (V(st.hint) || (st.tool ? `استخدم ${TOOL[st.tool].ic} ${TOOL[st.tool].name}` : 'راجع الخلفية النظرية للتجربة')), 'warn');
      }

  function complete(st, value) {
    if (st.do) st.do(R.s, value);
    const obs = V(st.obs, value);
    if (obs) addLog(obs);
    if (st.record) { const r = V(st.record, value); R.rec.push(r); }
    if (st.beep) Lab.beep();
    R.i++; R.stepMist = 0; R.showTarget = false;
    render(); markTray();
    if (R.i >= R.exp.steps.length) setTimeout(quiz, 500);
  }
  function addLog(t) { const l = $('#ex-log'); l.appendChild(el('li', { class: 'ok' }, t)); l.scrollTop = l.scrollHeight; }

  /* ---------- quiz & report ---------- */
  function quiz() {
    clearInterval(timer);
    R.time = Math.floor((Date.now() - R.t0) / 1000);
    $('#ex-step').innerHTML = `<div class="tx">✅ انتهت خطوات التجربة!</div><div class="why">أجب عن أسئلة التقييم بالأسفل.</div>`;
    $('#ex-param').innerHTML = '';
    const end = $('#ex-end'); end.hidden = false;
    const qs = R.exp.quiz; let answered = 0, right = 0;
    end.innerHTML = `<h2>📝 أسئلة التقييم</h2>` + qs.map((q, i) => `<div class="quiz-q" data-q="${i}"><b>${i + 1}. ${q[0]}</b><div class="ex-opts">${q[1].map((o, j) => `<button data-j="${j}">${o}</button>`).join('')}</div><div class="why small muted" style="margin-top:.3rem"></div></div>`).join('');
    end.querySelectorAll('.quiz-q').forEach(div => {
      const q = qs[+div.dataset.q];
      div.querySelectorAll('button').forEach(b => b.onclick = () => {
        if (div.dataset.done) return; div.dataset.done = 1; answered++;
        const j = +b.dataset.j, ok = j === q[2];
        if (ok) right++;
        b.classList.add(ok ? 'ok' : 'no');
        div.querySelectorAll('button')[q[2]].classList.add('ok');
        div.querySelector('.why').textContent = (ok ? '✓ صحيح. ' : '✗ ') + (q[3] || '');
        if (answered === qs.length) setTimeout(() => report(right, qs.length), 900);
      });
    });
    end.scrollIntoView({ behavior: 'smooth' });
  }
  function report(right, total) {
    const stepScore = Math.max(0, 100 - R.mist * 7), quizScore = right / total * 100;
    const score = Math.round(stepScore * 0.7 + quizScore * 0.3);
    const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
    const prev = progress[R.exp.id];
    if (!prev || prev.score < score) { progress[R.exp.id] = { score, stars }; try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) {} }
    Lab.addScore(Math.round(score / 4), 'إكمال تجربة: ' + R.exp.title);
    const e = R.exp, idx = Lab.EXPERIMENTS.indexOf(e), next = Lab.EXPERIMENTS[idx + 1];
    const mm = `${Math.floor(R.time / 60)}:${String(R.time % 60).padStart(2, '0')}`;
    $('#ex-end').innerHTML = `
      <div class="report" id="ex-report">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem">
          <div><h2>📄 تقرير التجربة ${idx + 1}: ${e.title}</h2><p>التاريخ: ${new Date().toLocaleDateString('ar')} · المدة: ${mm} دقيقة</p></div>
          <div style="text-align:center"><div class="grade">${score}%</div><div class="stars" style="font-size:1.5rem">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div></div>
        </div>
        <h3>الهدف</h3><p>${e.goal}</p>
        <h3>الأدوات المستخدمة</h3><p>${e.tools.map(t => TOOL[t].ic + ' ' + TOOL[t].name).join('، ')}</p>
        ${R.rec.length ? `<h3>جدول القراءات والنتائج</h3><table><tr><th>البند</th><th>القيمة</th></tr>${R.rec.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>` : ''}
        <h3>خطوات العمل والملاحظات</h3><table><tr><th>#</th><th>الخطوة</th></tr>${[...$('#ex-log').children].map((li, i) => `<tr><td>${i + 1}</td><td>${li.textContent}</td></tr>`).join('')}</table>
        <h3>التقييم</h3><table>
          <tr><td>الأخطاء أثناء التنفيذ</td><td>${R.mist}</td></tr>
          <tr><td>أسئلة التقييم</td><td>${right} / ${total}</td></tr>
          <tr><td>الدرجة النهائية</td><td>${score}%</td></tr></table>
        <h3>الاستنتاج</h3><p>${V(e.conclusion)}</p>
      </div>
      <div class="row gap noprint" style="margin-top:1rem">
        <button class="btn" id="rp-print">🖨️ طباعة التقرير</button>
        <button class="btn" id="rp-retry">↺ إعادة التجربة</button>
        ${next ? `<button class="btn on" id="rp-next">التجربة التالية: ${next.title} ←</button>` : ''}
        <button class="btn ghost" id="rp-list">كل التجارب</button>
      </div>`;
    $('.ex-layout').style.display = 'none';
    $('#rp-print').onclick = () => { document.body.classList.add('print-report'); window.print(); document.body.classList.remove('print-report'); };
    $('#rp-retry').onclick = () => start(e);
    if (next) $('#rp-next').onclick = () => start(next);
    $('#rp-list').onclick = back;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function back() {
    clearInterval(timer); R = null;
    $('#ex-run-view').hidden = true; $('#ex-list-view').hidden = false; renderList();
  }

  function init() {
    renderList();
    $('#ex-back').onclick = back;
    $('#ex-hint').onclick = () => R && showHint(false);
    $('#ex-svg').addEventListener('click', e => {
      const h = e.target.closest('.hot'); if (!h || !R) return;
      clickHot(h.dataset.hot, h);
    });
  }
  return { init, TOOL, start: id => start(Lab.EXPERIMENTS.find(e => e.id === id)), _run: () => R };
})();
