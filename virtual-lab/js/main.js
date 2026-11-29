/* App bootstrap: tabs, header chips, home cards */
(() => {
  const { $, $$, el, state } = Lab;
  const S = state.station;
  let scopeReady = false;

  Lab.go = tab => {
    $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    $$('.section').forEach(s => s.classList.toggle('active', s.id === 'sec-' + tab));
    if (tab === 'scope') Lab.Scope.draw();
    if (tab === 'cabinet') Lab.Cabinet.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, '', '#' + tab);
  };
  $$('.tab').forEach(b => b.onclick = () => Lab.go(b.dataset.tab));

  const HOME = [
    ['bench', '🧪', 'طاولة الفحص والإصلاح', 'شخّص أعطال لوحة حقيقية بالملتيميتر ثم فك واستبدل القطع التالفة.'],
    ['tools', '🛠️', 'أدوات الفك', '16 أداة احترافية مع تمرين عملي لفك هاتف بالترتيب الصحيح.'],
    ['scope', '🔬', 'أجهزة التكبير', '5 أجهزة من المصباح المكبر إلى المجهر الرقمي لاكتشاف العيوب المجهرية.'],
    ['cabinet', '🗄️', 'دواليب القطع', '24 درجًا من المقاومات والمكثفات والدايودات والترانزستورات والدارات.'],
    ['wires', '🧵', 'الأسلاك', 'أنواع الأسلاك، حاسبة AWG، وقائمة بما تحتاجه في معملك.'],
    ['station', '♨️', 'محطة اللحام 8 في 1', 'مكواة + هواء ساخن + مزود طاقة + مسخن + شفاط دخان والمزيد.'],
    ['room', '🚪', 'تخطيط الغرفة', 'المدخل ومساحة الحركة وارتفاع الطاولة والكرسي حسب طولك.'],
    ['shop', '🛒', 'قائمة المشتريات', 'القائمة الشاملة لكل ما تحتاجه، مرتبة من الأساسيات إلى الاختياري.'],
  ];
  HOME.forEach(([t, ic, n, d]) => {
    const c = el('div', { class: 'panel home-card' }, `<div class="ic">${ic}</div><h3>${n}</h3><p class="muted small">${d}</p>`);
    c.onclick = () => Lab.go(t);
    $('#home-cards').appendChild(c);
  });

  function chips() {
    const set = (id, txt, cls) => { const c = $(id); c.querySelector('b').textContent = txt; c.className = 'chip ' + (cls || '') + (id === '#chip-score' ? ' chip-score' : ''); };
    const ion = Lab.Station.isOn('iron'), aon = Lab.Station.isOn('air');
    set('#chip-iron', ion || S.iron.cur > 50 ? Math.round(S.iron.cur) + '°م' : 'مطفأة', ion ? 'on' : '');
    set('#chip-air', aon || S.air.cur > 50 ? Math.round(S.air.cur) + '°م' : 'مطفأ', aon ? 'on' : '');
    const out = S.on && S.psu.on && S.psu.out;
    set('#chip-psu', out ? S.psu.v.toFixed(1) + 'V' : 'مفصولة', out ? 'on-ok' : '');
    set('#chip-inv', Lab.invCount());
    set('#chip-score', state.score);
  }
  Lab.on('update', chips);

  $('#modal-x').onclick = Lab.closeModal;
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') Lab.closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') Lab.closeModal(); });
  $('#reset-all').onclick = () => {
    if (!confirm('هل تريد حذف النقاط والمخزون وإعادة ملء الدواليب؟')) return;
    localStorage.removeItem(Lab.SAVE_KEY); localStorage.removeItem('vlab-wires'); location.reload();
  };

  Lab.Station.build();
  Lab.Station.initPractice();
  Lab.Cabinet.init();
  Lab.Bench.init();
  Lab.Tools.init();
  Lab.Scope.init();
  Lab.Wires.init();
  Lab.Room.init();
  Lab.Shop.init();
  chips();

  const start = location.hash.slice(1);
  if (start && $('#sec-' + start)) Lab.go(start);
})();
