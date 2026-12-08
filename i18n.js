/* Traduction de l'interface (anglais, italien) : le texte français de base est traduit segment par segment
   (dictionnaire i18n-en.js / i18n-it.js), puis le vocabulaire de la version (cuisine, Belle Époque) est appliqué.
   Les nombres deviennent « # » et les noms de cartes « % » dans les clés du dictionnaire.
   ?collect=1 : relève les segments sans traduction (window.__SEG), pour compléter les dictionnaires. */
(function () {
  const LANG = window.LANG || 'fr', COLLECT = /[?&]collect=1/.test(location.search);
  window.I18N_ON = LANG !== 'fr' || COLLECT;
  if (!window.I18N_ON) return;
  const E = window.Empires, S = window.SKIN, P = (window.I18N || {})[LANG] || {}, DICT = P.dict || {};
  const seen = window.__SEG = new Map();
  const SEATN = ['Noir', 'Blanc', 'Rose', 'Turquoise'];
  const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let NRE = null, nkey = '';
  function nameRe() {
    const names = [...E.CARDS.map(c => c.name), ...E.WONDERS.map(w => w.name), ...Object.keys(window.BASE_NAMES || {}), ...SEATN].filter(Boolean);
    const k = names.join('|'); if (k === nkey && NRE) return NRE;
    nkey = k; NRE = new RegExp('(?<![\\wÀ-ÿ])(' + [...new Set(names)].sort((a, b) => b.length - a.length).map(esc).join('|') + ')(?![\\wÀ-ÿ])', 'g');
    return NRE;
  }
  function curName(n) {
    const id = (window.BASE_NAMES || {})[n]; if (id) { const o = E.BY_ID[id] || E.WONDERS.find(w => w.id === id); if (o) return o.name; }
    return DICT[n] != null ? DICT[n] : n;
  }
  function trSeg(core) {
    if (!/[A-Za-zÀ-ÿ]/.test(core.replace(/\{\w+\}/g, ''))) return core;
    if (Object.prototype.hasOwnProperty.call(DICT, core)) return DICT[core];
    const ns = [], nm = [];
    const k = core.replace(nameRe(), m => { nm.push(m); return '%'; }).replace(/\d+(?:,\d+)?/g, m => { ns.push(m); return '#'; });
    if (Object.prototype.hasOwnProperty.call(DICT, k)) { let i = 0, j = 0; return DICT[k].replace(/#/g, () => ns[i++] ?? '#').replace(/%/g, () => { const n = nm[j++] ?? '%'; return curName(n); }); }
    for (const [re, fn] of (P.pat || [])) { const m = core.match(re); if (m) return fn(m, trSeg); }
    // Assemblages : plusieurs phrases, « A : B », listes « A, B »
    // les parties inconnues (souvent déjà traduites) sont gardées telles quelles, s'il y a au moins une partie connue
    const tryParts = (parts, sep) => { const out = parts.map(x => trSegQ(x)); return out.some(x => x != null) ? out.map((x, i) => x ?? parts[i]).join(sep) : null; };
    let r;
    if (/[.!?…] /.test(core) && (r = tryParts(core.split(/(?<=[.!?…]) /), ' ')) != null) return r;
    let m2 = core.match(/^(.+?) : (.+)$/);
    if (m2 && (r = tryParts([m2[1], m2[2]], LANG === 'fr' ? ' : ' : ': ')) != null) return r;
    if (/, /.test(core) && (r = tryParts(core.split(', '), ', ')) != null) return r;
    m2 = core.match(/^(.+) \(bot\)$/); if (m2) return trSeg(m2[1]) + ' (bot)';
    if (COLLECT && !/^[%#\s]*$/.test(k)) seen.set(k, core);
    return core;
  }
  // Traduction stricte : null si le segment est inconnu (pour les assemblages)
  function trSegQ(x) {
    if (!/[A-Za-zÀ-ÿ]/.test(x.replace(/\{\w+\}/g, ''))) return x;
    if (Object.prototype.hasOwnProperty.call(DICT, x)) return DICT[x];
    const ns = [], nm = [];
    const k = x.replace(nameRe(), m => { nm.push(m); return '%'; }).replace(/\d+(?:,\d+)?/g, m => { ns.push(m); return '#'; });
    if (k === '%') return curName(nm[0]);
    if (/[.!?…] /.test(x)) { const ps = x.split(/(?<=[.!?…]) /).map(trSegQ); if (ps.every(p => p != null)) return ps.join(' '); }
    if (Object.prototype.hasOwnProperty.call(DICT, k)) { let i = 0, j = 0; return DICT[k].replace(/#/g, () => ns[i++] ?? '#').replace(/%/g, () => { const n = nm[j++] ?? '%'; return curName(n); }); }
    // « Nom : phrase » (étiquettes d'accessibilité des cartes)
    const mc = x.match(/^(.+?) : (.+)$/); if (mc) { const a = trSegQ(mc[1]), b = trSegQ(mc[2]); if (a != null && b != null) return a + (LANG === 'fr' ? ' : ' : ': ') + b; }
    return null;
  }
  function trText(t) {
    if (typeof t !== 'string' || !t) return t;
    const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return m[1] + trSeg(m[2].replace(/\s+/g, ' ')) + m[3];
  }
  const ATTR = /\b(title|alt|aria-label|placeholder)="([^"]*)"/g;
  function trHTML(h) {
    let skip = 0;
    return h.split(/(<[^>]+>)/).map(part => {
      if (part[0] === '<') {
        if (/^<(style|script)[\s>]/i.test(part)) skip++; else if (/^<\/(style|script)>/i.test(part)) skip = Math.max(0, skip - 1);
        return part.replace(ATTR, (m, a, v) => `${a}="${trText(v)}"`);
      }
      return skip ? part : trText(part);
    }).join('');
  }
  // Vocabulaire de la version dans la langue : règles [expression, remplacement], noms des cartes de base → noms de la version
  const SL = (P.skins || {})[S.id] || {}, VL = (P.skins || {}).vies || {};
  const rules = [...(SL.rules || [])];
  if (S.id !== 'vies') {
    const ren = [];
    for (const [id, n] of Object.entries(VL.names || {})) if (SL.names && SL.names[id] && SL.names[id] !== n) ren.push([n, SL.names[id]]);
    for (const [id, n] of Object.entries(VL.wonders || {})) if (SL.wonders && SL.wonders[id] && SL.wonders[id] !== n) ren.push([n, SL.wonders[id]]);
    ren.sort((a, b) => b[0].length - a[0].length);
    rules.unshift(...ren.map(([a, b]) => [new RegExp('(?<![\\wÀ-ÿ])' + esc(a) + '(?![\\wÀ-ÿ])', 'g'), b.replace(/[aeiou]/g, c => '&#' + c.charCodeAt(0) + ';')]));
    rules.push([new RegExp(`(["(])img/(${(window.SKIN_ICONS || []).join('|')})\\.svg`, 'g'), `$1img/${S.id}/$2.svg`]);
  }
  if (S.pdfName) rules.push([/Empires\/pnp\.pdf/g, 'Empires/' + S.pdfName]);
  // Typographie : pas d'espace avant « : ; ! ? » en anglais et en italien
  rules.push([/(?<=\S) (?=[:;?!](?:\s|<|$))/g, '']);
  function skinL(s) { for (const [re, to] of rules) s = s.replace(re, to); return s; }
  window.i18nPlain = s => COLLECT && LANG === 'fr' ? (trText(s), s) : trText(s);
  window.textFilter = s => {
    if (typeof s !== 'string' || !s) return s;
    if (LANG === 'fr') { trHTML(s); return window.skinText(s); } // relevé seulement
    return skinL(trHTML(s));
  };
  window.i18nCollect = () => Object.fromEntries(seen);
})();
