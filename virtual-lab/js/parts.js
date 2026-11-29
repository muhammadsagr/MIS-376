/* Parts catalog shared by cabinet + bench */
Lab.COLORS = [
  ['أسود', '#111'], ['بني', '#7b3f12'], ['أحمر', '#d61f1f'], ['برتقالي', '#f07c13'], ['أصفر', '#f4d71b'],
  ['أخضر', '#1f9d3a'], ['أزرق', '#1f5fd6'], ['بنفسجي', '#8b3fd6'], ['رمادي', '#8a8a8a'], ['أبيض', '#f1f1f1']
];
Lab.resBands = ohms => {
  // returns 4 band colour hexes for a value (E-series, 2 significant digits)
  let exp = 0, v = ohms;
  while (v >= 100) { v /= 10; exp++; }
  while (v < 10 && exp > -2) { v *= 10; exp--; }
  v = Math.round(v);
  const d1 = Math.floor(v / 10), d2 = v % 10;
  const mult = exp >= 0 ? Lab.COLORS[exp][1] : '#c9a227';
  return [Lab.COLORS[d1][1], Lab.COLORS[d2][1], mult, '#c9a227'];
};

Lab.PARTS = {
  'R-100':  { fam: 'resistor', name: 'مقاومة 100Ω ¼W', value: 100 },
  'R-220':  { fam: 'resistor', name: 'مقاومة 220Ω ¼W', value: 220 },
  'R-1k':   { fam: 'resistor', name: 'مقاومة 1kΩ ¼W', value: 1000 },
  'R-4k7':  { fam: 'resistor', name: 'مقاومة 4.7kΩ ¼W', value: 4700 },
  'R-10k':  { fam: 'resistor', name: 'مقاومة 10kΩ ¼W', value: 10000 },
  'R-100k': { fam: 'resistor', name: 'مقاومة 100kΩ ¼W', value: 100000 },
  'C-100u': { fam: 'cap-e', name: 'مكثف إلكتروليتي 100µF 25V', value: 100e-6, polar: true },
  'C-10u':  { fam: 'cap-e', name: 'مكثف إلكتروليتي 10µF 50V', value: 10e-6, polar: true },
  'C-470u': { fam: 'cap-e', name: 'مكثف إلكتروليتي 470µF 16V', value: 470e-6, polar: true },
  'C-100n': { fam: 'cap-smd', name: 'مكثف سيراميك SMD 100nF (0805)', value: 100e-9 },
  'C-10n':  { fam: 'cap-smd', name: 'مكثف سيراميك SMD 10nF (0805)', value: 10e-9 },
  'C-22p':  { fam: 'cap-smd', name: 'مكثف سيراميك SMD 22pF (0805)', value: 22e-12 },
  'D-1N4007': { fam: 'diode', name: 'دايود تقويم 1N4007', vf: 0.62, polar: true },
  'D-1N4148': { fam: 'diode', name: 'دايود إشارة 1N4148', vf: 0.70, polar: true },
  'D-Z5V1':   { fam: 'diode', name: 'دايود زينر 5.1V', vf: 0.72, polar: true },
  'Q-2N2222': { fam: 'bjt', name: 'ترانزستور NPN 2N2222', kind: 'NPN' },
  'Q-BC547':  { fam: 'bjt', name: 'ترانزستور NPN BC547', kind: 'NPN' },
  'Q-BC557':  { fam: 'bjt', name: 'ترانزستور PNP BC557', kind: 'PNP' },
  'U-NE555':  { fam: 'ic', name: 'دارة مؤقت NE555 (SOIC-8)', },
  'U-LM358':  { fam: 'ic', name: 'مضخم عمليات LM358 (SOIC-8)' },
  'L-RED':    { fam: 'led', name: 'ليد أحمر 5mm', vf: 1.9, color: '#ff2a2a', polar: true },
  'L-GREEN':  { fam: 'led', name: 'ليد أخضر 5mm', vf: 2.1, color: '#2aff5a', polar: true },
  'F-1A':     { fam: 'fuse', name: 'فيوز زجاجي 1A', amps: 1 },
  'F-2A':     { fam: 'fuse', name: 'فيوز زجاجي 2A', amps: 2 },
};
Lab.FAMS = {
  resistor: 'مقاومات', 'cap-e': 'مكثفات إلكتروليتية', 'cap-smd': 'مكثفات SMD', diode: 'دايودات',
  bjt: 'ترانزستورات', ic: 'دارات متكاملة', led: 'ليدات', fuse: 'فيوزات'
};

