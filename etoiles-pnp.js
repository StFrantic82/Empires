/* La Course aux Étoiles — règles illustrées et Print & Play, construits à partir des données du moteur (toujours à jour).
   Utilise les petits dessins de etoiles.js (ETUI.kit). Appelé par ETUI.render pour les vues « regles » et « imprimer ». */
(function () {
  'use strict';
  const X = window.Etoiles, D = X.DEF, K = window.ETUI.kit, { esc, toque, spice, star, ren, tag, tags, clock, patchG, patchMark, patchFx, shp, jarG, hexP, metal, metalG, cardHTML, rich } = K;
  const TC = K.TC, r5 = [1, 2, 3, 4, 5], pl = (n, s) => n > 1 ? s + 's' : s, cap = s => s[0].toUpperCase() + s.slice(1);
  const ang = k => (-60 + (6 - k) * 60) * Math.PI / 180, pt = (r, a) => [r * Math.cos(a), r * Math.sin(a)].map(v => +v.toFixed(2));
  const PDF = 'https://stfrantic82.github.io/Empires/';

  /* ---------- Dessins ---------- */
  // Disque de la roue : 6 secteurs, 2 emplacements de patch par secteur. o.cooks = [[niveau, secteur]], o.patches = { secteur: [ids] }
  function disc(R, o = {}) {
    let s = ''; const pr = R * .8, pa = .2 * 75 / R * (R / 75);
    for (let k = 1; k <= 6; k++) {
      const a = ang(k), d = Math.PI / 6, [x1, y1] = pt(R, a - d), [x2, y2] = pt(R, a + d), P = (o.patches || {})[k] || [], C = (o.cooks || []).filter(c => c[1] === k);
      s += `<path d="M0 0L${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}Z" fill="${k % 2 ? '#fbf4e4' : '#f1e3c6'}" stroke="#c9ad7c" stroke-width="${R / 90}"/>`;
      for (let j = 0; j < 2; j++) { const [x, y] = pt(pr, a + (j ? pa : -pa)); s += P[j] ? `<g transform="translate(${x} ${y}) scale(${R / 100})">${patchG(P[j])}</g>` : `<path transform="translate(${x} ${y})" d="${hexP(R * .15)}" fill="none" stroke="#b79a68" stroke-width="${R / 180}" stroke-dasharray="${R / 40} ${R / 50}"/>`; }
      C.forEach((c, j) => { const z = R / 75, [x, y] = pt(R * .46, a + (j - (C.length - 1) / 2) * .5); s += `<g transform="translate(${x - 10 * z * .85} ${y - 11 * z * .85}) scale(${z * .85})">${shp(c[0])}</g>`; });
    }
    return s + `<circle r="${R}" fill="none" stroke="#7a5a34" stroke-width="${R / 37}"/><circle r="${R * .16}" fill="#f4e8cf" stroke="#7a5a34" stroke-width="${R / 75}"/>`;
  }
  const nums = (R, sz) => [1, 2, 3, 4, 5, 6].map(k => { const [x, y] = pt(R, ang(k)); return `<text x="${x}" y="${y + sz * .35}" text-anchor="middle" font-size="${sz}" font-weight="700" fill="#7a5a34">${k}</text>`; }).join('');
  const exit = (R, z) => `<path d="M0 ${-R}V${-R - 6 * z}" stroke="#8e2a1e" stroke-width="${2.2 * z}"/><path d="M${-4 * z} ${-R - 5 * z}L0 ${-R - 11 * z} ${4 * z} ${-R - 5 * z}Z" fill="#8e2a1e"/><text x="${6 * z}" y="${-R - 5 * z}" font-size="${5.5 * z}" font-weight="700" fill="#8e2a1e">Sortie</text>`;
  const figWheel = (o, w = 210) => `<svg class="et-figw" width="${w}" viewBox="-92 -98 184 188" role="img" aria-label="${esc(o.label || 'Roue')}">${disc(75, o)}${nums(84, 9)}${exit(78, 1.300)}</svg>`;
  const hex = (n, w) => spice(n, w);

  /* ---------- Règles ---------- */
  const fig = (inner, capt) => `<figure class="et-fig">${inner}${capt ? `<figcaption>${capt}</figcaption>` : ''}</figure>`;
  function ranks() {
    return `<div class="et-scroll"><table class="et-rk"><thead><tr><th>Rang de la carte</th>${r5.map(r => `<th>${r}</th>`).join('')}</tr></thead><tbody><tr><td>Embauche</td>${r5.map(g => `<td>${toque(X.tierAt(g), 24)}</td>`).join('')}</tr><tr><td>Épices</td>${r5.map(g => `<td>${spice(X.tierAt(g), 24)}</td>`).join('')}</tr><tr><td>Technique</td>${r5.map(g => `<td>${medal(X.tierAt(g), 22)}</td>`).join('')}</tr></tbody></table></div>`;
  }
  const medal = (t, w) => metal(t, w + 2);
  const mini = (ids, gain, t) => `<div class="et-line"><div>${ids.map(id => { const c = X.CARD[id]; return `<span><b>${esc(c.name)}</b><i>${tags(c.t, 18) || '<small>sans tag</small>'}</i></span>`; }).join('')}</div><p><b>${gain}</b> ${t}</p></div>`;
  const GLO = () => [
    [spice(1, 22), 'Épices', 'Prenez ce nombre d’épices dans la réserve.'],
    [toque(1, 22), 'Embauchez', 'Prenez dans la réserve un cuisinier du type indiqué. Il est disponible tout de suite.'],
    [toque(2, 22), 'Améliorez un cuisinier', `Remplacez un seul de vos cuisiniers, disponible ou sur la roue, par un cuisinier plus expérimenté : 1 niveau fait passer de commis à sous-chef, ou de sous-chef à chef ; 2 niveaux, de commis à chef. Sur la roue, il reste sur le même secteur.`],
    [patchMark('q5', 24), 'Avancez un cuisinier de X secteurs', 'Choisissez un seul cuisinier sur votre roue et rapprochez-le de la sortie. S’il dépasse le secteur 1, il redevient disponible, et les secteurs en trop sont perdus. Les patchs ne bougent pas.'],
    [patchMark('r2', 24), 'Éjectez un cuisinier', 'Retirez de la roue un cuisinier de votre choix, sur n’importe quel secteur. Il redevient disponible.'],
    [medal(1, 22), '1 patch', 'Prenez un patch visible de ce métal, ou d’un métal inférieur, et posez-le sur votre roue. Remplacez-le aussitôt au centre. Si ce métal est épuisé, prenez un patch du métal inférieur.'],
    ['<svg width="22" height="22" viewBox="-14 -14 28 28" aria-hidden="true"><path d="M8-8A11 11 0 1 0 11 3" fill="none" stroke="#8e2a1e" stroke-width="3.400" stroke-linecap="round"/><path d="M3-10h11V1z" fill="#8e2a1e"/></svg>', 'Tournez la roue', 'Faites une rotation complète : sorties, patchs, effets Permanent liés à la rotation.'],
    [patchMark('s4', 24), 'Déclenchez le bonus d’un de vos postes', 'Choisissez un poste où vous avez au moins une carte. Gagnez le bonus de votre rang actuel, sans prendre de carte.'],
    [patchMark('s5', 24), 'Déclenchez aussi les patchs du secteur suivant', 'Gagnez le bonus des patchs du secteur qui arrive en position 1. Ce secteur et ses cuisiniers ne sortent pas.'],
    [ren(1), 'Renommée', 'Avancez d’autant de cases sur la piste commune.'],
    [spice(1, 22), 'Dépenser des épices pour gagner de la renommée', 'Remettez des épices dans la réserve, sans dépasser la limite de l’effet : 1 épice rapporte 1 renommée. Vous pouvez n’en dépenser qu’une partie, ou aucune.'],
    [tag('J', 22), 'Tags de sa rangée ou de sa colonne', 'Regardez les recettes de la même rangée ou de la même colonne de votre menu. La recette que vous venez de poser compte aussi.'],
  ];
  function body() {
    return `<h2 class="et-ic">${star(true, 22)}La Course aux Étoiles</h2><p class="lead">Dirigez votre cuisine et soyez le premier à décrocher <b>3 étoiles</b>. Chaque recette envoie des cuisiniers sur votre roue. Ils y restent bloqués jusqu’à ce que la roue les fasse sortir.</p>
      <p class="mute small">De Régis Crosnier et Matthieu Verdier · 2 à 4 joueurs · prototype</p>
      <h3>Matériel</h3><ul class="et-mat"><li>${X.CARDS.filter(c => c.lvl === 1).length} recettes de niveau 1, ${X.CARDS.filter(c => c.lvl === 2).length} de niveau 2 et ${X.CARDS.filter(c => c.lvl === 3).length} recettes étoilées (niveau 3)</li><li>54 petites cartes : 16 Embauche, 16 Épices, 16 Technique, 6 Chef invité</li><li>${X.PATCHES.reduce((s, q) => s + q.nb, 0)} patchs : ${[1, 2, 3].map(t => `${X.PATCHES.filter(q => q.tier === t).reduce((s, q) => s + q.nb, 0)} ${X.TIERS[t]}`).join(', ')}</li><li>${X.GOALS.length} objectifs communs et ${Object.keys(X.TBONUS).length} bonus de case étoile</li><li>4 plateaux avec leur roue, 1 piste de renommée</li><li>Cuisiniers, épices, étoiles, pions de renommée, jeton premier joueur</li></ul>
      <h3>Les cuisiniers</h3><p>Il existe trois types de cuisiniers, du moins au plus expérimenté. On les reconnaît à leur toque :</p><p class="et-lv">${[1, 2, 3].map(g => `<span>${toque(g, 26)} ${X.GRADES[g]}</span>`).join('<b>›</b>')}</p>
      <h3>Mise en place</h3><ol><li>Mélangez séparément les recettes de chaque niveau. Révélez <b>4 recettes de niveau 1, 3 de niveau 2 et 2 de niveau 3</b>.</li><li>Mélangez les petites cartes et révélez-en <b>4</b>. Si elles sont identiques, remplacez-les.</li><li>Triez les patchs par métal, mélangez chaque pile et révélez <b>2 patchs de chaque métal</b>.</li><li>Posez au hasard un bonus sur les cases étoile ${D.seuils[0]} et ${D.seuils[1]} de la piste.</li><li>Tirez au sort <b>un objectif commun</b> et posez-le à côté de la piste.</li><li>Chaque joueur prend un plateau, une roue vide et 4 cuisiniers : ${D.seats[0].g.map(g => toque(g, 20)).join(' ')} (3 commis et 1 sous-chef).</li><li>Chaque joueur reçoit <b>${D.seats[0].s} épice</b>. Dans l’ordre du tour, les pions de renommée commencent sur les cases <b>${D.seats.map(s => s.r).join(', ').replace(/, (\d+)$/, ' et $1')}</b>.</li></ol>
      <h3>À votre tour</h3><p>Faites ces deux étapes dans l’ordre.</p>
      <h4>1. Prenez une petite carte</h4><p>Choisissez une des 4 cartes visibles et glissez-la sur son poste. Gagnez le bonus de son rang, c’est-à-dire du nombre de cartes que vous avez maintenant sur ce poste. Puis révélez une nouvelle carte.</p>${ranks()}
      <ul><li><b>Embauche</b> : prenez un cuisinier de ce type dans la réserve. Il est disponible tout de suite. Votre brigade n’a pas de taille maximale : s’il manque des pions, utilisez n’importe quel objet.</li><li><b>Épices</b> : prenez ce nombre d’épices.</li><li><b>Technique</b> : prenez un patch de ce métal, ou d’un métal inférieur, et posez-le sur votre roue.</li><li><b>Chef invité</b> : placez-le sur le poste de votre choix. Il compte dans le rang, mais donne le bonus du rang inférieur (rien au rang 1).</li><li><b>Colonne complète</b> : quand vos trois postes ont chacun une carte du même rang, votre roue tourne gratuitement, après le bonus de la carte.</li><li><b>Poste complet</b> : au-delà de 5 cartes, défaussez la nouvelle carte et gagnez encore le bonus du rang 5. Exception : un poste Embauche complet n’embauche plus. À la place, <b>améliorez un cuisinier de 2 niveaux</b>, même avec un Chef invité.</li></ul>
      <h4>2. Cuisinez une recette ou tournez votre roue</h4><p>Vous devez faire l’un des deux.</p>
      <h3>Lire une recette</h3>${fig(`<div class="et-anat">${cardHTML('b10')}<ol><li><b>Cuisiniers demandés.</b> ${toque(2, 18)}${clock(X.CARD.b10.slots.find(s => s.g === 2).t)} : un sous-chef, à placer sur le secteur ${X.CARD.b10.slots.find(s => s.g === 2).t}, le chiffre dans le cercle blanc.</li><li><b>Épices</b> à payer.</li><li><b>Prérequis</b>, à droite des pointillés : les tags que votre menu doit déjà contenir. Une étoile ${star(true, 16)} demande d’avoir déjà 1 étoile.</li><li><b>Effet</b> de la recette.</li><li><b>Tags</b> de la recette.</li><li><b>Renommée</b> gagnée en la cuisinant.</li></ol></div>`)}
      <h3>Cuisiner</h3><ol><li>Vérifiez que vous remplissez les prérequis : les tags dans votre menu et, pour certaines recettes de niveau 2, 1 étoile ${star(true, 18)} déjà gagnée. Une fois par tour, vous pouvez remplacer <b>un seul prérequis manquant, tag ou étoile, par 1 épice</b>.</li><li>Payez les épices.</li><li>Placez vos cuisiniers disponibles sur les secteurs indiqués. Chacun doit avoir <b>au moins le niveau demandé</b>. S’il en a plus, placez-le <b>1 secteur plus près de la sortie par niveau en trop</b>, au minimum sur le secteur 1.</li><li>Posez la recette dans votre menu de 3 × 3 cases. La première va dans la colonne de gauche. Les suivantes touchent une recette déjà posée, par un côté.</li><li>Gagnez la renommée de la recette et de ses lignes, puis appliquez son effet. Révélez une nouvelle recette du même niveau.</li></ol>
      <p>Les effets <i class="et-k im">Immédiat</i> s’appliquent une seule fois. Les effets <i class="et-k pm">Permanent</i> durent tant que la recette reste dans votre menu. La partie « Si vous avez 1 étoile » ne s’applique qu’à cette condition.</p>
      <h3>Tourner la roue</h3>${fig(`<div class="et-two-w">${figWheel({ label: 'Avant la rotation', cooks: [[1, 1], [2, 1], [3, 3], [1, 5]], patches: { 1: ['q1'], 4: ['r1', 'q2'] } })}<b class="et-arr" aria-hidden="true">›</b>${figWheel({ label: 'Après la rotation', cooks: [[3, 2], [1, 4]], patches: { 6: ['q1'], 3: ['r1', 'q2'] } })}</div>`, 'Le commis et le sous-chef du secteur 1 sortent. Le patch du secteur 1 donne 3 épices, puis repart en position 6 avec son secteur.')}
      <ol><li>Tournez le disque d’un secteur vers la sortie. Tout avance : cuisiniers et patchs.</li><li>Les cuisiniers du secteur qui passe la sortie redeviennent disponibles.</li><li>Les patchs de ce secteur donnent leur bonus.</li><li>Appliquez vos effets <i class="et-k pm">Permanent</i> liés à une rotation, par exemple « Quand une rotation fait sortir 2 cuisiniers ou plus ». Un cuisinier sorti par un effet « avancez » ou « éjectez » ne compte pas.</li></ol><p>Ce secteur se retrouve en position 6 et garde ses patchs.</p>
      <h3>Les patchs</h3><p>Posez chaque patch sur le secteur de votre choix, <b>deux au maximum par secteur</b>. Il ne donne rien à la pose, mais il reste toute la partie. Un secteur est <b>complet</b> quand il porte 2 patchs.</p>
      <h3>Compléter une ligne du menu</h3><p>Quand une rangée ou une colonne contient ses <b>3 recettes</b>, regardez tous leurs tags. Le ${tag('J', 18)} Joker compte comme le tag de votre choix.</p>
      ${fig(`<div class="et-lines">${mini(['b3', 'a25', 'a62'], `+${D.lineSame}`, '3 tags identiques')}${mini(['a29', 'a55', 'a51'], `+${D.lineDiff}`, '3 tags différents')}${mini(['b3', 'a29', 'a55'], `+${D.lineSame + D.lineDiff}`, '3 identiques et 3 différents')}</div>`, 'Les deux gains se cumulent si la ligne remplit les deux conditions. Une recette peut compléter deux lignes à la fois.')}
      <h3>Menu complet</h3><p>Quand vous posez votre 9<sup>e</sup> recette, gagnez <b>${D.menuBonus} renommées</b>. Retirez ensuite du jeu une rangée ou une colonne entière de votre choix. Vous perdez les tags et les effets de ces recettes, ainsi que les étoiles encore posées dessus, mais pas la renommée ni les étoiles déjà gagnées.</p>
      <h3>Gagner des étoiles ${star(true, 20)}</h3><p>Il y a trois façons de gagner une étoile :</p><ol><li><b>La piste de renommée.</b> Gagnez une étoile en atteignant les cases <b>${D.seuils[0]}</b>, <b>${D.seuils[1]}</b> et <b>${D.seuils[2]}</b>. Le premier joueur sur la case ${D.seuils[0]}, et le premier sur la case ${D.seuils[1]}, gagnent aussi le bonus posé dessus. On ne recule jamais. Vous pouvez donc l’emporter par la renommée seule.</li><li><b>Les recettes étoilées (niveau 3).</b> Quand vous en cuisinez une, posez une étoile de la réserve dessus. Dès que sa condition est remplie, tout de suite ou à n’importe quel moment de vos tours, prenez cette étoile : elle est gagnée pour de bon.</li><li><b>L’objectif commun.</b> Gagnez une étoile quand vous le réussissez, <b>une seule fois par joueur</b>. Le premier joueur doit atteindre le premier nombre de la tuile. Il y pose un cuisinier de la réserve : les suivants devront atteindre le nombre d’après.</li></ol><ul>${X.GOALS.map(g => `<li><b>${esc(g.name)}</b> : ${rich(g.txt([0, 1, 2, 3].map(k => g.n + k * g.step).join(' / ')))}.</li>`).join('')}</ul>
      <h3>Fin de partie</h3><p>La partie s’arrête <b>immédiatement</b> dès qu’un joueur obtient sa 3<sup>e</sup> étoile. Il l’emporte.</p>
      <h3>Les effets</h3><div class="et-glo">${GLO().map(([i, t, d]) => `<div><span>${i}</span><p><b>${t}</b> : ${d}</p></div>`).join('')}</div>
      <h3>Les tags</h3><ul class="et-tg"><li>${tag('P', 19)} <b>Entrée</b> : fait grandir la brigade.</li><li>${tag('M', 19)} <b>Plat</b> : rapporte de la renommée, mais cuit longtemps.</li><li>${tag('S', 19)} <b>Dessert</b> : fait avancer la roue.</li><li>${tag('C', 19)} <b>Boisson</b> : donne des épices et des patchs.</li></ul>`;
  }
  const rules = () => `<p class="et-dl no-print"><a class="cta" href="${PDF}regles-etoiles.pdf" target="_blank" rel="noopener">Règles en PDF</a></p><article class="panel et-rules">${body()}</article>`;

  /* ---------- Print & Play ---------- */
  const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n)), rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const sheet = (t, inner, cls = '') => `<section class="pnp-sheet et-prt ${cls}"><div class="pnp-title">La Course aux Étoiles — ${t}</div>${inner}</section>`;
  const back = (t, sub, cls) => `<div class="et-back ${cls}"><div><b>La Course aux Étoiles</b><img src="img/cuisine/samsara.svg" alt=""><span>${t}</span>${sub ? `<em>${sub}</em>` : ''}</div></div>`;
  const cell = h => `<div class="pnp-card">${h}</div>`, off = h => `<div class="pnp-card pnp-off">${h}</div>`, blank = '<div class="pnp-card pnp-blank"></div>';
  const SM = { emb: ['Embauche', 'mar', 'Embauche'], epi: ['Épices', 'eru', 'Épices'], tec: ['Technique', 'art', 'Technique'] };
  const small = k => `<div class="et-sm ${k}">${k === 'joker' ? `<img src="img/cuisine/voy.svg" alt=""><b>Chef invité</b><p>Poste au choix.<br>Bonus du rang inférieur.</p>` : `<img src="img/cuisine/${SM[k][1]}.svg" alt=""><b>${SM[k][0]}</b><div>${r5.map(r => `<span><small>${r}</small>${k === 'emb' ? toque(X.tierAt(r), 24) : k === 'epi' ? spice(X.tierAt(r), 24) : medal(X.tierAt(r), 22)}</span>`).join('')}</div>`}</div>`;
  const goal = g => `<div class="et-sm goal">${star(true, 30)}<b>${esc(g.name)}</b><p>${rich(g.txt('X'))}</p><p class="et-gn">${[0, 1, 2, 3].map(k => `<i>${g.n + k * g.step}</i>`).join('')}</p></div>`;
  function board() { // plateau 200 × 200 mm : le disque de 150 mm se pose au centre
    const row = (k, i) => `<text x="31" y="${182.500 + i * 7}" font-size="4.200" font-weight="700" fill="#5b3a1e">${X.POSTS[k]}</text>${r5.map((r, j) => `<g transform="translate(${66 + j * 24} ${181 + i * 7})">${k === 'emb' ? `<g transform="scale(.29) translate(-10 -11)">${shp(X.tierAt(r))}</g>` : k === 'epi' ? `<g transform="scale(.3)">${jarG(X.tierAt(r))}</g>` : `${metalG(X.tierAt(r), 3.500)}`}</g>`).join('')}`;
    return `<div class="pnp-board2"><div class="pb2-notch pb2-l">${['mar', 'eru', 'art'].map(g => `<div><img src="img/cuisine/${g}.svg" alt=""></div>`).join('')}</div><svg class="et-bsvg" viewBox="10 0 180 200">
      <g transform="translate(100 88)"><circle r="75" fill="#f4ecd8" stroke="#c9ad7c" stroke-width=".5" stroke-dasharray="2 1.500"/><text y="-8" text-anchor="middle" font-size="5" fill="#8a7350">Posez ici votre roue</text><text y="0" text-anchor="middle" font-size="4" fill="#8a7350">et faites-la tourner dans le sens des aiguilles</text><text y="6" text-anchor="middle" font-size="4" fill="#8a7350">d’une montre, d’un secteur à la fois</text><circle cy="14" r="1.200" fill="#8a7350"/>${nums(81, 7)}</g>
      <path d="M100 12.500V4" stroke="#8e2a1e" stroke-width="2"/><path d="M96.500 5.500L100 0.500l3.500 5z" fill="#8e2a1e"/><text x="105" y="7" font-size="5" font-weight="700" fill="#8e2a1e">Sortie</text>
      <path d="M28 174.500h144" stroke="#c9ad7c" stroke-width=".3"/>${r5.map((r, j) => `<text x="${66 + j * 24}" y="176" text-anchor="middle" font-size="3.200" fill="#fbf7ee" stroke="#fbf7ee" stroke-width="2">${r}</text><text x="${66 + j * 24}" y="176" text-anchor="middle" font-size="3.400" font-weight="700" fill="#8a7350">${r}</text>`).join('')}${['emb', 'epi', 'tec'].map(row).join('')}</svg>
      <div class="pb2-notch pb2-r">${rep(3, () => '<div></div>')}</div></div>`;
  }
  const track = () => `<div class="et-ptrack">${rep(D.track + 1, v => { const s = D.seuils.includes(v); return `<div class="${s ? 'st' : ''}"><b>${v}</b>${s ? `${star(true, 40)}${v < D.track ? '<small>bonus</small>' : ''}` : ''}</div>`; })}</div>`;
  const tok = (h, cls = '') => `<span class="tk ${cls}">${h}</span>`;
  const COOKN = [0, 28, 14, 20], SEATC = [['Noir', '#2b2b2b'], ['Blanc', '#f4f1ea'], ['Rose', '#d63384'], ['Turquoise', '#0fa3a3']];
  function pages(nodos) {
    const L = l => X.CARDS.filter(c => c.lvl === l).map(c => cell(cardHTML(c.id))), grid = (a, n = 12, cls = '') => `<div class="pnp-grid ${cls}">${a.join('')}${rep(n - a.length, () => blank)}</div>`, out = []; let no = 0;
    const T = ['', 'Recettes de niveau 1', 'Recettes de niveau 2', 'Recettes étoilées'], bk = l => cell(back(T[l], ['', 'Niveau 1', 'Niveau 2', 'Niveau 3'][l], 'b' + l));
    const set = (l, list) => { const pg = chunk(list, 12), a = no + 1; pg.forEach((p, i) => out.push(sheet(`${T[l]} (${i + 1}/${pg.length}) · page ${++no}`, grid(p)))); if (!nodos) out.push(sheet(`${T[l]} : dos${pg.length > 1 ? `, à imprimer ${pg.length} fois (verso des pages ${a} à ${no})` : ` (verso de la page ${a})`}`, grid(Array(12).fill(bk(l))))); };
    set(1, L(1)); const l2 = L(2); set(2, l2.slice(0, 24)); set(3, L(3));
    const rest = l2.slice(24); out.push(sheet(`${T[2]} (fin)${nodos ? '' : ' et leurs dos, à coller dos à dos'} · page ${++no}`, grid(nodos ? rest : rest.concat(rest.map(() => bk(2))))));
    const a = no + 1; ['emb', 'epi', 'tec'].forEach(k => out.push(sheet(`Petites cartes : ${SM[k][2]} · page ${++no}`, grid(Array(16).fill(off(small(k))), 16, 'pnp-ogrid'))));
    if (!nodos) out.push(sheet(`Petites cartes : dos, à imprimer 3 fois (verso des pages ${a} à ${no})`, grid(Array(16).fill(off(back('Petite carte', '', 'bs'))), 16, 'pnp-ogrid')));
    const mix = Array(6).fill('joker').map(k => off(small(k))).concat(X.GOALS.map(g => off(goal(g)))); out.push(sheet(`Chefs invités et objectifs communs · page ${++no}`, grid(mix.concat(Array(16 - mix.length).fill(blank)), 16, 'pnp-ogrid')));
    if (!nodos) out.push(sheet(`Chefs invités et objectifs communs : dos (verso de la page ${no})`, grid(chunk(Array.from({ length: 16 }, (_, i) => i < 6 ? off(back('Petite carte', '', 'bs')) : i < mix.length ? off(back('Objectif commun', '', 'bp')) : blank), 4).flatMap(r => r.reverse()), 16, 'pnp-ogrid')));
    return out.join('');
  }
  function tokens(nodos) {
    const P = X.PATCHES.flatMap(q => Array(q.nb).fill(q.id)), rows = chunk(P.concat(Array((6 - P.length % 6) % 6).fill(null)), 6), hx = g => tok(g ? `<svg viewBox="-14.600 -14.600 29.200 29.200">${g}</svg>` : '', 'tk-h');
    return sheet('Patchs à découper, et aide', `<p class="et-hint">${P.length} patchs hexagonaux de 22 mm. Triez-les par métal : bord et dos Bronze, Argent ou Or.</p><div class="et-hex">${rows.flat().map(id => hx(id && patchG(id))).join('')}</div>
      <h3>Aide : les bonus des patchs</h3><div class="et-paid">${X.PATCHES.map(q => `<div>${patchMark(q.id, 30)}<span>${rich(patchFx(q.id))}</span></div>`).join('')}</div>`)
      + (nodos ? '' : sheet('Patchs : dos (verso de la page précédente)', `<p class="et-hint">Imprimez en recto verso, retournement sur le bord long. De 1 à 3 chevrons : Bronze, Argent, Or.</p><div class="et-hex">${rows.flatMap(r => r.slice().reverse()).map(id => hx(id && metalG(X.PATCH[id].tier, 14))).join('')}</div>`))
      + sheet('Pions à découper', `<h3>Cuisiniers</h3><div class="pnp-tok">${[1, 2, 3].map(g => rep(COOKN[g], () => tok(`<svg viewBox="-1 -1 22 24">${shp(g)}</svg>`, 'tk-c'))).join('')}</div>
      <h3>Épices (40 jetons de 1, 14 de 5)</h3><div class="pnp-tok">${rep(40, () => tok(spice(1, 48), 'tk-s'))}${rep(14, () => tok(spice(5, 48), 'tk-s'))}</div>
      <h3>Étoiles, pions de renommée, premier joueur</h3><div class="pnp-tok">${rep(16, () => tok(star(true, 60), 'tk-c'))}${SEATC.map(([n, c]) => tok(`<svg viewBox="-12 -12 24 24" role="img" aria-label="${n}"><circle r="10.500" fill="${c}" stroke="#2f2015"/></svg>`, 'tk-c')).join('')}${tok('<img src="img/cuisine/samsara.svg" alt="Premier joueur">', 'tk-p')}</div>
      <h3>Bonus des cases étoile</h3><div class="et-tb">${Object.values(X.TBONUS).map(b => `<div>${star(true, 20)}<span>${rich(cap(b.txt))}</span></div>`).join('')}</div>`);
  }
  const discs = () => rep(4, i => sheet(`Roue ${i + 1}/4 : à coller sur du carton et à découper (15 cm)`, `<svg class="et-disc" viewBox="-76.500 -76.500 153 153">${disc(75)}<circle r=".9" fill="#7a5a34"/></svg><p class="et-hint">Découpez le disque et posez-le sur votre plateau. Pour qu’il tourne sans glisser, fixez son centre avec une attache parisienne.</p>`));
  function pnp() {
    const nodos = /[?&]nodos\b/.test(location.search);
    return `<section class="panel no-print"><h2 class="et-ic">${star(true, 22)}Print &amp; Play : La Course aux Étoiles</h2><p>Tout le matériel, construit à partir des données du jeu. Imprimez en A4, à 100 %, avec les graphiques d’arrière-plan.</p>
      <p class="row"><a class="cta" href="${PDF}pnp-etoiles.pdf" target="_blank" rel="noopener">PDF complet, avec les dos</a><a class="cta" href="${PDF}pnp-etoiles-sans-dos.pdf" target="_blank" rel="noopener">PDF sans les dos</a><a class="cta" href="${PDF}regles-etoiles.pdf" target="_blank" rel="noopener">Règles seules</a></p>
      <p class="small mute">Recettes : 63 × 63 mm. Petites cartes et objectifs : 41 × 63 mm. Plateau : 20 × 20 cm, avec une roue de 15 cm à découper.</p></section>
      <div class="pnp">${sheet('Règles', `<div class="pnp-rules et-rules">${body()}</div>`, 'pnp-flow')}${sheet('Renommée', track(), 'et-tsheet')}${rep(4, i => sheet(`Plateau ${i + 1}/4`, board(), 'pnp-bsheet'))}${discs()}${pages(nodos)}${tokens(nodos)}</div>`;
  }
  // Cartes à taille fixe : on réduit l'image, puis le texte, si l'effet déborde
  function fit() {
    document.querySelectorAll('.et-prt .pnp-card>.et-card').forEach(c => { const a = c.querySelector('.et-art'), f = c.querySelector('.et-fx'); let h = 64, s = 12.5, g = 0; const over = () => c.scrollHeight > c.clientHeight + 1 || f.scrollHeight > f.clientHeight + 1;
      while (over() && g++ < 40) { if (h > 46) { h -= 3; a.style.height = h + 'px'; } else if (s > 9.5) { s -= .25; f.style.fontSize = s + 'px'; } else break; } });
  }
  window.ETDOC = { rules, pnp, fit };
})();
