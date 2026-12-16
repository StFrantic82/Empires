/* La Course aux Étoiles — interface (2e version du jeu). Moteur : etoiles-engine.js.
   index.html appelle ETUI.render(app, vue) quand cette version est choisie sur l'accueil. */
(function () {
  'use strict';
  const X = window.Etoiles, KEY = 'rds-etoiles-partie', VKEY = 'rds-version';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const GC = ['', '#6b5a46', '#3f7a2c', '#c9540f', '#7b3fa0', '#a01c1c'], TC = ['', '#a8622c', '#7d8790', '#c08a00'];
  const TI = { P: 'prosperite', M: 'devotion', S: 'connaissance', C: 'arts' };
  let version = 'saveurs'; try { version = localStorage.getItem(VKEY) || 'saveurs'; const q = new URLSearchParams(location.search).get('jeu'); if (q) version = q === 'etoiles' ? 'etoiles' : 'saveurs'; } catch (e) { }
  let G = null, seats = [], undo = [], sel = null, joker = null, pick = null, look = null, timer = null, root = null, filter = 'all', perksOpen = false, lastRot = {}, spin = false, speed = 650;

  /* ---------- Petits éléments ---------- */
  // Pions : cinq toques de forme, de taille et de couleur différentes, sans chiffre (dessin dans un cadre 20 × 22)
  const shp = (g, st = '#2f2015') => { const f = `fill="${GC[g]}" stroke="${st}" stroke-linejoin="round"`, band = (x, y, w, c = '#fff', o = .75) => `<path d="M${x} ${y}h${w}" stroke="${c}" stroke-opacity="${o}" stroke-width="1.500"/>`; return [null,
    `<path d="M3 18v-5.200q7-5.200 14 0V18z" ${f}/>${band(3.6, 15.9, 12.8)}`, // commis : petit calot
    `<path d="M4.500 18.500v-4.200C-.5 10.500 3.500 6.500 10 6.500s10.500 4 5.500 7.800v4.200z" ${f}/>${band(5.1, 16.2, 9.8)}`, // demi-chef : toque basse et ronde
    `<path d="M4.800 19.500v-6.800C.2 12 .8 5.800 5.400 6 6.600 2.800 13.400 2.800 14.600 6c4.600-.2 5.200 6 .6 6.700v6.800z" ${f}/>${band(5.4, 16.8, 9.2)}`, // chef de partie : toque à trois bosses
    `<path d="M4.600 20.500L3.200 5.500Q4 1.800 10 1.800t6.800 3.700L15.400 20.500z" ${f}/><path d="M7.400 5.500l.5 10M10 5v10.500M12.600 5l-.5 10.500" stroke="#fff" stroke-opacity=".55"/>${band(5, 18, 10)}`, // sous-chef : toque haute et plissée
    `<path d="M4.800 21V12C-1 11.500-.6 3.800 4.600 4 5.600-.4 14.400-.4 15.400 4 20.600 3.800 21 11.500 15.200 12v9z" ${f}/><path d="M7.500 8v6M12.500 8v6" stroke="#fff" stroke-opacity=".5"/>${band(5.2, 17.800, 9.6, '#f2c230', 1)}`, // chef : grande toque bouffante à bandeau doré
  ][g]; };
  const toque = (g, w = 24, cls = '') => `<svg class="et-toque ${cls}" width="${w}" height="${w * 1.1}" viewBox="-.5 -.5 21 23" role="img" aria-label="${X.GRADES[g]}"><title>${X.GRADES[g]}</title>${shp(g)}</svg>`;
  const evo = () => `<div class="et-evo" title="Évolution d’un cuisinier, du niveau 1 au niveau 5"><span class="et-lab">Évolution</span>${[1, 2, 3, 4, 5].map(g => `${g > 1 ? '<b aria-hidden="true">›</b>' : ''}${toque(g, 19)}`).join('')}</div>`;
  const spice = (n, w = 24) => `<svg class="et-sp" width="${w}" height="${w}" viewBox="0 0 24 24" role="img" aria-label="${n} épice${n > 1 ? 's' : ''}"><path d="M12 1.500l9 5.200v10.600l-9 5.200-9-5.200V6.700z" fill="#c4512d" stroke="#6b2412" stroke-width="1.300"/><text x="12" y="16.500" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${n}</text></svg>`;
  const star = (on, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3 6.700 7.300.8-5.400 4.900 1.500 7.200L12 17.700l-6.400 3.700 1.500-7.200L1.700 9.300 9 8.500z" fill="${on ? '#e2ab1c' : 'none'}" stroke="${on ? '#3a2410' : 'currentColor'}" stroke-width="1.400" stroke-linejoin="round" ${on ? '' : 'opacity=".45"'}/></svg>`;
  const ren = n => `<span class="et-ren" title="Renommée : ${n}"><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h14v3h3c0 5-2 8-5.500 8.600C15.500 15.500 14 16.400 13 16.700V19h4v3H7v-3h4v-2.300c-1-.3-2.500-1.200-3.500-3.100C4 13 2 10 2 5h3z" fill="currentColor"/></svg>${n}</span>`;
  const tag = (k, w = 20) => k === 'J' ? `<span class="et-j" style="width:${w}px;height:${w}px" title="Joker : compte comme n’importe quel type">?</span>` : `<img src="img/cuisine/${TI[k]}.svg" width="${w}" height="${w}" alt="${X.TAGS[k]}" title="${X.TAGS[k]}">`;
  const tags = (t, w) => Object.keys(t).flatMap(k => Array(t[k]).fill(tag(k, w))).join('');
  const WORDS = [[/Entrées?/g, 'P'], [/Plats?(?![a-zà-ÿ])/g, 'M'], [/Desserts?/g, 'S'], [/Boissons?/g, 'C']];
  const rich = s => { let h = esc(s); for (const [re, k] of WORDS) h = h.replace(re, m => `${tag(k, 15)} <b>${m}</b>`); return h; };
  const clock = n => `<span class="et-t" title="Placé sur le secteur ${n} : libre après ${n} rotation${n > 1 ? 's' : ''}"><svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/><path d="M11 0l6 3.400-6 4z" fill="currentColor"/></svg>${n}</span>`;
  const outIco = (g, w = 22) => `<span class="et-outs" title="Départ : ce cuisinier quitte votre brigade">${toque(g, w)}<svg viewBox="0 0 12 12" width="13" height="13" role="img" aria-label="quitte la brigade"><circle cx="6" cy="6" r="6" fill="#c0201c"/><path d="M3.500 3.500l5 5M8.500 3.500l-5 5" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/></svg></span>`;
  const patchFx = id => X.opsTxt(X.PATCH[id].ops);
  const patchMark = (id, w = 30) => { const q = X.PATCH[id], o = q.ops[0]; return `<svg width="${w}" height="${w}" viewBox="-15 -15 30 30" role="img" aria-label="Patch ${X.TIERS[q.tier]} : ${esc(patchFx(id))}">${patchG(id)}</svg>`; };
  function patchG(id) { // dessin centré sur 0,0 (rayon 13)
    const q = X.PATCH[id], o = q.ops[0], t = { S: 'ép.', H: '', A: '', U: '', W: '' }[o.k];
    const body = o.k === 'S' ? `<path d="M0-8l6.500 3.700v7.600L0 7-6.500 3.300v-7.600z" fill="#c4512d"/><text y="3.200" text-anchor="middle" font-size="${o.x ? 7 : 9}" font-weight="700" fill="#fff">${o.n}${o.x ? '×' : ''}</text>`
      : o.k === 'H' ? `<g transform="translate(-8 -9) scale(.8)">${shp(o.n)}</g>`
        : o.k === 'U' ? `<path d="M0-8.500l7 7H3.500V7h-7v-8.500H-7z" fill="#3f7a2c"/><text y="4.500" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">${o.n}</text>`
          : o.k === 'A' ? `<path d="M-8-5h7v-4l9 9-9 9V5h-7z" fill="#2b5aa8"/><text x="-1" y="3" text-anchor="middle" font-size="8.500" font-weight="700" fill="#fff">${o.n}</text>`
            : o.k === 'T' ? `<circle r="8" fill="${TC[o.n]}"/><circle r="5.500" fill="#fffaf0"/><path d="M0-3.500v7M-3.500 0h7" stroke="#2f2015" stroke-width="2"/>`
            : o.k === 'R' ? `<g transform="translate(-8 -9) scale(.67)"><path d="M5 2h14v3h3c0 5-2 8-5.500 8.600C15.500 15.500 14 16.400 13 16.700V19h4v3H7v-3h4v-2.300c-1-.3-2.500-1.200-3.500-3.100C4 13 2 10 2 5h3z" fill="#a87400"/></g><text x="0" y="-.500" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">${o.n}</text>`
            : o.k === 'E' ? `<path d="M0-9l6.500 7H3v4h-6v-4h-3.500z" fill="#8e2a1e"/><path d="M-6 6h12" stroke="#8e2a1e" stroke-width="2.400"/>${o.n > 1 ? `<text y="1" text-anchor="middle" font-size="7" font-weight="700" fill="#fff">${o.n}</text>` : ''}`
            : o.k === 'B' ? '<rect x="-7.500" y="-6" width="6" height="9" rx="1" fill="#d6457f"/><rect x="-3" y="-4" width="6" height="9" rx="1" fill="#e8822a" stroke="#fffaf0"/><rect x="1.500" y="-2" width="6" height="9" rx="1" fill="#7d7d84" stroke="#fffaf0"/>'
            : o.k === 'Y' ? '<circle cx="-3.500" r="4.500" fill="none" stroke="#2b5aa8" stroke-width="2.200"/><circle cx="3.500" r="4.500" fill="none" stroke="#2b5aa8" stroke-width="2.200"/>'
            : `<path d="M6-4A7 7 0 1 0 7 2" fill="none" stroke="#5e1a12" stroke-width="3" stroke-linecap="round"/><path d="M2-5.500h8V2z" fill="#5e1a12"/>`;
    return `<title>Patch ${X.TIERS[q.tier]} : ${esc(patchFx(id))}</title><circle r="13.500" fill="${TC[q.tier]}" stroke="#2f2015" stroke-width="1"/><circle r="10.800" fill="#fffaf0"/>${body}${q.ops[1] || o.x && o.k !== 'S' ? '<circle cx="8.500" cy="-8.500" r="5" fill="#3f7a2c" stroke="#fffaf0"/><path d="M8.500-11v5M6-8.500h5" stroke="#fff" stroke-width="1.600"/>' : ''}`;
  }

  /* ---------- Cartes ---------- */
  function art(id) { const s = window.SCENES_cuisine_etoiles && window.SCENES_cuisine_etoiles[id] || window.SCENES && window.SCENES[id]; return s ? `<svg class="et-art" viewBox="0 0 186 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s()}</svg>` : '<div class="et-art"></div>'; }
  function cardHTML(id, o = {}) {
    const c = X.CARD[id], b = [];
    if (c.imm && c.imm.length) b.push(`<p><i class="et-k im">Immédiat</i> ${rich(X.opsTxt(c.imm))}</p>`); if (c.exit) b.push(`<p><i class="et-k rd">Sortie</i> ${rich(X.exitTxt(c.exit))}</p>`);
    if (c.bonus) b.push(`<p class="et-bonus">${star(true, 17)} <b>Si vous avez ${c.bonus.s} étoile</b>${c.imm && c.imm.length ? ', en plus' : ''} : ${rich(X.opsTxt(c.bonus.ops)).replace(/^./, m => m.toLowerCase())}</p>`);
    if (c.perm) b.push(`<p><i class="et-k pm">Permanent</i> ${rich(X.PERMS[c.perm])}</p>`); if (c.cond) b.push(`<p><i class="et-k cd">Condition</i> ${rich(X.condTxt(c.cond))}</p>`);
    const req = Object.keys(c.req).flatMap(k => Array(c.req[k]).fill(tag(k, 17))).join('');
    return `<${o.btn ? 'button type="button"' : 'div'} class="et-card l${c.lvl} ${o.cls || ''}" ${o.attr || ''}>
      <span class="et-h">${c.lvl === 3 ? star(true, 18) : ''}<b>${esc(c.name)}</b></span>${o.msg ? `<span class="et-msg ${o.ok ? 'ok' : ''}">${o.msg}</span>` : ''}${art(id)}
      <span class="et-cost">${c.slots.map(s => s.out ? outIco(s.g) : `<span class="et-slot">${toque(s.g, 22)}${clock(s.t)}</span>`).join('')}${c.sp ? spice(c.sp, 22) : ''}${c.star ? `<span class="et-req" title="Prérequis : avoir déjà ${c.star} étoile">${star(true, 20)}</span>` : ''}${req ? `<span class="et-req" title="Prérequis : tags déjà dans votre menu">${req}</span>` : ''}</span>
      <span class="et-fx">${b.join('')}</span><span class="et-f"><span>${tags(c.t, 20)}</span>${c.ren ? ren(c.ren) : ''}</span></${o.btn ? 'button' : 'div'}>`;
  }

  /* ---------- Roue ---------- */
  const ang = k => (-60 + (6 - k) * 60) * Math.PI / 180, pt = (r, a) => [r * Math.cos(a), r * Math.sin(a)].map(v => +v.toFixed(1));
  function wheelHTML(p, pi, my) {
    const P = my && G.pending, d = Math.PI / 6; let sec = '', fix = '';
    for (let k = 1; k <= 6; k++) {
      const a = ang(k), [x1, y1] = pt(118, a - d), [x2, y2] = pt(118, a + d), cs = p.cooks.map((c, i) => [c, i]).filter(([c]) => c.pos === k), w = p.wheel[k - 1], can = P && P.t === 'patch' && pick && X.patchSpots(G, p).includes(k - 1);
      const prev = preview(p, pi).filter(t => t.t === k);
      sec += `<g class="${can ? 'et-hot' : ''}" ${can ? `data-et="sector:${k - 1}" tabindex="0" role="button" aria-label="Poser le patch sur le secteur ${k}"` : ''}><path d="M0 0L${x1} ${y1}A118 118 0 0 1 ${x2} ${y2}Z" fill="${k % 2 ? 'var(--et-s1)' : 'var(--et-s2)'}" stroke="var(--et-rim)" stroke-width="2"/>`;
      for (let j = 0; j < X.MAXPATCH; j++) { const [px, py] = pt(98, a + (j ? .24 : -.24)); sec += w[j] ? `<g transform="translate(${px} ${py})">${patchG(w[j])}</g>` : `<circle cx="${px}" cy="${py}" r="11" fill="none" stroke="var(--et-rim)" stroke-dasharray="3 3" opacity=".6"/>`; }
      const all = cs.map(([c, i]) => ({ c, i })).concat(prev.map(t => ({ c: { g: t.g }, ghost: true }))), n = all.length;
      all.forEach((o, j) => { const row = n > 3 ? (j < 3 ? 0 : 1) : 0, inRow = n > 3 ? (row ? n - 3 : 3) : n, jj = row ? j - 3 : j, [cx, cy] = pt(row ? 42 : 66, a + (jj - (inRow - 1) / 2) * (row ? .5 : .33)), hot = P && !o.ghost && (P.t === 'adv' || P.t === 'eject' );
        sec += `<g transform="translate(${(cx - 11).toFixed(1)} ${(cy - 12).toFixed(1)}) scale(1.100)" class="${hot ? 'et-hot' : ''} ${o.ghost ? 'et-ghost' : ''}" ${hot ? `data-et="chef:${o.i}" tabindex="0" role="button" aria-label="${X.GRADES[o.c.g]}, secteur ${k}"` : ''}><title>${X.GRADES[o.c.g]}</title>${shp(o.c.g)}</g>`; });
      sec += '</g>'; const [nx, ny] = pt(131, a); fix += `<text x="${nx}" y="${ny + 5}" text-anchor="middle" class="et-n">${k}</text>`;
    }
    const anim = spin && pi === G.cur, turnOk = my && G.phase === 'main' && !P;
    return `<svg class="et-wheel" viewBox="-146 -156 292 302" role="group" aria-label="Roue de ${esc(p.name)}"><g class="${anim ? 'et-spin' : ''}">${sec}</g><circle r="119" fill="none" stroke="var(--et-edge)" stroke-width="6"/>${fix}
      <path d="M-2 -121V-147" stroke="var(--et-out)" stroke-width="5"/><path d="M-11 -141L-2 -155 7 -141Z" fill="var(--et-out)"/><text x="12" y="-143" class="et-out">Sortie</text>
      <g ${turnOk ? 'data-et="turn" tabindex="0" role="button" aria-label="Tourner la roue" class="et-hot"' : ''}><circle r="24" fill="${turnOk ? 'var(--laque,#8e2a1e)' : 'var(--et-hub)'}" stroke="var(--et-edge)" stroke-width="2"/><path d="M8-8A11 11 0 1 0 11 3" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M3-10h11V1z" fill="#fff"/></g></svg>`;
  }
  function preview(p, pi) { if (!sel || pi !== G.cur || !sel.assign) return []; const c = X.CARD[G.river[sel.L][sel.i]]; return c ? c.slots.map((s, i) => ({ g: p.cooks[sel.assign[i]].g, t: X.slotTime(G, p, c, s, p.cooks[sel.assign[i]].g) })) : []; }
  function postsHTML(p) {
    const lab = { emb: r => toque(r, 20), epi: r => spice(r, 20), tec: r => `<svg width="20" height="20" viewBox="-14 -14 28 28" role="img" aria-label="Patch ${X.TIERS[X.tierAt(r)]}"><circle r="12.500" fill="${TC[X.tierAt(r)]}" stroke="#2f2015"/><circle r="7" fill="#fffaf0"/></svg>` }, m = Math.min(p.posts.emb, p.posts.epi, p.posts.tec);
    return `<div class="et-posts">${['emb', 'epi', 'tec'].map(k => `<b>${X.POSTS[k]}</b>${[1, 2, 3, 4, 5].map(r => `<span class="${p.posts[k] >= r ? 'on' : p.posts[k] === r - 1 ? 'nx' : ''}">${lab[k](r)}</span>`).join('')}`).join('')}<b class="et-col">Colonne</b>${[1, 2, 3, 4, 5].map(r => `<span class="et-col ${m >= r ? 'ok' : ''}" title="Colonne complète : la roue tourne">${m >= r ? '✓' : '⟳'}</span>`).join('')}</div>`;
  }
  function menuHTML(p, my) {
    const r = my && sel && G.phase === 'main' ? X.canCook(G, p, G.river[sel.L][sel.i], sel.assign) : null;
    return `<div class="et-menu">${p.menu.map((id, i) => { const hot = r && r.ok && r.cells.includes(i), c = id && X.CARD[id], lg = hot ? X.lineGain(G, p, G.river[sel.L][sel.i], i) : 0;
      const inner = c ? `${art(id)}<span class="et-mn">${c.lvl === 3 ? star(true, 14) : ''}${esc(c.name)}</span><span class="et-mf"><span>${tags(c.t, 16)}</span>${c.ren ? ren(c.ren) : ''}</span>` : hot ? `<span class="et-plus">Cuisiner ici${lg ? `<em>Ligne : +${lg}</em>` : ''}</span>` : '';
      return hot ? `<button type="button" class="et-cell hot" data-et="cell:${i}" aria-label="Cuisiner sur la case ${i + 1}">${inner}</button>` : `<div class="et-cell ${c ? 'l' + c.lvl : ''}" ${c ? `title="${esc([c.name, c.exit && X.exitTxt(c.exit), c.perm && X.PERMS[c.perm]].filter(Boolean).join(' — '))}"` : ''}>${inner}</div>`; }).join('')}</div>`;
  }

  /* ---------- Partie ---------- */
  const mine = () => G && !G.over && !seats[G.cur].bot;
  function guide() {
    const p = G.players[G.cur], P = G.pending;
    if (G.over) { const w = G.players[G.winner]; return [`${esc(w.name)} remporte la partie`, w.stars >= G.opts.stars ? 'Trois étoiles : la partie s’arrête immédiatement.' : `${w.stars} étoiles, renommée ${X.renown(w)}.`, `<button type="button" class="pri" data-et="replay">Rejouer</button>`]; }
    if (!mine()) return [`Au tour de ${esc(p.name)}`, 'Le bot joue…', ''];
    const u = undo.length ? '<button type="button" data-et="undo">Annuler</button>' : '', sk = '<button type="button" data-et="skip">Passer l’effet</button>';
    if (P && P.t === 'patch') return [pick ? 'Choisissez un secteur de votre roue' : `Choisissez un patch${P.max > 1 ? ` (${X.TIERS[P.max]} ou moins)` : ' de bronze'}`, 'Au choix, deux patchs maximum par secteur. Son bonus se déclenche quand le secteur passe la sortie.', u + sk];
    if (P && P.t === 'adv') return [`Avancez vos cuisiniers : ${P.n} secteur${P.n > 1 ? 's' : ''}`, `Cliquez sur un cuisinier de la roue ; chaque clic l’avance d’un secteur.${P.src ? ` (${esc(P.src)})` : ''}`, u + sk];
    if (P && P.t === 'perk') return ['Nouvelle étoile ! Choisissez une distinction', 'Ce pouvoir est à vous pour toute la partie, et les autres ne pourront plus le prendre.', u];
    if (P && P.t === 'line') return ['Menu complet : renouvelez votre carte', `Retirez maintenant une rangée ou une colonne entière de votre menu.`, u + ['Rangée 1', 'Rangée 2', 'Rangée 3', 'Colonne 1', 'Colonne 2', 'Colonne 3'].map((l, i) => `<button type="button" data-et="line:${i}">${l}</button>`).join('')];
    if (P && P.t === 'eject') return [`Éjectez ${P.n} cuisinier${P.n > 1 ? 's' : ''}`, 'Cliquez sur un cuisinier de la roue : il redevient disponible tout de suite.', u + sk];
    if (P && P.t === 'post') return ['Refaites le bonus d’un poste', 'Vous gagnez à nouveau le bonus de votre rang actuel sur ce poste.', u + ['emb', 'epi', 'tec'].filter(k => p.posts[k]).map(k => `<button type="button" class="pri" data-et="post:${k}">${X.POSTS[k]} (rang ${p.posts[k]})</button>`).join('')];
    if (P && P.t === 'up') return [`Augmentez un cuisinier disponible de ${P.n} niveau${P.n > 1 ? 'x' : ''}`, `Cliquez sur lui dans la rangée « Disponibles ».${P.src ? ` (${esc(P.src)})` : ''}`, u + sk];
    if (G.phase === 'small') return joker != null ? ['Chef invité : sur quel poste ?', 'Il donne le bonus du rang inférieur.', ['emb', 'epi', 'tec'].map(k => `<button type="button" class="pri" data-et="joker:${k}">${X.POSTS[k]}</button>`).join('') + '<button type="button" data-et="nojoker">Retour</button>'] : ['1. Prenez une petite carte', 'Posez-la sur son poste : plus la rangée est longue, plus le bonus est fort.', u];
    if (G.phase === 'main') {
      if (sel) { const id = G.river[sel.L][sel.i], c = X.CARD[id], r = X.canCook(G, p, id, sel.assign); return [esc(c.name), r.ok ? `Cliquez sur une case du menu pour cuisiner${r.spice ? ` (${r.spice} épice${r.spice > 1 ? 's' : ''}${r.miss || r.def ? ', compensations comprises' : ''})` : ''}. Pour changer de cuisinier, cliquez sur son poste sous la roue.` : `Impossible : ${esc(r.why).toLowerCase()}.`, (G.opts.swap && !G.swapped ? `<button type="button" data-et="swap" ${p.spice < G.opts.swap ? 'disabled' : ''}>Remplacer cette recette (${G.opts.swap} épice)</button>` : '') + '<button type="button" data-et="unsel">Désélectionner</button>']; }
      return ['2. Cuisinez une recette, ou tournez la roue', 'Les recettes réalisables sont entourées de vert.', u + '<button type="button" class="pri" data-et="turn">Tourner la roue</button>'];
    }
    return ['Tour terminé', '', u + '<button type="button" class="pri" data-et="end">Fin du tour</button>'];
  }
  function cookRow(p, my) {
    const P = my && G.pending, used = my && sel && sel.assign ? sel.assign : [];
    const c = my && sel ? X.CARD[G.river[sel.L][sel.i]] : null;
    const plan = c && sel.assign ? `<div class="et-plan">${c.slots.map((s, i) => { const k = p.cooks[sel.assign[i]]; return `<button type="button" data-et="slot:${i}" title="Changer de cuisinier"><span>${s.out ? 'Quitte la brigade' : `Poste ${i + 1}`} ${toque(s.g, 18)} :</span>${s.out ? outIco(k.g, 26) : toque(k.g, 26) + clock(X.slotTime(G, p, c, s, k.g))}${X.slotDef(p, s, k.g) ? `<span class="et-pay">+${spice(X.slotDef(p, s, k.g) * G.opts.gradeUp, 18)}</span>` : ''}</button>`; }).join('')}</div>` : '';
    const free = p.cooks.map((k, i) => [k, i]).filter(([k]) => !k.pos).sort((a, b) => a[0].g - b[0].g);
    return `${plan}<div class="et-free"><span class="et-lab">Disponibles</span>${free.map(([k, i]) => P && P.t === 'up' && k.g < 5 ? `<button type="button" class="et-hot" data-et="chef:${i}" aria-label="Promouvoir : ${X.GRADES[k.g]}">${toque(k.g, 28)}</button>` : `<span class="${used.includes(i) ? 'used' : ''}">${toque(k.g, 28)}</span>`).join('') || '<span class="mute small">tous sur la roue</span>'}<span class="et-lab" style="margin-left:auto">Brigade ${p.cooks.length}</span>${spice(p.spice, 30)}</div>${evo()}`;
  }
  function riverHTML(L, my) {
    const p = G.players[G.cur], T = ['', 'Recettes de niveau 1', 'Recettes de niveau 2', 'Recettes étoilées (niveau 3)'][L];
    return `<h3>${T} <small class="mute">pioche ${G.deck[L].length}</small></h3><div class="et-row r${L}">${G.river[L].map((id, i) => { const on = sel && sel.L === L && sel.i === i; if (!my) return cardHTML(id);
      const r = X.canCook(G, p, id), c = X.CARD[id]; let m = r.ok ? `Réalisable${r.spice > c.sp ? ` contre ${r.spice} épice${r.spice > 1 ? 's' : ''}` : ''}` : r.why;
      return cardHTML(id, { btn: true, ok: r.ok, msg: m, cls: (r.ok && G.phase === 'main' ? 'can ' : '') + (on ? 'sel' : ''), attr: `data-et="card:${L}:${i}" aria-pressed="${!!on}"` }); }).join('')}</div>`;
  }
  const SM = { emb: ['Candidature', 'mar'], epi: ['Livraison d’épices', 'eru'], tec: ['Technique', 'art'], joker: ['Chef invité', 'voy'] };
  function smallHTML(my) {
    const p = G.players[G.cur], act = my && G.phase === 'small' && !G.pending;
    const gain = (k) => { if (k === 'joker') return 'poste au choix, 1 rang de moins'; const r = Math.min(X.MAXRANK, p.posts[k] + 1); return k === 'emb' ? `1 ${X.GRADES[r].toLowerCase()}` : k === 'epi' ? `${r} épice${r > 1 ? 's' : ''}` : X.opTxt({ k: 'T', n: X.tierAt(r) }); };
    return `<h3>Petites cartes <small class="mute">pioche ${G.smallDeck.length}</small></h3><div class="et-smalls">${G.small.map((k, i) => `<button type="button" class="et-small ${k} ${joker === i ? 'sel' : ''}" data-et="small:${i}" ${act ? '' : 'disabled'}><img src="img/cuisine/${SM[k][1]}.svg" width="34" height="34" alt=""><b>${SM[k][0]}</b><span>${gain(k)}</span></button>`).join('')}</div>`;
  }
  function patchesHTML(my) {
    const P = my && G.pending && G.pending.t === 'patch' ? G.pending : null;
    return `<h3>Patchs</h3><div class="et-patches">${[1, 2, 3].map(t => `<div class="et-pt"><b style="color:${TC[t]}">${['', 'Bronze', 'Argent', 'Or'][t]}</b>${G.patches[t].map((id, i) => `<button type="button" data-et="patch:${t}:${i}" ${P && t <= P.max ? 'class="' + (pick && pick.tier === t && pick.i === i ? 'sel' : 'can') + '"' : 'disabled'}>${patchMark(id, 34)}<span>${esc(patchFx(id))}</span></button>`).join('')}</div>`).join('')}</div>`;
  }
  function playersHTML(vi) {
    return `<div class="et-players">${G.players.map((p, i) => `<button type="button" data-et="look:${i}" class="${i === vi ? 'on' : ''}" aria-pressed="${i === vi}"><i style="background:${seats[i].color}"></i><b>${esc(p.name)}</b>${i === G.cur && !G.over ? '<em>joue</em>' : ''}<span class="et-stars" aria-label="${p.stars} étoiles sur ${G.opts.stars}">${Array.from({ length: Math.max(G.opts.stars, p.stars) }, (_, k) => star(k < p.stars, 18)).join('')}</span>${ren(X.renown(p))}${spice(p.spice, 20)}</button>`).join('')}</div>`;
  }
  function trackHTML(my) {
    const S = G.opts.seuils, pick1 = my && G.pending && G.pending.t === 'perk';
    const perk = (id, i) => { const k = X.PERK[id]; return pick1 ? `<button type="button" class="et-perk can" data-et="perk:${i}"><b>${esc(k.name)}</b><span>${esc(k.txt)}</span></button>` : `<div class="et-perk"><b>${esc(k.name)}</b><span>${esc(k.txt)}</span></div>`; };
    const bonus = t => { const b = G.tbonus[t]; return b ? b.by == null ? `<span>Premier arrivé : ${esc(X.TBONUS[b.id].txt)}</span>` : `<span><u style="background:${seats[b.by].color}"></u> bonus pris</span>` : ''; };
    return `<section class="panel et-tr"><h3>Piste de renommée</h3><div class="et-track">${Array.from({ length: G.opts.track + 1 }, (_, v) => { const t = S.indexOf(v), who = G.players.map((p, k) => p.ren === v ? `<i style="background:${seats[k].color}" title="${esc(p.name)} : ${v}"></i>` : '').join(''); return t < 0 ? `<div><em>${v}</em>${who}</div>` : `<div class="st" title="Étoile pour chaque joueur qui atteint cette case"><em>${v}</em>${star(true, 20)}${bonus(t)}${who}</div>`; }).join('')}</div>
      <details class="et-perks" ${pick1 || perksOpen ? 'open' : ''}><summary>Distinctions disponibles : une à choisir à votre 1<sup>re</sup> et à votre 2<sup>e</sup> étoile</summary><div class="et-pgrid">${G.perks.map(perk).join('') || '<span class="mute small">Toutes prises.</span>'}</div></details></section>`;
  }
  function gameHTML() {
    const my = mine(), hum = seats.findIndex(s => !s.bot), vi = look != null ? look : my ? G.cur : G.over ? G.winner : hum >= 0 ? hum : G.cur, p = G.players[vi], self = my && vi === G.cur, [t, d, b] = guide(), th = X.seuil(G, p), rn = X.renown(p);
    return `<div class="et-game"><div class="et-bar" role="status"><div><h2>${t}</h2><p>${d}</p></div><div class="row">${b}</div></div>
      ${playersHTML(vi)}${trackHTML(my)}
      <div class="et-cols"><section class="panel et-market"><div>${smallHTML(my)}</div><div class="et-two"><div>${riverHTML(3, my)}</div><div>${patchesHTML(my)}</div></div><div>${riverHTML(2, my)}</div><div>${riverHTML(1, my)}</div></section>
      <section class="panel et-board"><div class="et-bh"><h3>${p.name === 'Vous' ? 'Votre cuisine' : `Cuisine de ${esc(p.name)}`}</h3><span class="mute small">Manche ${G.turn}</span></div>
        <div class="et-ways"><div title="Prochaine case étoile de la piste"><span>Renommée</span><b>${rn}${th != null ? ` / ${th}` : ''}</b><i style="width:${th != null ? Math.min(100, rn / th * 100) : 100}%"></i></div><div title="Secteurs complets de la roue (2 patchs)"><span>Secteurs complets</span><b>${p.wstar ? 'étoile prise' : `${X.nFull(p)} / ${G.opts.wheelStar}`}</b><i style="width:${p.wstar ? 100 : X.nFull(p) / G.opts.wheelStar * 100}%"></i></div><div title="Étoiles gagnées avec une recette de niveau 3"><span>Recettes étoilées</span><b>${p.st.how.filter(h => h === 'recette').length}</b></div></div>
        ${p.perks.length ? `<ul class="et-mine">${p.perks.map(id => `<li title="${esc(X.PERK[id].txt)}">${star(true, 15)} <b>${esc(X.PERK[id].name)}</b> <span>${esc(X.PERK[id].txt)}</span></li>`).join('')}</ul>` : ''}${wheelHTML(p, vi, self)}${cookRow(p, self)}${menuHTML(p, self)}${postsHTML(p)}
        <details class="et-log" open><summary>Journal</summary><ol>${G.log.slice(-40).reverse().map(l => `<li><b style="--c:${seats[l.p].color}">${esc(G.players[l.p].name)}</b> ${esc(l.t)}</li>`).join('')}</ol></details></section></div>
      ${G.over ? overHTML() : ''}<p class="row"><button type="button" data-et="quit">Quitter la partie</button></p></div>`;
  }
  function overHTML() {
    return `<section class="panel et-over"><h2>Classement</h2><div class="et-scroll"><table><thead><tr><th>Restaurant</th><th>Étoiles</th><th>Renommée</th><th>Recettes</th><th>Rotations choisies</th><th>Par colonne</th><th>Par effet</th><th>Patchs déclenchés</th><th>Départs</th><th>Menus complets</th><th>Renommée des lignes</th><th>Étoiles gagnées</th></tr></thead><tbody>${G.rank.map(r => { const p = G.players[r.i], s = p.st; return `<tr><td>${esc(p.name)}</td><td>${p.stars}</td><td>${r.ren}</td><td>${s.cook}</td><td>${s.turn}</td><td>${s.col}</td><td>${s.fx}</td><td>${s.trig}</td><td>${s.gone}</td><td>${s.full}</td><td>${s.lines}</td><td>${s.starAt.map((m, k) => `${{ piste: 'piste', recette: 'recette', roue: 'roue', menu: 'menu' }[s.how[k]]} (manche ${m})`).join(', ') || '–'}</td></tr>`; }).join('')}</tbody></table></div></section>`;
  }

  /* ---------- Règles et catalogue ---------- */
  function rulesHTML() {
    const D = X.DEF;
    return `<article class="panel et-rules"><h2>La Course aux Étoiles</h2><p class="lead">Faites tourner votre cuisine et soyez le premier à décrocher <b>3 étoiles</b>. Chaque recette immobilise des cuisiniers sur votre roue ; ils ne reviennent que lorsque la roue les fait sortir.</p>
      <h3>Mise en place</h3><p>Chaque joueur reçoit une roue de 6 secteurs vide, et 3 cuisiniers : un commis ${toque(1, 20)}, un demi-chef ${toque(2, 20)} et un chef de partie ${toque(3, 20)}. Les pions évoluent ainsi : ${[1, 2, 3, 4, 5].map(g => `${toque(g, 20)} ${X.GRADES[g].toLowerCase()}`).join(', ')}. Le premier joueur commence avec 1 épice. Les suivants commencent avec 1 renommée et 2, 4 puis 6 épices. Au centre : 4 recettes de niveau 1, 3 de niveau 2, 2 de niveau 3, 4 petites cartes et 2 patchs de chaque métal.</p>
      <h3>À votre tour</h3><ol><li><b>Prenez une petite carte</b> et posez-la sur son poste. Le bonus dépend du nombre de cartes sur ce poste.
        <div class="et-scroll"><table><thead><tr><th>Rang</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr></thead><tbody><tr><td>Embauche</td>${[1, 2, 3, 4, 5].map(g => `<td>${toque(g, 24)}</td>`).join('')}</tr><tr><td>Épices</td>${[1, 2, 3, 4, 5].map(g => `<td>${spice(g, 24)}</td>`).join('')}</tr><tr><td>Technique</td><td>bronze</td><td>bronze</td><td>argent</td><td>argent</td><td>or</td></tr></tbody></table></div>
        Quand une colonne est complète (une carte sur chacun des trois postes), votre roue tourne. Chaque embauche ajoute un pion à votre brigade, de plus en plus expérimenté. Le Chef invité se pose sur le poste de votre choix, avec le bonus du rang inférieur. Au-delà de 5 cartes, vous gagnez le bonus du rang 5 et défaussez la carte.</li>
        <li><b>Cuisinez une recette</b> ou <b>tournez votre roue</b>.</li></ol>
      <h3>Cuisiner</h3><ul><li>Chaque poste de la recette indique un niveau et un secteur. ${toque(3, 20)}${clock(4)} : un chef de partie, placé sur le secteur 4, sera libre après 4 rotations.</li><li>Un cuisinier plus gradé va plus vite : <b>1 secteur de moins par niveau en trop</b> (secteur 1 au minimum).</li><li>Un cuisinier ne peut pas prendre un poste d’un niveau supérieur au sien.</li><li><b>Montée de niveau :</b> certaines recettes et certains patchs font gagner un ou plusieurs niveaux à <b>un seul</b> de vos cuisiniers disponibles, jamais à ceux qui sont sur la roue. Le niveau 5 est le maximum.</li><li>Les recettes de niveau 2 demandent des tags dans votre menu. Une fois par tour, vous pouvez remplacer <b>un seul</b> tag manquant par <b>1 épice</b>. Certaines recettes de niveau 2 et 3 demandent d’avoir déjà 1 étoile ${star(true, 18)}, ce qui ne se remplace pas.</li><li>La première recette se pose dans la colonne de gauche du menu ; les suivantes touchent une recette par un côté.</li><li>${outIco(1, 20)} Un cuisinier entouré de rouge ne va pas sur la roue : il <b>quitte votre brigade</b> définitivement.</li><li>Recette posée sur la 9<sup>e</sup> case : gagnez ${D.menuBonus} renommées, puis retirez une rangée ou une colonne entière de votre choix. Vous continuez à cuisiner dans les cases libérées. Les effets permanents des recettes retirées sont perdus, pas la renommée ni les étoiles.</li></ul>
      <h3>Tourner la roue</h3><p>Tout avance d’un secteur : les cuisiniers et les patchs. Les cuisiniers du secteur 1 sortent et redeviennent disponibles, et les patchs de ce secteur donnent leur bonus. Le secteur repart ensuite en position 6 avec ses patchs.</p><p>Les effets <i class="et-k rd">Sortie</i> de votre menu sont permanents. Ils regardent seulement ce qui se trouve sur le secteur que la rotation fait sortir, par exemple « quand un commis sort ». Avancer ou éjecter un cuisinier par un effet ne les déclenche pas.</p>
      <h3>Les patchs</h3><p>Posez chaque patch sur le secteur de votre choix, deux au maximum par secteur. Un patch ne donne rien à la pose : il donne son bonus chaque fois que son secteur passe la sortie. Certaines recettes comptent vos <b>secteurs complets</b> (2 patchs), d’autres vos secteurs avec <b>au moins 1 patch</b>.</p>
      <h3>Les lignes du menu</h3><p>Quand vous complétez une rangée ou une colonne de votre menu, comptez <b>tous les tags</b> de ses 3 recettes, puis gagnez aussitôt :</p><ul><li><b>${D.lineSame} renommées</b> si elle contient 3 tags identiques ;</li><li><b>${D.lineDiff} renommées</b> si elle contient les 4 tags différents.</li></ul><p>Les deux gains se cumulent. Une recette qui porte à elle seule 3 tags identiques suffit donc, mais seulement quand sa ligne est complète. Le Joker compte comme le tag de votre choix. Une recette peut compléter deux lignes à la fois.</p>
      <h3>Les tags</h3><ul><li>${tag('P', 19)} <b>Entrée</b> : fait grandir la brigade (embauches, promotions).</li><li>${tag('M', 19)} <b>Plat</b> : rapporte de la renommée, mais cuit longtemps.</li><li>${tag('S', 19)} <b>Dessert</b> : fait avancer la roue.</li><li>${tag('C', 19)} <b>Boisson</b> : donne des épices et des patchs.</li></ul><p>Ils servent aussi de prérequis aux recettes de niveau 2 et de condition à plusieurs recettes étoilées.</p>
      <h3>Les trois façons de gagner une étoile ${star(true, 20)}</h3><ol><li><b>La piste de renommée.</b> Tous les pions avancent sur la même piste ${ren('')} et ne reculent jamais. Elle s’arrête à la case ${D.track}. Chaque joueur gagne une étoile en atteignant la case <b>${D.seuils[0]}</b>, puis une autre à la case <b>${D.seuils[1]}</b>. Un bonus est tiré au sort sur chacune en début de partie, pour le premier joueur qui l’atteint. La renommée est rare : elle vient des lignes de menu, des Plats, de la plupart des recettes de niveau 2 et de certains patchs.</li><li><b>Une recette de niveau 3.</b> Chacune rapporte une étoile, si sa condition est remplie au moment de la cuisiner.</li><li><b>Une roue bien équipée.</b> Gagnez une étoile, une seule fois par partie, quand ${D.wheelStar} secteurs de votre roue sont complets (2 patchs).</li></ol><p>Vous pouvez gagner plusieurs étoiles de la même façon, sauf celle de la roue.</p>
      <h3>Les distinctions</h3><p>À votre première et à votre deuxième étoile, choisissez une distinction parmi celles visibles. Il y en a toujours une de plus que de joueurs : remplacez aussitôt celle qui est prise.</p><ul>${X.PERKS.map(k => `<li><b>${esc(k.name)}</b> : ${esc(k.txt)}</li>`).join('')}</ul><p>Certaines recettes donnent aussi un bonus en plus à qui a déjà 1 étoile.</p>
      <h3>Fin de partie</h3><p>La partie s’arrête net dès qu’un joueur obtient sa 3<sup>e</sup> étoile. Il l’emporte aussitôt.</p></article>`;
  }
  function cardsHTML() {
    const F = [['all', 'Toutes'], ['1', 'Niveau 1'], ['2', 'Niveau 2'], ['3', 'Étoilées'], ['p', 'Patchs']];
    return `<section class="panel"><h2>Cartes de La Course aux Étoiles</h2><div class="row" role="group" aria-label="Filtrer">${F.map(([k, l]) => `<button type="button" data-et="filter:${k}" class="${filter === k ? 'pri' : ''}" aria-pressed="${filter === k}">${l}${k !== 'all' ? ` (${k === 'p' ? X.PATCHES.length : X.CARDS.filter(c => String(c.lvl) === k).length})` : ''}</button>`).join('')}</div>
      ${filter !== 'p' ? `<div class="et-row wrap">${X.CARDS.filter(c => filter === 'all' || String(c.lvl) === filter).map(c => cardHTML(c.id)).join('')}</div>` : ''}
      ${filter === 'all' || filter === 'p' ? `<h3 style="margin-top:18px">Patchs</h3><div class="et-patches all">${X.PATCHES.map(q => `<div class="et-pl">${patchMark(q.id, 40)}<span><b style="color:${TC[q.tier]}">${X.TIERS[q.tier]}</b> · ${esc(patchFx(q.id))} <small class="mute">× ${q.nb}</small></span></div>`).join('')}</div>` : ''}</section>`;
  }

  /* ---------- Tutoriel ---------- */
  const me = () => G.players[0], isSmall = k => d => d[0] === 'small' && G.small[+d[1]] === k, is = (...k) => d => k.includes(d[0]);
  // Étape : titre, texte, zone mise en valeur, clics permis et condition de réussite (sans condition : bouton « Suivant »)
  const TUTO = [
    { t: 'Bienvenue en cuisine', x: () => 'Votre but : décrocher <b>3 étoiles</b> avant les autres. Pour cela, vous cuisinez des recettes qui occupent vos cuisiniers, et vous faites tourner la roue pour les libérer.' },
    { t: 'La roue', x: () => 'Voici votre roue, avec ses 6 secteurs. Un cuisinier posé sur le secteur 3 sera libre après 3 rotations. Le secteur 1 est le prochain à passer la <b>sortie</b>.', h: '.et-wheel' },
    { t: 'Votre brigade', x: () => `Vos cuisiniers disponibles attendent ici. Leur toque grandit avec leur expérience : ${[1, 2, 3, 4, 5].map(g => toque(g, 18)).join(' › ')}. L’hexagone indique vos épices.`, h: '.et-free' },
    { t: 'Lire une recette', x: () => `${toque(1, 20)}${clock(3)} signifie : un commis, posé sur le secteur 3. En bas, les tags ${tag('P', 18)}${tag('M', 18)}${tag('S', 18)}${tag('C', 18)} et la renommée ${ren(2)} que la recette apporte à votre menu.`, h: '.r1' },
    { t: 'Prenez une Candidature', x: () => 'Chaque tour commence par une petite carte. Prenez la <b>Candidature</b> : c’est votre première, elle donne donc un commis. La suivante donnerait un demi-chef, et la cinquième un chef.', h: '.et-small.emb', ok: isSmall('emb'), done: () => me().posts.emb > 0 },
    { t: 'Choisissez une recette', x: () => 'Cuisinez maintenant. Cliquez sur la <b>Salade niçoise</b> : elle demande deux commis pour trois rotations.', h: '.r1 .et-card:first-child', ok: d => d[0] === 'card' && d[1] === '1' && G.river[1][+d[2]] === 'a28', done: () => !!sel || me().st.cook > 0 },
    { t: 'Posez-la dans votre menu', x: () => 'Vos deux commis apparaissent en transparence sur la roue. Cliquez sur une case verte : la première recette va dans la colonne de gauche.', h: '.et-menu', ok: is('cell'), done: () => me().st.cook > 0 },
    { t: 'Au travail !', x: () => 'Vos deux commis sont bloqués sur le secteur 3. La recette, elle, est déjà dans votre menu : son tag et sa renommée comptent tout de suite.', h: '.et-wheel' },
    { t: 'Terminez votre tour', x: () => 'Cliquez sur <b>Fin du tour</b>. Le bot jouera ensuite le sien.', h: '.et-bar', ok: is('end'), done: () => G.turn > 1 && G.cur === 0 },
    { t: 'Prenez une carte Technique', x: () => 'Elle donne un <b>patch</b> pour améliorer votre roue : bronze aux rangs 1 et 2, argent aux rangs 3 et 4, or au rang 5.', h: '.et-small.tec', ok: isSmall('tec'), done: () => me().posts.tec > 0 },
    { t: 'Choisissez un patch', x: () => 'Prenez l’un des deux patchs de bronze visibles.', h: '.et-patches', ok: is('patch'), done: () => !!pick || X.nPatch(me()) > 0 },
    { t: 'Posez-le sur la roue', x: () => 'Posez-le où vous voulez : il donnera son bonus chaque fois que son secteur passera la sortie. Sur le <b>secteur 1</b>, il se déclenche dès la prochaine rotation.', h: '.et-wheel', ok: is('sector'), done: () => X.nPatch(me()) > 0 },
    { t: 'Tournez la roue', x: () => 'Au lieu de cuisiner, vous pouvez tourner la roue. Cliquez sur son centre, ou sur le bouton <b>Tourner la roue</b>.', h: '.et-bar', ok: is('turn'), done: () => me().st.turn > 0 },
    { t: 'Tout a avancé', x: () => G.pending ? 'Votre patch vient de se déclencher. Suivez le bandeau pour appliquer son bonus.' : 'Vos commis sont maintenant sur le secteur 2. Un patch qui passe la sortie donne son bonus, puis repart en position 6 : il reste sur votre roue toute la partie.', h: '.et-wheel', ok: d => !!G.pending && ['chef', 'sector', 'patch', 'skip'].includes(d[0]), wait: () => !!G.pending },
    { t: 'Terminez votre tour', x: () => 'Au prochain tour, vous complétez votre première colonne.', h: '.et-bar', ok: is('end'), done: () => G.turn > 2 && G.cur === 0 },
    { t: 'Complétez la colonne', x: () => 'Vous avez une carte Embauche et une carte Technique. Prenez une <b>Livraison d’épices</b> : avec une carte sur chacun des trois postes, votre roue tourne gratuitement.', h: '.et-small.epi', ok: isSmall('epi'), done: () => me().st.col > 0 },
    { t: 'Plus qu’une rotation', x: () => 'La roue a tourné gratuitement. Vos deux commis sont sur le secteur 1 : ils seront de nouveau disponibles à la prochaine rotation. Certaines recettes ont un effet <i class="et-k rd">Sortie</i>, qui se déclenche à ces moments-là : par exemple quand un commis sort, ou quand deux cuisiniers sortent ensemble.', h: '.et-wheel' },
    { t: 'Soigner son menu', x: () => `Complétez une rangée ou une colonne et comptez ses tags : <b>+${X.DEF.lineSame} renommées</b> pour 3 tags identiques, <b>+${X.DEF.lineDiff}</b> pour les 4 tags différents. Chaque tag a son style : ${tag('P', 17)} brigade, ${tag('M', 17)} renommée, ${tag('S', 17)} roue, ${tag('C', 17)} épices et patchs.`, h: '.et-menu' },
    { t: 'Étoile n° 1 : la piste', x: () => `Il y a trois façons de gagner une étoile. La première : avancer sur la piste commune. Il y a une étoile à la case <b>${X.DEF.seuils[0]}</b> et une autre à la case <b>${X.DEF.seuils[1]}</b>. Le premier à atteindre chacune gagne aussi le bonus affiché.`, h: '.et-tr' },
    { t: 'Étoile n° 2 : les recettes', x: () => 'Chaque recette de niveau 3 vaut une étoile. Vous devez remplir sa <b>condition</b> au moment de la cuisiner. Certaines demandent d’avoir déjà une étoile.', h: '.r3' },
    { t: 'Étoile n° 3 : la roue', x: () => `Une étoile vous attend quand <b>${X.DEF.wheelStar} secteurs</b> de votre roue sont complets, avec 2 patchs chacun. Vos trois compteurs sont affichés ici.`, h: '.et-ways' },
    { t: 'Les distinctions', x: () => 'À votre première et à votre deuxième étoile, vous choisissez un <b>pouvoir unique</b>. Premier arrivé, premier servi.', h: '.et-perks' },
    { t: 'Deux coups de pouce', x: () => `Un cuisinier plus expérimenté que demandé gagne 1 secteur par niveau en trop. Et s’il vous manque un seul tag pour une recette de niveau 2, vous pouvez le remplacer par ${spice(X.DEF.bypass, 20)}, une fois par tour.`, h: '.r2' },
    { t: 'À vous de jouer', x: () => 'Vous connaissez l’essentiel. La partie continue librement : cuisinez, tournez, et décrochez vos trois étoiles !', last: true },
  ];
  let tuto = -1;
  function startTuto() {
    clearTimeout(timer); seats = [{ bot: false, color: '#2b2b2b', label: 'Vous' }, { bot: true, color: '#f4f1ea', label: 'Bot' }];
    let s = 1; do { G = X.newGame(['Vous', 'Bot'], {}, s++); } while (G.start !== 0);
    const put1 = (L, ids) => { const all = G.river[L].concat(G.deck[L]).filter(id => !ids.includes(id)); G.river[L] = ids; G.deck[L] = all; };
    put1(1, ['a28', 'a56', 'a16', 'a5']); put1(2, ['b5', 'b60', 'b33']); put1(3, ['c5', 'c2']);
    const sm = G.small.concat(G.smallDeck), take = k => { sm.splice(sm.indexOf(k), 1); return k; };
    G.small = ['emb', 'tec', 'epi', 'tec'].map(take); const top = ['epi', 'tec', 'emb', 'epi', 'tec', 'epi'].map(take); G.smallDeck = sm.concat(top);
    const pq = G.patches[1].concat(G.pdeck[1]), tp = k => { pq.splice(pq.indexOf(k), 1); return k; }; G.patches[1] = ['q2', 'q1'].map(tp); G.pdeck[1] = pq;
    undo = []; sel = joker = pick = look = null; tuto = 0; ETUI.refresh(); scrollTo(0, 0);
  }
  function tutoEnd() { tuto = -1; const b = document.getElementById('tutoBubble'); if (b) b.hidden = true; document.querySelectorAll('.tuto-hl').forEach(e => e.classList.remove('tuto-hl')); save(); }
  function tutoEnd0() { const keep = G; G = null; tuto = -1; const b = document.getElementById('tutoBubble'); if (b) b.hidden = true; G = keep; } // quitte sans enregistrer la partie du tutoriel
  function tutoSync() {
    if (tuto < 0) return; const from = tuto; while (TUTO[tuto].done && TUTO[tuto].done()) tuto++;
    const s = TUTO[tuto]; let b = document.getElementById('tutoBubble'); if (!b) { b = document.createElement('div'); b.id = 'tutoBubble'; b.setAttribute('role', 'dialog'); document.body.appendChild(b); }
    const el = s.h && root ? root.querySelector(s.h) : null, idle = G.cur !== 0;
    put(b, `<div class="tb-roll"></div><div class="tb-body"><div class="tb-head">${window.SKIN && SKIN.guide || ''}<div><span class="tb-who" style="margin:0">La cheffe · ${tuto + 1} / ${TUTO.length}</span><b>${s.t}</b></div></div><p>${idle && s.done ? 'Le bot joue son tour…' : s.x()}</p>
      <div class="tb-btns"><button type="button" class="ghost" data-et="tutoquit">${s.last ? '' : 'Quitter le tutoriel'}</button>${s.done || s.wait && s.wait() ? '' : `<button type="button" class="pri" data-et="tutonext">${s.last ? 'Continuer la partie' : 'Suivant'}</button>`}</div></div><div class="tb-roll"></div>`);
    b.hidden = false; const right = el && el.closest('.et-board') && innerWidth > 1060; b.style.left = right ? '18px' : 'auto'; b.style.right = right ? 'auto' : '18px';
    if (el) { el.classList.add('tuto-hl'); if (from !== tuto || tutoSync.seen !== tuto) { const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - (innerWidth < 1061 ? 250 : 20)) scrollTo({ top: Math.max(0, r.top + scrollY - 110), behavior: 'smooth' }); } }
    tutoSync.seen = tuto;
  }
  function tutoBlocks(d) { if (tuto < 0 || ['look', 'quit', 'filter'].includes(d[0])) return false; const s = TUTO[tuto]; return !(s.ok && s.ok(d)); }

  /* ---------- Cycle de jeu ---------- */
  function save() { if (tuto >= 0) return; try { if (G && !G.over) localStorage.setItem(KEY, JSON.stringify({ G, seats })); else localStorage.removeItem(KEY); } catch (e) { } }
  function saved() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.G && s.G.v === 22 && s.G.players.every(p => p.menu.every(id => !id || X.CARD[id])) ? s : null; } catch (e) { return null; } }
  function paint() { if (root && G) { const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.et : null; put(root, gameHTML()); spin = false; if (f) { const n = [...root.querySelectorAll('[data-et]')].find(e => e.dataset.et === f); if (n) n.focus({ preventScroll: true }); } tutoSync(); } }
  function put(el, html) { const r = document.createRange(); r.selectNodeContents(el); el.replaceChildren(r.createContextualFragment(html)); } // sans le filtre de vocabulaire de skins.js
  const rots = () => { const s = G.players[G.cur].st; return s.turn + s.col + s.fx; };
  function go(a) {
    const c = G.cur, before = rots(), ok = X.act(G, a); if (!ok) return false;
    if (G.cur === c && rots() > before) spin = true; sel = null; joker = null; pick = null; return true;
  }
  function human(a) { const snap = JSON.stringify(G); if (!go(a)) return; if (a.type === 'end') { undo = []; look = null; } else undo.push(snap); save(); paint(); const c = G.pending && G.pending.t === 'perk' && root && root.querySelector('.et-perk.can'); if (c) c.closest('.et-tr').scrollIntoView({ block: 'center', behavior: 'smooth' }); bots(); }
  function bots() {
    clearTimeout(timer); if (!G || G.over || !seats[G.cur].bot) return;
    timer = setTimeout(() => { if (!G || G.over || !seats[G.cur].bot) return; const c = G.cur, before = rots(); X.botStep(G); if (c === G.cur && rots() > before) spin = true; if (G.phase === 'end' && seats[G.cur].bot) { const q = G.cur; paint(); timer = setTimeout(() => { if (G && G.cur === q && G.phase === 'end') X.botStep(G); save(); paint(); bots(); }, speed * .6); return; } save(); paint(); bots(); }, speed);
  }
  function start(list) { seats = list; G = X.newGame(list.map(s => s.label)); undo = []; sel = joker = pick = look = null; save(); }
  function cycle(slot) { // change le cuisinier d'un poste de la recette choisie, parmi ceux d'un niveau suffisant
    const p = G.players[G.cur], a = sel.assign, S = X.CARD[G.river[sel.L][sel.i]].slots, min = S[slot].g, free = p.cooks.map((c, i) => [c, i]).filter(([c]) => !c.pos && c.g >= min), gr = [...new Set(free.map(([c]) => c.g))].sort(), cur = p.cooks[a[slot]].g;
    for (let k = 1; k < gr.length; k++) { const next = gr[(gr.indexOf(cur) + k) % gr.length], spare = free.find(([c, i]) => c.g === next && !a.includes(i));
      if (spare) { a[slot] = spare[1]; return; }
      const o = a.findIndex((i, q) => q !== slot && p.cooks[i].g === next && cur >= S[q].g); if (o >= 0) { [a[o], a[slot]] = [a[slot], a[o]]; return; } }
  }
  function onClick(e) {
    const el = e.target.closest('[data-et]'); if (!el || el.disabled) return; const [k, a, b] = el.dataset.et.split(':');
    if (k === 'version') { version = a; try { localStorage.setItem(VKEY, a); } catch (x) { } return ETUI.refresh(); }
    if (k === 'resume') { const s = saved(); if (s) { G = s.G; seats = s.seats; undo = []; sel = joker = pick = look = null; ETUI.refresh(); bots(); } return; }
    if (k === 'tuto') return startTuto();
    if (k === 'tutoquit') { tutoEnd(); return; }
    if (k === 'tutonext') { if (TUTO[tuto].last) tutoEnd(); else { tuto++; paint(); } return; }
    if (k === 'filter') { filter = a; return ETUI.refresh(); }
    if (!G) return;
    if (k === 'look') { look = look === +a ? null : +a; return paint(); }
    if (k === 'quit') { clearTimeout(timer); save(); if (tuto >= 0) tutoEnd0(); G = null; return ETUI.refresh(); }
    if (k === 'replay') { start(seats); ETUI.refresh(); return bots(); }
    if (!mine()) return;
    if (tutoBlocks([k, a, b])) return toast(TUTO[tuto].ok ? 'Suivez l’étape indiquée par la cheffe.' : 'Cliquez d’abord sur « Suivant ».');
    if (k === 'undo') { if (undo.length) { G = JSON.parse(undo.pop()); sel = joker = pick = null; save(); paint(); } return; }
    if (k === 'small') { if (G.small[+a] === 'joker') { joker = +a; return paint(); } return human({ type: 'small', i: +a }); }
    if (k === 'joker') return human({ type: 'small', i: joker, post: a });
    if (k === 'nojoker') { joker = null; return paint(); }
    if (k === 'card') { const L = +a, i = +b; if (sel && sel.L === L && sel.i === i) sel = null; else { const r = X.canCook(G, G.players[G.cur], G.river[L][i]); sel = { L, i, assign: r.assign ? r.assign.slice() : null }; } look = null; if (G.phase !== 'main') { const n = sel && X.CARD[G.river[L][i]].name; sel = null; return toast(n ? 'Prenez d’abord une petite carte.' : ''); } return paint(); }
    if (k === 'slot') { cycle(+a); return paint(); }
    if (k === 'cell') return human({ type: 'cook', L: sel.L, i: sel.i, cell: +a, assign: sel.assign });
    if (k === 'unsel') { sel = null; return paint(); }
    if (k === 'swap') return human({ type: 'swap', L: sel.L, i: sel.i });
    if (k === 'patch') { pick = { tier: +a, i: +b }; look = null; return paint(); }
    if (k === 'sector') return human({ type: 'patch', tier: pick.tier, i: pick.i, s: +a });
    if (k === 'chef') return human({ type: G.pending.t, c: +a });
    if (k === 'perk') return human({ type: 'perk', i: +a });
    if (k === 'line') return human({ type: 'line', l: +a });
    if (k === 'post') return human({ type: 'post', post: a });
    if (k === 'turn' || k === 'end' || k === 'skip') return human({ type: k });
  }
  function toast(m) { const t = document.getElementById('toast'); if (!t || !m) return; t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600); }
  document.addEventListener('click', onClick);
  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.et-perks') && !(G && G.pending && G.pending.t === 'perk')) perksOpen = e.target.open; }, true);
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-et]')) { e.preventDefault(); onClick(e); } });

  const ETUI = window.ETUI = {
    on: () => version === 'etoiles', playing: () => version === 'etoiles' && !!G, refresh() { },
    start(list) { start(list); bots(); },
    leave() { clearTimeout(timer); save(); if (tuto >= 0) tutoEnd0(); G = null; },
    // Choix de la version, en haut de la boîte de l'accueil
    picker() {
      const V = [['saveurs', 'La Roue des Saveurs', 'Vos toques gagnent des niveaux sur la roue. Le plus de points l’emporte.', 'img/cuisine/samsara.svg'], ['etoiles', 'La Course aux Étoiles', 'Vos cuisiniers sont bloqués sur la roue. Le premier à 3 étoiles l’emporte.', null]];
      return `<div class="et-versions" role="radiogroup" aria-label="Version du jeu">${V.map(([k, n, d, im]) => `<button type="button" role="radio" aria-checked="${version === k}" class="${version === k ? 'on' : ''}" data-et="version:${k}">${im ? `<img src="${im}" width="40" height="40" alt="">` : star(true, 40)}<span><b>${n}</b>${k === 'etoiles' ? ' <em>prototype</em>' : ''}<small>${d}</small></span></button>`).join('')}</div>`;
    },
    homeHTML(seatsHTML) {
      const s = saved();
      return `<section class="home"><div class="et-logo" aria-hidden="true">${star(true, 44)}${star(true, 52)}${star(true, 64)}</div><h1 class="logo">La Course aux Étoiles</h1>
        <p class="lead">Placez vos cuisiniers sur la roue, patientez jusqu’à leur sortie, et décrochez trois étoiles avant les autres.</p><p class="credits">Un jeu de <b>Régis Crosnier &amp; Matthieu Verdier</b> · 2 à 4 joueurs · prototype en français</p>
        <div class="home-box">${ETUI.picker()}<p class="small mute" style="margin:0">Joueurs autour de cet écran</p>${seatsHTML}
        <div class="play-row"><button type="button" class="big" id="startLocal">Nouvelle partie</button>${s ? `<button type="button" class="big alt" data-et="resume">Reprendre (manche ${s.G.turn})</button>` : ''}</div>
        <button type="button" class="tutoBtn" data-et="tuto">🎓 Tutoriel : apprendre à jouer</button>
        <div class="home-links"><a href="#regles">Règles</a><a href="#cartes">Cartes</a></div></div></section>`;
    },
    render(app, view, seatsHTML) { root = app; put(app, view === 'cartes' ? cardsHTML() : view === 'regles' ? rulesHTML() : G ? gameHTML() : ETUI.homeHTML(seatsHTML)); if (view !== 'jouer') { root = null; const b = document.getElementById('tutoBubble'); if (b && tuto >= 0) b.hidden = true; } else if (G) tutoSync(); },
    _state: () => G, _set: f => { f(G); paint(); },
  };

  /* ---------- Illustrations des recettes étoilées ---------- */
  const H = window.CUI_H;
  if (H) {
    const { G: g, st, wall, cloth, wood, slate, plate, bowl, fill, pot, herb, steam, dots, wineg, flute, champTower, lobster, lemon, roast, chicken, layers, sky, cutlery, GRN, TOM, GOLD, RED, CHO, W } = H;
    window.SCENES_cuisine_etoiles = {
      c1: () => wall('M') + slate() + plate(93, g + 6, 42) + `<ellipse cx="93" cy="${g - 1}" rx="24" ry="10" fill="#4a1f16" ${st}/><ellipse cx="93" cy="${g - 4}" rx="18" ry="5" fill="#7a3524"/><circle cx="93" cy="${g - 6}" r="6" fill="#e8c08a" ${st}/>` + dots(93, g + 5, ['#2b1410'], 8, 34) + herb(112, g - 4, .8) + wineg(150),
      c2: () => wall('P') + cloth(GOLD) + plate(93, g + 6, 38) + `<path d="M72 ${g + 3}v-22q21-9 42 0v22z" fill="#dba04e" ${st}/><path d="M72 ${g - 4}h42M72 ${g - 11}h42" stroke="#a86b1f"/><ellipse cx="93" cy="${g - 20}" rx="21" ry="5" fill="#f6ecd0" ${st}/>` + dots(93, g - 21, ['#8a5a3a', GRN, '#e7a3a0'], 8, 12) + `<ellipse cx="124" cy="${g - 2}" rx="13" ry="5" fill="#dba04e" ${st} transform="rotate(-30 124 ${g - 2})"/>`,
      c3: () => wall('S') + cloth('#c4512d') + plate(93, g + 7, 32) + `<rect x="73" y="${g - 14}" width="40" height="20" rx="2" fill="${W}" ${st}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${78 + i * 7.500} ${g - 13}v18" stroke="#cfc6b2"/>`).join('')}<path d="M71 ${g - 14}q-3-18 10-21q12-6 24 0q13 3 10 21z" fill="#efb95c" ${st}/><path d="M77 ${g - 27}q16-9 32 0" fill="none" stroke="#b9772a" stroke-width="1.500"/>` + steam(93, g - 40, 2) + H.bottle(146, '#8a4a1a'),
      c4: () => wall('M') + wood() + pot(93, g + 6, 32, '#8a5a2c') + `<circle cx="93" cy="${g - 26}" r="17" fill="#f3e3b8" opacity=".92" ${st}/><path d="M82 ${g - 22}q11-14 22 0" fill="#e0b878" stroke="#a86b1f"/><path d="M89 ${g - 42}h8l-2-4h-4z" fill="#a86b1f"/>` + steam(130, g - 14),
      c5: () => wall('S') + slate() + plate(93, g + 7, 40) + layers(93, [CHO, '#e8c98a', '#5a2a1a', '#e8c98a', '#7a4a2e', '#3a1a10'], g + 3, 28, 26) + `<path d="M75 ${g - 24}h12l2-4 2 8 2-4h10" fill="none" stroke="${GOLD}" stroke-width="1.600"/>`,
      c6: () => wall('C') + cloth(H.WIN) + [40, 66, 92].map((x, i) => wineg(x, g + 6, ['#f1dc8a', '#e59aa0', H.WIN][i])).join('') + plate(138, g + 5, 28) + H.cheese(138, g + 1) + herb(152, g, .8),
      c7: () => wall('P') + slate() + `<ellipse cx="93" cy="${g + 7}" rx="58" ry="10" fill="#d9d5cc" ${st}/>` + lobster(90, g - 2) + lemon(50, g + 5) + lemon(134, g + 5) + [60, 72, 110, 122].map(x => `<ellipse cx="${x}" cy="${g + 8}" rx="5" ry="2.500" fill="${W}" stroke="${TOM}"/>`).join(''),
      c8: () => sky() + cloth(GOLD) + `<path d="M56 ${g + 4}h74v-8H56zM66 ${g - 4}h54v-9H66zM76 ${g - 13}h34v-9H76z" fill="#f6ecd0" ${st}/><path d="M86 ${g - 22}v-12h14v12M84 ${g - 34}l9-9 9 9z" fill="#e8b45a" ${st}/>` + dots(93, g, [RED, GRN], 10, 34) + flute(36) + flute(150) + chicken(160, g + 4).replace(/M138/g, 'M138'),
      c9: () => wall('M') + slate() + plate(93, g + 6, 42) + `<rect x="74" y="${g - 8}" width="38" height="12" rx="5" fill="#7a2f1c" ${st}/><rect x="78" y="${g - 14}" width="30" height="7" rx="3" fill="#e8b48a" ${st}/>` + [-7, 0, 7].map(d => `<circle cx="${93 + d}" cy="${g - 16}" r="3.200" fill="#2b2420" stroke="#6a5a50"/>`).join('') + `<path d="M64 ${g + 6}q29 8 58 0" stroke="#4a1f16" stroke-width="3" fill="none"/>` + wineg(150),
      c10: () => wall('S') + cloth('#2b5aa8') + plate(93, g + 6, 42) + `<path d="M62 ${g + 3}q-4-18 12-20q6-10 18-6q12-8 20 4q18 2 12 22z" fill="${W}" ${st}/>${[70, 84, 98, 112].map(x => `<path d="M${x} ${g - 14}q5-8 10 0" fill="none" stroke="#d99a4a" stroke-width="2"/>`).join('')}<path d="M88 ${g - 24}q-4-9 4-16q2 7 6 5q3 6-2 11z" fill="#4d86d6" opacity=".85"/>`,
      c11: () => wall('P') + cloth(GRN) + plate(93, g + 7, 38) + bowl(93, g + 5, 28) + fill(93, g - 5, 25, '#e0ac4a') + [-14, -5, 5, 14].map((d, i) => `<path d="M${93 + d - 5} ${g - 5 + i % 2}q5-3 10 0" stroke="#f6e3a8" stroke-width="2" fill="none"/>`).join('') + herb(93, g - 5, .6) + cutlery(93),
      c12: () => sky() + cloth(GOLD) + champTower(88),
    };
  }
})();