/* small icon SVG for each part (used in drawers / pickers) */
Lab.partIcon = key => {
  const p = Lab.PARTS[key];
  switch (p.fam) {
    case 'resistor': {
      const b = Lab.resBands(p.value);
      return `<svg viewBox="0 0 120 40"><line x1="5" y1="20" x2="115" y2="20" stroke="#aaa" stroke-width="3"/>
        <rect x="30" y="10" width="60" height="20" rx="8" fill="#e8cf9a"/>
        ${b.map((c, i) => `<rect x="${38 + i * 11 + (i === 3 ? 6 : 0)}" y="10" width="6" height="20" fill="${c}"/>`).join('')}</svg>`;
    }
    case 'cap-e':
      return `<svg viewBox="0 0 120 40"><line x1="52" y1="34" x2="52" y2="40" stroke="#aaa" stroke-width="3"/><line x1="68" y1="34" x2="68" y2="40" stroke="#aaa" stroke-width="3"/>
        <rect x="44" y="2" width="32" height="32" rx="5" fill="#1d3f8f"/><rect x="66" y="2" width="7" height="32" fill="#cfd8ea"/>
        <text x="69.5" y="22" font-size="10" text-anchor="middle" fill="#1d3f8f">−</text></svg>`;
    case 'cap-smd':
      return `<svg viewBox="0 0 120 40"><rect x="40" y="12" width="40" height="16" fill="#b8865b"/><rect x="34" y="12" width="9" height="16" fill="#ccc"/><rect x="77" y="12" width="9" height="16" fill="#ccc"/></svg>`;
    case 'diode':
      return `<svg viewBox="0 0 120 40"><line x1="5" y1="20" x2="115" y2="20" stroke="#aaa" stroke-width="3"/>
        <rect x="38" y="11" width="44" height="18" rx="3" fill="${key === 'D-1N4148' ? '#e05a3a' : '#222'}"/><rect x="72" y="11" width="5" height="18" fill="#ddd"/></svg>`;
    case 'bjt':
      return `<svg viewBox="0 0 120 40"><path d="M42 30 V12 a18 18 0 0 1 36 0 V30 Z" fill="#222"/>
        <line x1="50" y1="30" x2="50" y2="40" stroke="#aaa" stroke-width="2"/><line x1="60" y1="30" x2="60" y2="40" stroke="#aaa" stroke-width="2"/><line x1="70" y1="30" x2="70" y2="40" stroke="#aaa" stroke-width="2"/>
        <text x="60" y="24" font-size="7" fill="#aaa" text-anchor="middle">${p.kind}</text></svg>`;
    case 'ic':
      return `<svg viewBox="0 0 120 40">${[0, 1, 2, 3].map(i => `<rect x="${42 + i * 10}" y="3" width="4" height="6" fill="#ccc"/><rect x="${42 + i * 10}" y="31" width="4" height="6" fill="#ccc"/>`).join('')}
        <rect x="36" y="8" width="48" height="24" rx="2" fill="#222"/><circle cx="42" cy="26" r="2" fill="#555"/>
        <text x="60" y="23" font-size="7" fill="#bbb" text-anchor="middle">${key.slice(2)}</text></svg>`;
    case 'led':
      return `<svg viewBox="0 0 120 40"><line x1="54" y1="28" x2="54" y2="40" stroke="#aaa" stroke-width="2"/><line x1="66" y1="28" x2="66" y2="40" stroke="#aaa" stroke-width="2"/>
        <path d="M48 28 V14 a12 12 0 0 1 24 0 V28 Z" fill="${p.color}" opacity=".85"/></svg>`;
    case 'fuse':
      return `<svg viewBox="0 0 120 40"><rect x="34" y="12" width="52" height="16" rx="4" fill="#cde9f5" opacity=".6"/>
        <rect x="28" y="11" width="12" height="18" fill="#bbb"/><rect x="80" y="11" width="12" height="18" fill="#bbb"/>
        <line x1="40" y1="20" x2="80" y2="20" stroke="#888" stroke-width="1.5"/><text x="60" y="36" font-size="7" fill="#aaa" text-anchor="middle">${p.amps}A</text></svg>`;
  }
  return '';
};
