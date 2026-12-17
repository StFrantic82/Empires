/* La Course aux Étoiles — moteur de la 2e version de « La Roue des Saveurs » (prototype).
   Les cuisiniers sont placés sur la roue et immobilisés jusqu'à leur sortie ; le but est l'étoile d'or (bronze, argent, or).
   Indépendant de engine.js. Utilisable dans le navigateur (window.Etoiles) et avec Node (require). */
(function () {
  'use strict';
  const SECT = 6, MAXPATCH = 2, MAXRANK = 5; // au-delà de 5 cartes sur un poste : bonus du rang 5 et la carte est défaussée ; Embauche complet : on améliore un cuisinier au lieu d'embaucher
  const GRADES = ['', 'commis', 'sous-chef', 'chef'], MAXG = 3; // trois types de cuisiniers : toque bronze, argent, or, comme les patchs
  const TAGS = { P: 'Entrée', M: 'Plat', S: 'Dessert', C: 'Boisson', J: 'Joker' };
  const POSTS = { emb: 'Embauche', epi: 'Épices', tec: 'Technique' };
  const TIERS = ['', 'Bronze', 'Argent', 'Or'];
  const DEF = {
    // Une étoile se gagne de trois façons : piste de renommée (3 au maximum), recettes de niveau 3, objectif commun (1 par joueur)
    seuils: [7, 14, 20],      // cases étoile de la piste commune, les mêmes pour tous (3 étoiles : on peut gagner par la renommée seule)
    bonus: true,              // un bonus tiré au sort sur chaque case étoile, pour le premier joueur qui l'atteint
    track: 20,                // dernière case de la piste (elle finit sur la 3e étoile)
    third: 'objectif',        // 3e façon : 'objectif' (GOALS, un objectif commun tiré au sort), 'roue' (wheelStar secteurs complets) ou 'menu' (9 recettes)
    wheelStar: 4,             // secteurs complets (2 patchs) qui donnent l'étoile de la roue, une seule fois par joueur
    later: true,              // true : une recette étoilée se cuisine sans sa condition ; l'étoile attend sur la carte et se gagne dès que la condition est remplie
    menuBonus: 0,             // renommée d'un menu complet (0 : aucune)
    menuEnd: 'fin',           // 9e recette posée : 'fin' = la partie s'arrête une fois ses effets résolus ; 'stop' = ce joueur ne cuisine plus (essai)
    stars: 3,                 // étoiles qui donnent la victoire (arrêt net)
    patchFrom: 1,             // un patch se pose sur un secteur de ce numéro à 6 (1 = n'importe lequel, 6 = le plus éloigné de la sortie) ; s'ils sont pleins, sur le plus éloigné qui reste
    // départ selon l'ordre du tour : g = grades de la brigade, s = épices, r = renommée
    seats: [0, 1, 2, 3].map(r => ({ g: [1, 1, 1, 2], s: 1, r })), // même départ pour tous, sauf la renommée (compense l'ordre du tour sans affaiblir le poste Épices)
    swap: 0,                  // prix en épices pour remplacer une recette visible (0 = interdit, choix des auteurs)
    bypass: 1,                // prix en épices d'un tag manquant dans un prérequis de niveau 2
    bypassMax: 1,             // tags remplaçables par tour (la Ratatouille lève cette limite)
    river: [0, 4, 3, 2],      // recettes visibles par niveau
    lineSame: 2,              // renommée d'une rangée ou colonne complétée qui contient 3 tags identiques
    lineDiff: 1,              // … et avec 3 tags différents (choix des auteurs ; les deux gains se cumulent)
    excess: 1,                // secteurs gagnés par grade en trop sur un poste
    slow: 0,                  // secteurs ajoutés à toutes les recettes (réglage de rythme)
    gradeUp: 0,               // épices par niveau manquant sur un poste (0 = interdit, choix des auteurs)
  };

  /* Écriture des cartes : id | nom | tags | cuisiniers « grade.secteur » | épices | renommée | prérequis | effets
     Prérequis : lettres = tags du menu ; chiffre = nombre d'étoiles déjà obtenues.
     « ;1: » après un effet : bonus en plus si l'on possède au moins 1 étoile au moment où l'effet se déclenche.
     Effets : i = immédiat, p = permanent,
     s = Sortie, effet permanent lu sur le secteur que la rotation fait sortir : g1…g5 pour chaque cuisinier de ce grade, n2 si au moins 2 cuisiniers sortent ensemble, n0 si aucun ne sort.
     Opérations : D dépenser des épices contre de la renommée (n au plus), S épices, H embauche d'un grade, A secteurs dont avance un seul cuisinier de la roue, U niveaux gagnés par un seul cuisinier, disponible ou sur la roue (1 ou 2, jamais de multiplicateur : on ne peut pas monter de plus de 2 niveaux), T patch (1 bronze, 2 argent, 3 or), W tourner la roue,
     R renommée permanente, E cuisiniers à éjecter, B bonus d'un de ses postes au choix, Y déclenche aussi les patchs du secteur suivant.
     Un « * » multiplie : lP/lM/lS/lC tags de sa rangée et de sa colonne (elle comprise), dr/dc tags différents de sa rangée / colonne, m tags différents du menu, aP/aM/aS/aC tags adjacents, tP/tM/tS/tC tags du menu, d types différents adjacents, w cuisiniers sur la roue, g patchs sur la roue, v secteurs avec au moins 1 patch, f secteurs complets (2 patchs), n recettes de niveau 2 du menu, o cuisiniers sortis avec le patch, z 1 si aucun cuisinier ne sort avec le patch. */
  // Niveaux 1 et 2 : tags et prérequis repris tels quels de engine.js (données des auteurs). NE PAS LES MODIFIER. « 1 étoile » remplace « une toque sur un Restaurant étoilé ».
  const RAW1 = `
a29|Soupe au pistou|P|1.3|1|0||i:H1
a5|Rillettes|P|1.5 1.2|0|0||i:U1;1:U1
a56|Quiche lorraine|P|1.4|0|0||s:n2:U1
a27|Œufs mimosa|P|1.3 1.4|0|0||i:U2
a28|Salade niçoise|P|1.3 1.3|0|1||
a7|Soupe à l’oignon|P|1.6 1.3|0|0||p:accueil
a11|Poireaux vinaigrette|P|1.3|0|0||i:H1*aP
a6|Plateau de charcuterie|PP|1.4 1.3|1|0||
a55|Steak-frites|M|1.4 1.2|0|0||i:R1*aM
a9|Cassoulet|M|1.5 1.4|1|1||i:;1:R1
a57|Couscous|M|1.6 1.4 1.2|2|0||s:n2:R1
a38|Hachis parmentier|M|1.4|1|1||
a60|Blanquette de veau|M|2.5 1.4|1|2||
a10|Tartiflette|M|1.5 1.3|1|1||i:R1*f
a35|Rougail saucisse|M|1.3 1.4|1|1||i:D2
a12|Potée auvergnate|MM|2.6 1.4 1.2|1|1||
a61|Clafoutis aux cerises|S|1.4|0|0||i:A1;1:A2
a53|Profiteroles|S|1.4 1.2|1|0||i:W1;1:W1
a42|Crème brûlée|S|1.3|1|0||p:colonne
a1|Crêpes|S|1.3|0|0||i:A2
a34|Mousse au chocolat|S|1.5 1.2|0|0||s:n0:A2
a44|Riz au lait|S|1.4 1.3|1|0||i:A1*aS
a40|Tarte Tatin|S|1.5 1.2|1|0||i:A1*w
a43|Millefeuille|SS|2.4 1.3|1|0||i:W1
a51|Café gourmand|C|1.4 1.2|0|0||i:S1*d
a16|Chocolat chaud|C|1.3|0|0||i:S2;1:S2
a46|Citronnade maison|C|1.4 1.2|0|0||i:T1
a20|Diabolo menthe|C|1.3|0|0||i:S1*aC
a15|Ti-punch|C|1.4 1.2|0|0||p:pose1
a52|Panaché|C|1.3 1.2|0|0||i:D1*lC
a14|Thé à la menthe|C|1.5|1|0||p:tour
a49|Vin chaud|CC|2.5 1.4|2|0||i:S2+S1*f
a50|Casse-croûte|J|1.4 1.2|1|0||i:D1*dc
a45|Croque-monsieur|J|1.4 1.3|0|0||i:A1
a25|Ratatouille||1.4|0|2||p:troc
a62|Pain de campagne||1.2|0|2||`;
  const RAW2 = `
b5|Saint-Jacques à la bretonne|P|2.5 1.4 1.3|1|2|P|i:U2;1:H2
b38|Caviar d’Aquitaine|P|2.3 1.4|4|1|PC|i:H3+U2
b8|Plateau de fruits de mer|P|2.5 1.4 1.3 1.2|1|2|P|p:entree
b12|Trilogie d’amuse-bouches|PPP|2.5 1.4 1.3|1|2|1|
b56|Œuf parfait à la truffe||3.4 1.3|1|2|P|i:H3
b33|Bœuf bourguignon|M|2.5 1.3 1.4|2|2|M|p:plat
b44|Méchoui|M|2.5 1.3 1.4 1.3|3|1|1|i:R1*lM
b6|Aligot géant|M|2.4 1.3 1.3|1|1|M|p:ligne
b16|Bouillabaisse|MMM|2.4 1.4 1.3|3|1|1|s:g2:R1
b13|Coq au vin|MC|2.5 1.3 1.3|2|1|1|i:T3
b14|Baba au rhum|S|2.4 1.4 1.2|2|1|SC|i:W1
b28|Saint-Honoré|S|2.5 1.3 1.2|1|2|S|p:dessert
b45|Fraisier|S|2.5 1.4 1.2|2|1|S|i:W1;1:W1
b3|Croquembouche|SSS|3.5 1.5 1.5|1|2|S|i:W1
b4|Cocktail moléculaire|C|3.4 1.3|2|0|C|i:T2
b60|Kir royal|C|2.4 1.3 1.2|1|1|MC|p:boisson
b51|Hypocras|C|2.5 1.3|3|1|C|i:S1*v
b18|Café brûlot flambé|CCC|2.4 2.4 1.4|3|2|1|i:T3
b26|Pot-au-feu|PM|2.6 1.5 1.4|2|1|PM|i:H2;1:H3
b10|Foie gras au pain d’épices|PS|2.5 1.4 1.3|4|2|MS|i:A1*w
b11|Huîtres au champagne|PC|2.3 1.4 1.2|2|1|PC|i:H1*aP+S1*aC
b31|Canard à l’orange|MS|3.5 1.5 1.3|2|2|1|i:A4
b7|Café liégeois|SC|2.4 1.4 1.3|2|1|C|i:A1*d
b23|Carbonade flamande|PMSC|2.5 1.4 1.3|2|1|C|
b62|Plateau de fromages|J|2.3 1.3 1.2|2|1|P|p:gala
b21|Tajine aux épices|J|2.6 1.3|4|1|P|i:S1*n
b63|Brunch|J|2.5 1.4 1.3|3|1|M|i:R1*dr
b61|Choucroute royale||2.4 1.4 1.3|2|1|SC|i:D1*m
b19|Fondue||2.4 1.5 1.3|2|1|PMSC|p:gradeM
b32|Pâté en croûte||3.5 1.3|2|1|M|p:plus`;
  // Niveau 3 : l'étoile attend sur la carte jusqu'à ce que la condition soit remplie (option later)
  const RAW3 = `
c1|Lièvre à la royale|M|3.6 2.6 1.4|3|0|count.M.4|PC
c2|Vol-au-vent financière|P|3.6 2.5 1.4 1.3|3|0|around.3|PM
c3|Soufflé au Grand Marnier|S|3.4 1.3 1.2|3|0|few.2|SC
c4|Poularde en vessie|M|3.6 2.6 1.5|2|0|adj2.2|PM
c5|Gâteau Opéra|S|3.6 2.5 1.4|3|0|count.S.4|SC
c6|Accord mets et vins|C|3.5 2.5 1.3|5|0|count.C.4|PM
c7|Homard en Bellevue|P|3.5 2.6 1.4|4|0|count.P.4|PC
c8|Banquet de Carême|J|3.6 2.6 1.4 1.3|4|0|corners.4|PS
c9|Tournedos Rossini|M|3.5 2.5 1.4|4|0|full.2|PC
c10|Omelette norvégienne|S|3.6 2.5 1.3 1.3|3|0|sectors.5|S
c11|Consommé Célestine|P|3.6 2.4 1.3|3|0|sets.2|PM
c12|Fontaine de champagne|C|3.4 2.6 1.4|4|0|cover.4|SC`;

  function parseOps(s) {
    return s.split('+').map(o => { const m = /^([SHAUTWREBYD])(\d)(?:\*(\w+))?$/.exec(o); if (!m) throw new Error('effet illisible : ' + o); return { k: m[1], n: +m[2], x: m[3] || null }; });
  }
  function parse(raw, lvl) {
    return raw.trim().split('\n').map(l => {
      const [id, name, tags, slots, sp, ren, req, fx] = l.split('|');
      const c = { id, name, lvl, t: {}, slots: slots.split(' ').map(s => { const [g, t] = s.split('.'); return { g: +g, t: +t }; }).sort((a, b) => a.g - b.g || a.t - b.t), sp: +sp, ren: +ren, req: {} };
      for (const k of tags) c.t[k] = (c.t[k] || 0) + 1;
      if (lvl === 3) { for (const k of fx || '') c.req[k] = (c.req[k] || 0) + 1; const [t, a, b] = req.split('.'); c.cond = b ? { t, tag: a, n: +b } : { t, n: +a }; }
      else { for (const k of req) if (+k) c.star = +k; else c.req[k] = (c.req[k] || 0) + 1; if (fx) { const [main, extra] = fx.split(';'), ty = main[0], v = main.slice(2); if (extra) c.bonus = { s: +extra[0], ops: parseOps(extra.slice(2)) }; if (ty === 'p') c.perm = v; else if (ty === 's') { const [w, o] = v.split(':'); c.exit = { w, ops: parseOps(o) }; } else c.imm = v ? parseOps(v) : []; } }
      return c;
    });
  }
  const CARDS = [...parse(RAW1, 1), ...parse(RAW2, 2), ...parse(RAW3, 3)];
  const CARD = {}; for (const c of CARDS) CARD[c.id] = c;

  // Patchs : id | niveau | effet | exemplaires
  const PATCHES = `
q1|1|S3|2
q2|1|U1|2
q3|1|S1+A1|2
q4|1|S2*o|2
q5|1|A2|2
q6|1|A3*z|2
r1|2|R1|2
r2|2|E1|2
r3|2|H2|2
r4|2|U1+S1|2
r5|2|U2|2
r6|2|A3|2
s1|3|R2|2
s2|3|E2|2
s3|3|A3*o|2
s4|3|B1|2
s5|3|Y1|2
s6|3|H3|2`.trim().split('\n').map(l => { const [id, tier, fx, nb] = l.split('|'); return { id, tier: +tier, ops: parseOps(fx), nb: +nb }; });
  const PATCH = {}; for (const q of PATCHES) PATCH[q.id] = q;


  const TBONUS = { ep: 'S4', pa: 'T2', ni: 'U2', ro: 'W1', ch: 'H3', av: 'A4' }; // bonus des cases étoile

  /* ---------- Textes ---------- */
  const pl = (n, s, p) => n > 1 ? p : s;
  const XT = {
    aP: 'par Entrée adjacente', aM: 'par Plat adjacent', aS: 'par Dessert adjacent', aC: 'par Boisson adjacente',
    tP: 'par Entrée de votre menu', tM: 'par Plat de votre menu', tS: 'par Dessert de votre menu', tC: 'par Boisson de votre menu',
    lP: 'par Entrée de sa rangée et de sa colonne', lM: 'par Plat de sa rangée et de sa colonne', lS: 'par Dessert de sa rangée et de sa colonne', lC: 'par Boisson de sa rangée et de sa colonne',
    dr: 'par tag différent de sa rangée', dc: 'par tag différent de sa colonne', m: 'par tag différent de votre menu',
    d: 'par tag différent adjacent', w: 'par cuisinier sur votre roue', g: 'par patch sur votre roue', v: 'par secteur avec au moins 1 patch', f: 'par secteur complet (2 patchs)', n: 'par recette de niveau 2 de votre menu', o: 'par cuisinier qui sort avec ce patch', z: 'si aucun cuisinier ne sort avec ce patch',
  };
  const XN = { aP: 'nombre d’Entrées adjacentes', aM: 'nombre de Plats adjacents', aS: 'nombre de Desserts adjacents', aC: 'nombre de Boissons adjacentes', tP: 'nombre d’Entrées de votre menu', tM: 'nombre de Plats de votre menu', tS: 'nombre de Desserts de votre menu', tC: 'nombre de Boissons de votre menu', d: 'nombre de tags différents adjacents', o: 'nombre de cuisiniers qui sortent avec ce patch', w: 'nombre de cuisiniers sur votre roue', v: 'nombre de secteurs avec au moins 1 patch', f: 'nombre de secteurs complets (2 patchs)' };
  function opTxt(o) {
    const x = o.x ? ' ' + XT[o.x] : '';
    if (o.k === 'D') return o.x ? `pour chaque ${XT[o.x].slice(4)}, vous pouvez dépenser 1 épice pour gagner 1 renommée` : `vous pouvez dépenser jusqu’à ${o.n} épices : gagnez 1 renommée par épice dépensée`;
    if (o.k === 'S') return `gagnez ${o.n} ${pl(o.n, 'épice', 'épices')}${x}`;
    if (o.k === 'H') return `embauchez 1 ${GRADES[o.n]}${x}`;
    if (o.k === 'A') return o.x && XN[o.x] && o.n === 1 ? `avancez un cuisinier de X secteurs, X = ${XN[o.x]}` : `avancez un cuisinier de ${o.n} ${pl(o.n, 'secteur', 'secteurs')}${x}`;
    if (o.k === 'U') return `améliorez un cuisinier de ${o.n} ${pl(o.n, 'niveau', 'niveaux')}`;
    if (o.k === 'T') return `gagnez 1 patch ${TIERS[o.n]}`;
    if (o.k === 'R') return `gagnez ${o.n} ${pl(o.n, 'renommée', 'renommées')}${x}`;
    if (o.k === 'E') return `éjectez ${o.n} ${pl(o.n, 'cuisinier', 'cuisiniers')} de votre roue`;
    if (o.k === 'B') return 'déclenchez le bonus d’un de vos postes';
    if (o.k === 'Y') return 'déclenchez aussi les patchs du secteur suivant';
    return 'tournez la roue';
  }
  for (const k in TBONUS) { const ops = parseOps(TBONUS[k]); TBONUS[k] = { ops, txt: opTxt(ops[0]) }; }
  // effets permanents déclenchés par une rotation de la roue (jamais par « avancez » ou « éjectez »)
  const EXITS = { g1: 'Pour chaque commis qu’une rotation fait sortir', g2: 'Pour chaque sous-chef qu’une rotation fait sortir', g3: 'Pour chaque chef qu’une rotation fait sortir', n2: 'Quand une rotation fait sortir 2 cuisiniers ou plus', n0: 'Quand une rotation ne fait sortir aucun cuisinier' };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const chain = ops => { const t = ops.map(opTxt); return t.map((s, i) => i && s.startsWith('gagnez ') && t[i - 1].startsWith('gagnez ') ? s.slice(7) : s).join(', puis '); }; // « gagnez » une seule fois de suite
  const opsTxt = ops => cap(chain(ops)) + '.';
  const exitTxt = e => `${EXITS[e.w]}, ${chain(e.ops)}.`;
  const PERMS = {
    tour: 'Quand vous choisissez de tourner la roue, gagnez 1 épice.',
    troc: 'Vous pouvez remplacer plusieurs prérequis manquants par tour, pour 1 épice chacun.',
    gradeM: 'Vos cuisiniers passent 1 secteur de moins sur les Plats.',
    plus: 'Vos cuisiniers sont embauchés avec 1 niveau de plus.',
    plat: 'Chaque fois que vous cuisinez une autre recette avec un Plat, gagnez 1 renommée.',
    entree: 'Chaque fois que vous cuisinez une autre recette avec une Entrée, améliorez un cuisinier de 1 niveau.',
    dessert: 'Chaque fois que vous cuisinez une autre recette avec un Dessert, avancez un cuisinier de 1 secteur.',
    boisson: 'Chaque fois que vous cuisinez une autre recette avec une Boisson, gagnez 1 épice.',
    accueil: 'Chaque fois que vous embauchez un cuisinier, gagnez 1 épice.',
    ligne: 'Vos lignes de menu rapportent 1 renommée de plus.',
    colonne: 'Quand vous complétez une colonne de postes, avancez aussi un cuisinier de 2 secteurs.',
    pose1: 'Quand vous posez un patch, gagnez 1 épice.',
    gala: 'Vos recettes étoilées coûtent 2 épices de moins.',
  };
  function condTxt(c) {
    const T = { P: 'Entrées', M: 'Plats', S: 'Desserts', C: 'Boissons' }[c.tag];
    return {
      line: `${c.n} ${T} sur une même ligne ou colonne, cette recette comprise.`,
      count: `Avoir au moins ${c.n} ${T} dans votre menu. Cette recette compte.`,
      around: `Les recettes adjacentes ont au moins ${c.n} tags différents.`,
      empty: 'Aucun cuisinier sur votre roue.',
      few: `Avoir ${c.n} ${pl(c.n, 'cuisinier', 'cuisiniers')} ou moins sur votre roue.`,
      adj2: `Avoir au moins ${c.n} recettes adjacentes de niveau 2 ou 3.`,
      corners: 'Avoir une recette dans chaque coin de votre menu.',
      gold: 'Avoir au moins 1 patch Or sur votre roue.',
      sectors: c.n >= SECT ? 'Avoir au moins 1 cuisinier sur chaque secteur de votre roue.' : `Avoir des cuisiniers sur au moins ${c.n} secteurs différents de votre roue.`,
      sets: `Avoir au moins ${c.n} commis, ${c.n} sous-chefs et ${c.n} chefs dans votre brigade.`,
      full: `Avoir au moins ${c.n} secteurs complets (2 patchs) sur votre roue.`,
      cover: `Avoir un patch sur au moins ${c.n} secteurs différents de votre roue.`,
      patches: `Avoir au moins ${c.n} patchs sur votre roue.`,
    }[c.t];
  }

  /* ---------- Hasard reproductible ---------- */
  function rnd(G) { let t = G.rng = (G.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- Mise en place ---------- */
  function newGame(names, opts, seed) {
    const G = { v: 28, opts: { ...DEF, ...(opts || {}) }, rng: (seed ?? Date.now()) | 0, seed, players: [], cur: 0, turn: 1, phase: 'small', q: [], pending: null, over: false, last: false, winner: null, log: [], swapped: false };
    G.deck = [null, 1, 2, 3].map(l => l ? shuffle(G, CARDS.filter(c => c.lvl === l).map(c => c.id)) : null);
    G.river = [null, [], [], []]; for (const l of [1, 2, 3]) while (G.river[l].length < G.opts.river[l]) G.river[l].push(G.deck[l].pop());
    const sm = []; for (const [k, n] of [['emb', 16], ['epi', 16], ['tec', 16], ['joker', 6]]) for (let i = 0; i < n; i++) sm.push(k);
    G.smallDeck = shuffle(G, sm); G.smallDiscard = []; G.small = []; fillSmall(G);
    G.pdeck = [null, 1, 2, 3].map(t => { if (!t) return null; const a = []; for (const q of PATCHES) if (q.tier === t) for (let i = 0; i < q.nb; i++) a.push(q.id); return shuffle(G, a); });
    G.patches = [null, [], [], []]; for (const t of [1, 2, 3]) fillPatch(G, t);
    G.goal = G.opts.third === 'objectif' ? { id: G.opts.goal || GOALS[Math.floor(rnd(G) * GOALS.length)].id, done: 0 } : null;
    G.tbonus = G.opts.bonus ? shuffle(G, Object.keys(TBONUS)).slice(0, 2).map(id => ({ id, by: null })) : [];
    G.start = Math.floor(rnd(G) * names.length); G.cur = G.start;
    const seat = i => { const s = G.opts.seats, o = Array.isArray(s) ? s : s[names.length]; const k = (i - G.start + names.length) % names.length; return o[k]; };
    G.players = names.map((n, i) => ({ name: n, cooks: seat(i).g.map(g => ({ g, pos: 0 })), spice: seat(i).s, ren: seat(i).r, posts: { emb: 0, epi: 0, tec: 0 }, wheel: Array.from({ length: SECT }, () => []), menu: Array(9).fill(null), stars: 0, ts: 0, wstar: false, gstar: false, wait: [], st: { turn: 0, col: 0, fx: 0, cook: 0, trig: 0, patch: 0, rel: 0, exit: 0, full: 0, lines: 0, bypass: 0, def: 0, starAt: [], how: [], idle: 0 } }));
    return G;
  }
  function fillSmall(G) {
    for (let guard = 0; guard < 20; guard++) {
      while (G.small.length < 4) { if (!G.smallDeck.length) { if (!G.smallDiscard.length) { const a = []; for (const [k, n] of [['emb', 16], ['epi', 16], ['tec', 16], ['joker', 6]]) for (let i = 0; i < n; i++) a.push(k); G.smallDiscard = a; G.reload = (G.reload || 0) + 1; } G.smallDeck = shuffle(G, G.smallDiscard); G.smallDiscard = []; } G.small.push(G.smallDeck.pop()); }
      if (new Set(G.small).size > 1 || G.smallDeck.length < 4) return; // 4 cartes identiques : on les remplace
      G.smallDiscard.push(...G.small); G.small = [];
    }
  }
  function fillPatch(G, t) { while (G.patches[t].length < 2 && G.pdeck[t].length) G.patches[t].push(G.pdeck[t].pop()); }

  /* ---------- Lecture d'un état ---------- */
  const NB = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(c => { const r = c / 3 | 0, k = c % 3, o = []; if (r) o.push(c - 3); if (k < 2) o.push(c + 1); if (r < 2) o.push(c + 3); if (k) o.push(c - 1); return o; });
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
  const CORNERS = [0, 2, 6, 8];
  const tagN = (id, k) => { const c = CARD[id]; return c ? (c.t[k] || 0) + (c.t.J || 0) : 0; }; // le Joker compte comme un tag de n'importe quel type
  const sumTag = (ids, k) => ids.reduce((s, id) => s + (id ? tagN(id, k) : 0), 0);
  function diffTags(ids) { const set = new Set(); let j = 0; for (const id of ids) if (id) for (const k in CARD[id].t) if (k === 'J') j += CARD[id].t.J; else set.add(k); return Math.min(4, set.size + j); }
  const nFull = p => p.wheel.filter(w => w.length >= MAXPATCH).length, nCover = p => p.wheel.filter(w => w.length).length;
  // Ligne complète (3 recettes) : 3 tags identiques et / ou 3 tags différents parmi tous les tags de la ligne (Joker = n'importe quel tag)
  function lineKind(ids) {
    if (ids.some(id => !id)) return null;
    const n = { P: 0, M: 0, S: 0, C: 0, J: 0 }; for (const id of ids) for (const k in CARD[id].t) n[k] += CARD[id].t[k];
    const v = [n.P, n.M, n.S, n.C]; return { same: Math.max(...v) + n.J >= 3, diff: v.filter(Boolean).length + n.J >= 3 };
  }
  // Renommée des lignes complétées en posant la recette id sur la case cell
  function lineGain(G, p, id, cell) { const m = p.menu.slice(); m[cell] = id; const plus = m.some(x => x && CARD[x].perm === 'ligne') ? 1 : 0; let v = 0; for (const l of LINES) if (l.includes(cell)) { const k = lineKind(l.map(i => m[i])); const g = k ? (k.same ? G.opts.lineSame : 0) + (k.diff ? G.opts.lineDiff : 0) : 0; if (g) v += g + plus; } return v; }
  const renown = p => p.ren; // position sur la piste commune : elle ne recule jamais
  const fxOps = (p, c, ops) => c.bonus && p.stars >= c.bonus.s ? ops.concat(c.bonus.ops) : ops; // effet, avec le bonus d'étoile s'il est acquis
  // Objectif commun, tiré au sort : 1 étoile par joueur au maximum. n = seuil du premier joueur, step = hausse à chaque réussite
  const GOALS = [ // un par poste (Technique, Embauche, Épices), un pour la roue, un pour le menu ; jamais la même condition qu'une recette de niveau 3
    { id: 'or', name: 'Maître des techniques', n: 2, step: 1, txt: k => `Avoir ${k} patchs Or sur votre roue` },
    { id: 'chefs', name: 'Brigade d’élite', n: 4, step: 1, txt: k => `Avoir ${k} chefs dans votre brigade` },
    { id: 'epices', name: 'Cuisine épicée', n: 9, step: 1, txt: k => `Avoir ${k} épices au total dans le coût des recettes de votre menu` },
    { id: 'service', name: 'Grand service', n: 5, step: 1, txt: k => `Faire sortir ${k} cuisiniers ensemble, en une seule rotation` },
    { id: 'signature', name: 'Cuisine d’auteur', n: 3, step: 1, txt: k => `Avoir ${k} recettes à effet Permanent dans votre menu` },
  ], GOAL = Object.fromEntries(GOALS.map(g => [g.id, g]));
  const hasPerm = (p, k) => p.menu.some(id => id && CARD[id].perm === k);
  const nPatch = p => p.wheel.reduce((s, w) => s + w.length, 0);
  const patchSpots = (G, p) => { const o = [5, 4, 3, 2, 1, 0].filter(i => p.wheel[i].length < MAXPATCH); const far = o.filter(i => i + 1 >= G.opts.patchFrom); return far.length ? far : o.slice(0, 1); };
  const onWheel = p => p.cooks.filter(c => c.pos).length;
  const seuil = (G, p) => p.ts < G.opts.seuils.length ? G.opts.seuils[p.ts] : null; // prochaine case étoile de la piste pour ce joueur
  function legalCells(p) {
    if (p.menu.every(x => !x)) return [0, 3, 6];
    const out = []; for (let i = 0; i < 9; i++) if (!p.menu[i] && NB[i].some(n => p.menu[n])) out.push(i);
    return out;
  }
  function xval(p, x, cell) {
    if (x === 'm') return diffTags(p.menu);
    if (x === 'dr' || x === 'dc') return diffTags(LINES[x === 'dr' ? Math.floor(cell / 3) : 3 + cell % 3].map(i => p.menu[i]));
    if (x[0] === 'l') return [...new Set([...LINES[Math.floor(cell / 3)], ...LINES[3 + cell % 3]])].reduce((v, i) => v + tagN(p.menu[i], x[1]), 0); // cette recette comprise
    const adj = cell == null ? [] : NB[cell].map(n => p.menu[n]);
    if (x[0] === 'a') return sumTag(adj, x[1]);
    if (x[0] === 't') return sumTag(p.menu, x[1]);
    if (x === 'd') return diffTags(adj);
    if (x === 'w') return onWheel(p);
    if (x === 'g') return nPatch(p);
    if (x === 'f') return nFull(p);
    if (x === 'v') return nCover(p);
    if (x === 'n') return p.menu.filter(id => id && CARD[id].lvl === 2).length;
    return 0;
  }
  // Durée d'un poste pour un cuisinier donné : chaque grade en trop fait gagner 1 secteur (minimum 1)
  function slotTime(G, p, card, s, g) { return Math.max(1, Math.min(SECT, s.t + G.opts.slow) - Math.max(0, g - s.g) * G.opts.excess - (card.t.M && hasPerm(p, 'gradeM') ? 1 : 0)); }
  // Affectation automatique : postes les plus exigeants d'abord, plus petit grade suffisant (ou le plus fort si fast)
  function autoAssign(p, card, fast, def) {
    const free = p.cooks.map((c, i) => [c, i]).filter(([c]) => !c.pos), out = Array(card.slots.length).fill(-1);
    for (const si of card.slots.map((s, i) => i).sort((a, b) => card.slots[b].g - card.slots[a].g || card.slots[b].t - card.slots[a].t)) {
      let best = -1; for (let k = 0; k < free.length; k++) { const g = free[k][0].g; if (g < card.slots[si].g) continue; if (best < 0 || (fast ? g > free[best][0].g : g < free[best][0].g)) best = k; }
      if (best < 0 && def) for (let k = 0; k < free.length; k++) if (best < 0 || free[k][0].g > free[best][0].g) best = k; // personne d'assez gradé : le plus gradé, contre des épices
      if (best < 0) return null; out[si] = free[best][1]; free.splice(best, 1);
    }
    return out;
  }
  function missing(p, card) { let m = 0, j = p.menu.reduce((s, id) => s + (id ? (CARD[id].t.J || 0) : 0), 0); for (const k in card.req) { const have = p.menu.reduce((s, id) => s + (id ? (CARD[id].t[k] || 0) : 0), 0); m += Math.max(0, card.req[k] - have); } return Math.max(0, m - j) + (card.star && p.stars < card.star ? 1 : 0); } // l'étoile demandée se remplace comme un tag, mais pas par un Joker
  const slotDef = (p, sl, g) => Math.max(0, sl.g - g); // grades à payer sur un poste
  const deficit = (p, card, as) => as ? card.slots.reduce((s, sl, i) => s + slotDef(p, sl, p.cooks[as[i]].g), 0) : 0;
  const spiceCost = (G, p, card, as) => Math.max(0, card.sp - (card.lvl === 3 && hasPerm(p, 'gala') ? 2 : 0)) + missing(p, card) * G.opts.bypass + deficit(p, card, as) * G.opts.gradeUp;
  // État d'une condition d'étoile : {have, need}. assign : cuisiniers prévus (pour les secteurs occupés)
  function condVal(G, p, card, cell, assign) {
    const c = card.cond, m = p.menu.slice(); if (cell != null) m[cell] = card.id;
    const adj = cell == null ? [] : NB[cell].map(n => p.menu[n]);
    let h = 0;
    if (c.t === 'line') h = Math.max(...LINES.filter(l => cell == null || l.includes(cell)).map(l => sumTag(l.map(i => m[i]), c.tag)));
    else if (c.t === 'count') h = sumTag(m, c.tag) + (cell == null ? tagN(card.id, c.tag) : 0);
    else if (c.t === 'around') h = diffTags(adj);
    else if (c.t === 'empty') h = onWheel(p) ? 0 : 1;
    else if (c.t === 'few') return { have: +(onWheel(p) <= c.n), need: 1 };
    else if (c.t === 'adj2') h = adj.filter(id => id && CARD[id].lvl >= 2).length;
    else if (c.t === 'corners') h = CORNERS.filter(i => m[i]).length;
    else if (c.t === 'gold') h = p.wheel.reduce((s, w) => s + w.filter(q => PATCH[q].tier === 3).length, 0);
    else if (c.t === 'patches') h = nPatch(p);
    else if (c.t === 'full') h = nFull(p);
    else if (c.t === 'cover') h = nCover(p);
    else if (c.t === 'sets') { h = [1, 2, 3].reduce((v, g) => v + Math.min(c.n, p.cooks.filter(k => k.g === g).length), 0); return { have: h, need: 3 * c.n }; }
    else if (c.t === 'sectors') { const s = new Set(p.cooks.filter(k => k.pos).map(k => k.pos)); if (assign) card.slots.forEach((sl, i) => s.add(slotTime(G, p, card, sl, p.cooks[assign[i]].g))); h = s.size; }
    const need = c.n; return { have: Math.min(h, need), need };
  }
  // Peut-on cuisiner ? Renvoie {ok, why, assign, cells, spice}
  function canCook(G, p, id, assign) {
    const card = CARD[id], as = assign || autoAssign(p, card) || (G.opts.gradeUp ? autoAssign(p, card, false, true) : null), sp = spiceCost(G, p, card, as);
    const r = { ok: false, why: '', assign: as, cells: [], spice: sp, miss: missing(p, card), def: deficit(p, card, as) };
    r.cells = legalCells(p); if (card.lvl === 3 && !G.opts.later) { let top = null; r.cells = r.cells.filter(c => { const v = condVal(G, p, card, c, as); if (!top || v.have > top.have) top = v; return v.have >= v.need; }); if (!r.cells.length) { r.why = top && top.need > 1 ? `Condition ${top.have}/${top.need}` : 'Condition non remplie'; return r; } }
    if (!as || (!G.opts.gradeUp && r.def)) { r.why = p.cooks.length < card.slots.length ? 'Brigade trop petite' : autoAssign({ ...p, cooks: p.cooks.map(c => ({ ...c, pos: 0 })) }, card) ? 'Cuisiniers occupés' : 'Niveaux insuffisants'; return r; }
    if (r.miss > G.opts.bypassMax && !hasPerm(p, 'troc')) { r.why = `${r.miss} prérequis manquants`; return r; }
    if (p.spice < sp) { r.why = p.spice < card.sp ? 'Épices insuffisantes' : r.def ? 'Niveaux insuffisants' : 'Prérequis non rempli'; return r; }
    r.ok = true; return r;
  }

  /* ---------- Étoiles ---------- */
  function addStar(G, p, how) {
    p.stars++; p.st.starAt.push(G.turn); p.st.how.push(how); log(G, `gagne une étoile (${{ piste: 'piste de renommée', recette: 'recette étoilée', menu: 'menu complet', roue: 'roue équipée', objectif: 'objectif commun' }[how]}) : ${p.stars}/${G.opts.stars}`);
    if (p.stars >= G.opts.stars) { G.q = []; G.pending = null; finish(G); }
  }
  function addRen(G, p, n) { p.ren = Math.min(G.opts.track, p.ren + n); while (!G.over && seuil(G, p) != null && p.ren >= seuil(G, p)) { const t = p.ts++; addStar(G, p, 'piste'); const b = G.tbonus[t]; if (!G.over && b && b.by == null) { G.tbonus = G.tbonus.slice(); G.tbonus[t] = { ...b, by: G.players.findIndex(q => q.name === p.name) }; log(G, `premier sur la case étoile ${G.opts.seuils[t]} : ${TBONUS[b.id].txt}`); G.q.push(...TBONUS[b.id].ops.map(o => ({ ...o, src: 'case étoile' }))); } } }

  /* ---------- Effets ---------- */
  function log(G, t) { if (G.quiet) return; G.log.push({ p: G.cur, turn: G.turn, t }); if (G.log.length > 250) G.log.shift(); }
  const hireLevel = (p, g) => Math.min(MAXG, g + (hasPerm(p, 'plus') ? 1 : 0)); // niveau réellement embauché
  function hire(G, p, g, src) { g = hireLevel(p, g); p.cooks.push({ g, pos: 0 }); if (hasPerm(p, 'accueil')) { p.spice++; log(G, '+1 épice (Soupe à l’oignon)'); } log(G, `embauche 1 ${GRADES[g]}`); }
  function rotate(G, p, why) {
    p.st[why]++; const out = p.cooks.filter(c => c.pos === 1); p.st.rel += out.length; if (!out.length && !p.wheel[0].length) p.st.idle++;
    const s = p.wheel.shift(), nOut = onWheel(p); p.wheel.push(s);
    for (const c of p.cooks) if (c.pos) c.pos--;
    log(G, `la roue tourne${out.length ? ` : ${out.length} ${pl(out.length, 'cuisinier sort', 'cuisiniers sortent')}` : ''}`);
    goalCheck(G, p, out.length); if (G.over) return;
    const ops = [], fire = (list, gone, echo) => { for (const q of list) for (const o of PATCH[q].ops) { const src = 'Patch ' + TIERS[PATCH[q].tier];
      if (o.k === 'Y') { if (!echo) fire(p.wheel[0], 0, true); continue; } // écho : les patchs du secteur suivant, sans leur faire quitter la roue
      p.st.trig++; ops.push(o.x ? { ...o, x: null, n: o.n * (o.x === 'o' ? gone : o.x === 'z' ? +!gone : nOut), src } : { ...o, src }); } };
    fire(s, out.length, false);
    for (const id of p.menu) if (id && CARD[id].exit) { const c = CARD[id], w = c.exit.w, k = w[0] === 'g' ? out.filter(x => x.g === +w[1]).length : w === 'n2' ? +(out.length >= 2) : +!out.length; if (k) { p.st.exit++; ops.push(...c.exit.ops.map(o => ({ ...o, n: o.n * k, src: c.name }))); } }
    G.q.unshift(...ops);
  }
  // recettes étoilées en attente : l'étoile posée sur la carte est gagnée dès que la condition est remplie
  const goalNeed = G => GOAL[G.goal.id].n + G.goal.done * GOAL[G.goal.id].step; // le seuil monte à chaque joueur qui réussit l'objectif
  function goalVal(p, id, out) {
    if (id === 'or') return p.wheel.reduce((n, w) => n + w.filter(q => PATCH[q].tier === 3).length, 0); // un objectif par poste, un pour la roue, un pour le menu
    if (id === 'chefs') return p.cooks.filter(c => c.g === MAXG).length; if (id === 'epices') return p.menu.reduce((n, x) => n + (x ? CARD[x].sp : 0), 0); // coût imprimé sur les cartes, donc vérifiable à tout moment
    if (id === 'service') return out || 0;
    return p.menu.filter(x => x && (CARD[x].perm || CARD[x].exit)).length;
  }
  function goalCheck(G, p, out) { if (!G.goal || p.gstar || G.over || goalVal(p, G.goal.id, out) < goalNeed(G)) return; p.gstar = true; G.goal = { ...G.goal, done: G.goal.done + 1 }; addStar(G, p, 'objectif'); }
  function starCheck(G, p) { goalCheck(G, p); for (const id of p.wait.slice()) { if (G.over) return; const v = condVal(G, p, CARD[id], p.menu.indexOf(id), null); if (v.have >= v.need) { p.wait = p.wait.filter(x => x !== id); addStar(G, p, 'recette'); } } }
  function run(G) { // exécute la file d'effets jusqu'au prochain choix
    const p = G.players[G.cur]; let guard = 0;
    starCheck(G, p);
    while (!G.over && !G.pending && G.q.length && guard++ < 60) {
      const o = G.q.shift(), n = o.x ? o.n * xval(p, o.x, o.cell) : o.n; if (!n) continue;
      if (o.k === 'S') { p.spice += n; log(G, `+${n} ${pl(n, 'épice', 'épices')}${o.src ? ` (${o.src})` : ''}`); }
      else if (o.k === 'H') for (let i = 0; i < n / o.n; i++) hire(G, p, o.n, o.src);
      else if (o.k === 'W') for (let i = 0; i < n; i++) rotate(G, p, o.col ? 'col' : 'fx');
      else if (o.k === 'R') { log(G, `+${n} renommée${o.src ? ` (${o.src})` : ''}`); addRen(G, p, n); }
      else if (o.k === 'E') { if (onWheel(p)) G.pending = { t: 'eject', n, src: o.src }; }
      else if (o.k === 'D') { const max = Math.min(n, p.spice); if (max) G.pending = { t: 'spend', n: max, src: o.src }; } // dépenser des épices contre de la renommée
      else if (o.k === 'B') { if (p.posts.emb + p.posts.epi + p.posts.tec) G.pending = { t: 'post', n: 1, src: o.src }; }
      else if (o.k === 'A') { if (onWheel(p)) G.pending = { t: 'adv', n, src: o.src }; }
      else if (o.k === 'U') { if (p.cooks.some(c => c.g < MAXG)) G.pending = { t: 'up', n, src: o.src }; } // disponible ou sur la roue
      else if (o.k === 'F') { starCheck(G, p); if (!G.over) { log(G, 'complète son menu : fin de la partie'); G.full = G.cur; finish(G); } }
      else if (o.k === 'T') { if (p.wheel.some(w => w.length < MAXPATCH) && [1, 2, 3].some(t => t <= o.n && G.patches[t].length)) G.pending = { t: 'patch', max: o.n, src: o.src }; }
      starCheck(G, p);
    }
    if (G.over) return;
    if (!G.pending && G.phase === 'mainq') G.phase = 'end';
    if (!G.pending && G.phase === 'smallq') G.phase = 'main';
  }
  const tierAt = r => r >= 5 ? 3 : r >= 3 ? 2 : r >= 1 ? 1 : 0;
  function postOps(post, r) { return r < 1 ? [] : post === 'emb' ? [{ k: 'H', n: tierAt(r) }] : post === 'epi' ? [{ k: 'S', n: tierAt(r) }] : [{ k: 'T', n: tierAt(r) }]; }

  /* ---------- Actions ---------- */
  function act(G, a) {
    if (G.over) return false; const p = G.players[G.cur];
    if (G.pending) {
      const P = G.pending;
      if (a.type === 'skip') { G.pending = null; run(G); return true; }
      if (P.t === 'patch' && a.type === 'patch') {
        const id = G.patches[a.tier] && G.patches[a.tier][a.i]; if (!id || a.tier > P.max || !patchSpots(G, p).includes(a.s)) return false;
        G.patches[a.tier].splice(a.i, 1); fillPatch(G, a.tier); p.wheel[a.s].push(id); p.st.patch++; log(G, `pose un patch ${TIERS[a.tier]} sur le secteur ${a.s + 1}`); if (G.opts.third === 'roue' && !p.wstar && nFull(p) >= G.opts.wheelStar) { p.wstar = true; addStar(G, p, 'roue'); if (G.over) return true; } if (hasPerm(p, 'pose1')) { p.spice++; log(G, '+1 épice (Ti-punch)'); } G.pending = null; run(G); return true;
      }
      if (P.t === 'adv' && a.type === 'adv') { // un seul cuisinier avance de tous les secteurs ; le surplus est perdu
        const c = p.cooks[a.c]; if (!c || !c.pos) return false; c.pos = Math.max(0, c.pos - P.n); if (!c.pos) { p.st.rel++; log(G, `un ${GRADES[c.g]} sort de la roue`); }
        G.pending = null; run(G); return true;
      }
      if (P.t === 'eject' && a.type === 'eject') {
        const c = p.cooks[a.c]; if (!c || !c.pos) return false; c.pos = 0; P.n--; p.st.rel++; log(G, `éjecte un ${GRADES[c.g]} de la roue`);
        if (!P.n || !onWheel(p)) { G.pending = null; run(G); } return true;
      }
      if (P.t === 'spend' && a.type === 'spend') { const k = +a.n; if (!(k > 0 && k <= P.n && k <= p.spice)) return false; p.spice -= k; G.pending = null; log(G, `dépense ${k} ${pl(k, 'épice', 'épices')} : +${k} renommée${P.src ? ` (${P.src})` : ''}`); addRen(G, p, k); if (!G.over) run(G); return true; }
      if (P.t === 'post' && a.type === 'post') { const k = p.posts[a.post]; if (!k) return false; G.q.unshift(...(a.post === 'emb' && k >= MAXRANK ? [{ k: 'U', n: 2 }] : postOps(a.post, k))); G.pending = null; run(G); return true; }
      if (P.t === 'up' && a.type === 'up') {
        const c = p.cooks[a.c]; if (!c || c.g >= MAXG) return false; c.g = Math.min(MAXG, c.g + P.n); log(G, `un cuisinier passe ${GRADES[c.g]}`); G.pending = null; run(G); return true;
      }
      return false;
    }
    if (a.type === 'small' && G.phase === 'small') {
      const k = G.small[a.i]; if (!k) return false; const post = k === 'joker' ? a.post : k; if (!POSTS[post]) return false;
      G.small.splice(a.i, 1); fillSmall(G);
      const full = post === 'emb' && p.posts.emb >= MAXRANK, before = Math.min(p.posts.emb, p.posts.epi, p.posts.tec), r = Math.min(MAXRANK, p.posts[post] + 1); if (p.posts[post] >= MAXRANK) G.smallDiscard.push(k); p.posts[post] = r; log(G, `prend ${k === 'joker' ? 'un Chef invité pour le poste ' : ''}${POSTS[post]} (rang ${r})`);
      G.q.push(...(full ? [{ k: 'U', n: 2, src: 'poste Embauche plein' }] : postOps(post, k === 'joker' ? r - 1 : r))); if (Math.min(p.posts.emb, p.posts.epi, p.posts.tec) > before) { G.q.push({ k: 'W', n: 1, col: true }); if (hasPerm(p, 'colonne')) G.q.push({ k: 'A', n: 2, src: 'Crème brûlée' }); }
      G.phase = 'smallq'; run(G); return true;
    }
    if (a.type === 'swap' && !G.swapped && G.opts.swap && p.spice >= G.opts.swap && (G.phase === 'small' || G.phase === 'main')) {
      const id = G.river[a.L][a.i]; if (!id || !G.deck[a.L].length) return false; p.spice -= G.opts.swap; G.swapped = true; G.deck[a.L].unshift(id); G.river[a.L][a.i] = G.deck[a.L].pop(); log(G, `remplace ${CARD[id].name} par ${CARD[G.river[a.L][a.i]].name}`); return true;
    }
    if (G.phase !== 'main') { if (a.type === 'end' && G.phase === 'end') { endTurn(G); return true; } return false; }
    if (a.type === 'turn') { if (hasPerm(p, 'tour')) G.q.push({ k: 'S', n: 1, src: 'Thé à la menthe' }); G.phase = 'mainq'; rotate(G, p, 'turn'); run(G); return true; }
    if (a.type === 'cook') {
      const id = G.river[a.L][a.i]; if (!id) return false; const card = CARD[id], as = a.assign || canCook(G, p, id).assign; if (!as) return false;
      if (new Set(as).size !== card.slots.length || as.some((ci, i) => !p.cooks[ci] || p.cooks[ci].pos || (!G.opts.gradeUp && p.cooks[ci].g < card.slots[i].g))) return false;
      const r = canCook(G, p, id, as); if (!r.ok || !r.cells.includes(a.cell)) return false;
      p.spice -= r.spice; if (r.miss) p.st.bypass++; if (r.def) p.st.def += r.def; const times = card.slots.map((s, i) => slotTime(G, p, card, s, p.cooks[as[i]].g));
      as.forEach((ci, i) => { p.cooks[ci].pos = times[i]; });
      const lg = lineGain(G, p, id, a.cell); p.menu[a.cell] = id; p.st.lines += lg; p.st.cook++; for (const [t, k, o] of TAGPERM) if (card.t[t] || card.t.J) { const h = p.menu.find((x, i) => x && i !== a.cell && CARD[x].perm === k); if (h) G.q.push({ k: o, n: 1, src: CARD[h].name }); } G.river[a.L].splice(a.i, 1); if (G.deck[a.L].length) G.river[a.L].splice(a.i, 0, G.deck[a.L].pop());
      log(G, `cuisine ${card.name}${card.ren ? ` (+${card.ren} renommée)` : ''}`); if (lg) log(G, `complète une ligne de son menu : +${lg} renommée`);
      if (card.lvl === 3) { if (G.opts.later) { p.wait = p.wait.concat(id); starCheck(G, p); } else addStar(G, p, 'recette'); } if (G.over) return true;
      addRen(G, p, card.ren + lg); if (G.over) return true;
      if (card.imm) G.q.push(...fxOps(p, card, card.imm).map(o => ({ ...o, cell: a.cell, src: card.name })));
      if (p.menu.every(Boolean)) { p.st.full++; if (G.opts.third === 'menu') addStar(G, p, 'menu'); else if (G.opts.menuBonus) addRen(G, p, G.opts.menuBonus); if (G.over) return true; if (G.opts.menuEnd === 'fin') G.q.push({ k: 'F', n: 1 }); }
      G.phase = 'mainq'; run(G); return true;
    }
    return false;
  }
  const TAGPERM = [['P', 'entree', 'U'], ['M', 'plat', 'R'], ['S', 'dessert', 'A'], ['C', 'boisson', 'S']]; // permanents « chaque fois que vous cuisinez une autre recette avec… » (le Joker compte)
  function endTurn(G) {
    G.cur = (G.cur + 1) % G.players.length; if (G.cur === G.start) { if (G.turn >= 60) return finish(G); G.turn++; }
    G.phase = 'small'; G.swapped = false;
  }
  function ranking(G) { return G.players.map((p, i) => ({ i, name: p.name, stars: p.stars, ren: renown(p), spice: p.spice })).sort((a, b) => b.stars - a.stars || b.ren - a.ren || b.spice - a.spice); }
  function finish(G) { G.over = true; G.phase = 'end'; G.rank = ranking(G); G.winner = G.rank[0].i; G.log.push({ p: G.winner, turn: G.turn, t: 'remporte la partie' }); }

  /* ---------- Bots ---------- */
  const CV = [0, 5, 9, 13];
  function cloneFor(G) { // copie légère : seul le joueur courant est modifié
    const p = G.players[G.cur], q = { ...p, cooks: p.cooks.map(c => ({ ...c })), posts: { ...p.posts }, wheel: p.wheel.map(w => w.slice()), menu: p.menu.slice(), wait: p.wait.slice(), st: { ...p.st, starAt: [...p.st.starAt], how: [...p.st.how] } };
    return { ...G, quiet: true, log: [], q: G.q.slice(), pending: G.pending ? { ...G.pending } : null, players: G.players.map((x, i) => i === G.cur ? q : x), river: G.river.map(a => a && a.slice()), deck: G.deck.map(a => a && a.slice(-3)), small: G.small.slice(), smallDeck: G.smallDeck.slice(-8), smallDiscard: [], patches: G.patches.map(a => a && a.slice()), pdeck: G.pdeck.map(a => a && a.slice(-2)) };
  }
  function starProg(G, p, card) {
    const as = autoAssign({ ...p, cooks: p.cooks.map(c => ({ ...c, pos: 0 })) }, card); let best = 0;
    for (const c of legalCells(p)) { const v = condVal(G, p, card, c, null); best = Math.max(best, v.have / v.need); }
    if (G.opts.later) best = .55 + .45 * best; else if (card.cond.t === 'empty') best = 1 - onWheel(p) / p.cooks.length * .7; if (card.cond.t === 'sectors') best = .75;
    const gr = card.slots.map(s => s.g).sort((a, b) => b - a), own = p.cooks.map(c => c.g).sort((a, b) => b - a), gd = as ? 1 : gr.reduce((s, g, i) => s + Math.min(1, (own[i] || 0) / g), 0) / gr.length * .85;
    const free = as && autoAssign(p, card) ? 1 : .85, sp = Math.min(1, (p.spice + 2) / (card.sp + 2));
    return best * gd * free * (.7 + .3 * sp);
  }
  function patchVal(G, p, id) { const q = PATCH[id], o = q.ops[0], low = p.ts < G.opts.seuils.length;
    return [0, 4.5, 7.5, 11][q.tier] + (o.k === 'R' ? (p.plan === 'ren' ? 9 : low ? 1.5 : -3) : o.k === 'T' ? (nPatch(p) < 8 ? 0 : -4) : o.k === 'S' ? -1 : 0); }
  function linesValue(p) { let v = 0; for (const l of LINES) { const f = l.map(i => p.menu[i]).filter(Boolean); if (f.length === 2) { const n = { P: 0, M: 0, S: 0, C: 0, J: 0 }; for (const id of f) for (const k in CARD[id].t) n[k] += CARD[id].t[k]; const a = [n.P, n.M, n.S, n.C]; v += [0, .2, 1.4, 2.6][Math.min(3, Math.max(...a) + n.J)] + (a.filter(Boolean).length + n.J >= 3 ? 1.3 : a.filter(Boolean).length + n.J === 2 ? .7 : 0); } } return v; }
  function evalP(G, p, noise) {
    let v = p.stars * 130; if (p.stars >= G.opts.stars) return 1e6;
    for (const c of p.cooks) v += CV[c.g] - c.pos * 1.15;
    v += Math.min(p.spice, 6) * 1.5 + Math.max(0, p.spice - 6) * .5;
    p.wheel.forEach((w, i) => { for (const q of w) v += patchVal(G, p, q) - i * .25; });
    if (p.plan === 'ren') { // simulation : vise la piste de renommée seule (strategies.js)
      v += p.ren * 15 + Math.min(p.spice, 5) * 1.5; let n = 0; for (const id of p.menu) if (id) { n++; const c = CARD[id]; v += c.perm === 'ligne' ? 14 : c.exit && c.exit.ops[0].k === 'R' ? 9 : c.perm || c.exit ? 4 : 0; for (const k in c.t) v += c.t[k] * (k === 'M' ? 2.2 : 1.3); } v += Math.min(n, 8) * 1.5 + linesValue(p) * 1.6;
      return v + (noise ? noise() : 0); }
    const th = seuil(G, p); if (th != null) { const from = p.ts ? G.opts.seuils[p.ts - 1] : 0, x = Math.max(0, p.ren - from) / (th - from); v += 22 * x + 34 * x * x; } // piste de renommée
    const sp = G.river[3].map(id => starProg(G, p, CARD[id])).sort((a, b) => b - a); v += (sp[0] || 0) ** 2 * 45 + (sp[1] || 0) ** 2 * 18;
    for (const id of p.wait) if (p.menu.includes(id)) { const c = CARD[id], q = condVal(G, p, c, p.menu.indexOf(id), null), x = c.cond.t === 'empty' || c.cond.t === 'few' ? 1 - onWheel(p) / p.cooks.length : q.have / q.need; v += 35 + 55 * x * x; }
    if (G.goal && !p.gstar) { let h = goalVal(p, G.goal.id); if (G.goal.id === 'service') { const k = [0, 0, 0, 0, 0, 0, 0]; for (const c of p.cooks) if (c.pos) k[c.pos]++; h = Math.max(...k); } const x = Math.min(1, h / goalNeed(G)); v += 14 * x + 40 * x ** 3; }
    let n = 0; for (const id of p.menu) if (id) { n++; const c = CARD[id]; v += c.perm ? 5 : c.exit ? 5 : 0; for (const k in c.t) v += c.t[k] * (k === 'J' ? 2.2 : 1.4); }
    v += linesValue(p); // lignes en cours
    if (G.opts.third === 'menu') v += n * 1.5 + 45 * (n / 9) ** 3; else { v += Math.min(n, 8) * 1.5; if (G.opts.third === 'roue' && !p.wstar) { const x = p.wheel.reduce((a, w) => a.concat(w.length), []).sort((a, b) => b - a).slice(0, G.opts.wheelStar).reduce((a, b) => a + b, 0) / (2 * G.opts.wheelStar); v += 14 * x + 40 * x ** 3; } } const m = Math.min(p.posts.emb, p.posts.epi, p.posts.tec); v += (['emb', 'epi', 'tec'].filter(k => p.posts[k] > m).length) * 1.2;
    return v + (noise ? noise() : 0);
  }
  function botSpot(G, p) { // près de la sortie, sauf si ses recettes ou une étoile visible demandent d'empiler ou d'étaler
    const want = { f: 0, v: 0 }; for (const id of G.river[3]) { const t = CARD[id].cond.t; if (t === 'full') want.f += 2; if (t === 'cover') want.v += 2; }
    if (G.opts.third === 'roue' && !p.wstar) want.f += 2;
    let b = -1, bv = -1e9; for (const i of patchSpots(G, p)) { const v = -i * .5 + (p.wheel[i].length ? want.f : want.v); if (v > bv) { bv = v; b = i; } } return b;
  }
  function resolveBot(G) { // choix automatiques pour les effets
    const p = G.players[G.cur]; let guard = 0;
    while (G.pending && guard++ < 80) {
      const P = G.pending;
      if (P.t === 'patch') {
        let b = null; for (let t = P.max; t >= 1; t--) { G.patches[t].forEach((id, i) => { const s = botSpot(G, p); const val = patchVal(G, p, id); if (s >= 0 && (!b || val > b.val)) b = { type: 'patch', tier: t, i, s, val }; }); }
        if (!b || !act(G, b)) act(G, { type: 'skip' });
      } else if (P.t === 'spend') { let b = 0, bv = -1e9; for (let k = 0; k <= P.n; k++) { const q = { ...p, spice: p.spice - k, ren: p.ren + k }; const th = seuil(G, p), v = evalP(G, q) + (th != null && q.ren >= th ? 110 : 0); if (v > bv) { bv = v; b = k; } } act(G, b ? { type: 'spend', n: b } : { type: 'skip' });
      } else if (P.t === 'eject') { let b = -1, bv = -1; p.cooks.forEach((c, i) => { if (c.pos && c.pos * 2 + c.g > bv) { bv = c.pos * 2 + c.g; b = i; } }); act(G, { type: 'eject', c: b });
      } else if (P.t === 'post') { const v = { emb: p.posts.emb * (p.cooks.length < 8 ? 2.2 : 1.2), epi: p.posts.epi * (p.spice < 6 ? 1.4 : .5), tec: p.posts.tec && nPatch(p) < 10 ? 3 + p.posts.tec * 1.2 : 0 }; act(G, { type: 'post', post: Object.keys(v).filter(k => p.posts[k]).sort((a, b) => v[b] - v[a])[0] });
      } else if (P.t === 'adv') { // d'abord ceux que l'on peut sortir, les plus gradés en priorité
        let b = -1, bv = -1; p.cooks.forEach((c, i) => { if (!c.pos) return; const v = Math.min(c.pos, P.n) * 10 + (c.pos <= P.n ? 12 : 0) + c.g * 3; if (v > bv) { bv = v; b = i; } }); act(G, { type: 'adv', c: b });
      } else { // promotion : vers les grades demandés par les recettes étoilées visibles
        let b = -1, bv = -1; p.cooks.forEach((c, i) => { if (c.g >= MAXG) return; const v = Math.min(MAXG - c.g, P.n) * 10 + c.g - c.pos * .1; if (v > bv) { bv = v; b = i; } }); act(G, { type: 'up', c: b });
      }
    }
  }
  function mains(G) {
    const p = G.players[G.cur], out = [{ type: 'turn' }];
    for (const L of [3, 2, 1]) G.river[L].forEach((id, i) => { const r = canCook(G, p, id); if (!r.ok) return; for (const cell of r.cells) out.push({ type: 'cook', L, i, cell, assign: r.assign }); const f = autoAssign(p, CARD[id], true); if (f && f.join() !== r.assign.join()) { const r2 = canCook(G, p, id, f); if (r2.ok) out.push({ type: 'cook', L, i, cell: r2.cells[0], assign: f }); } });
    return out;
  }
  function bestMain(G, noise) { let b = null; for (const a of mains(G)) { const H = cloneFor(G); if (!act(H, a)) continue; resolveBot(H); const v = (H.over ? (H.winner === G.cur ? 1e6 : -1e6) : 0) + evalP(H, H.players[H.cur], noise) + (a.type === 'turn' ? .5 : 0); if (!b || v > b.v) b = { v, a }; } return b; }
  function botStep(G, lvl) { // joue une étape du bot : petite carte, puis action, puis fin
    if (G.over) return; const p = G.players[G.cur], noise = lvl === 'zen' ? () => Math.random() * 8 : null;
    if (G.pending) return resolveBot(G);
    if (G.phase === 'small') {
      let b = null; G.small.forEach((k, i) => { if (G.small.indexOf(k) !== i) return; for (const post of k === 'joker' ? ['emb', 'epi', 'tec'] : [k]) { const H = cloneFor(G); if (!act(H, { type: 'small', i, post })) continue; resolveBot(H); const m = H.over ? { v: 1e7 } : bestMain(H, noise); if (m && (!b || m.v > b.v)) b = { v: m.v, a: { type: 'small', i, post } }; } });
      act(G, b.a); resolveBot(G); return;
    }
    if (G.phase === 'main') {
      if (G.opts.swap && !G.swapped && p.spice >= G.opts.swap + 2 && G.deck[3].length) { // étoile visible hors de portée : on en change une
        const pr = G.river[3].map(id => starProg(G, p, CARD[id])); if (pr.length && Math.max(...pr) < .55 && p.menu.filter(Boolean).length >= 4) act(G, { type: 'swap', L: 3, i: pr.indexOf(Math.min(...pr)) });
      }
      const m = bestMain(G, noise); act(G, m.a); resolveBot(G); return;
    }
    if (G.phase === 'end') act(G, { type: 'end' });
  }
  function playout(names, opts, seed) { const G = newGame(names, opts, seed); let g = 0; while (!G.over && g++ < 2000) botStep(G); return G; }

  const API = { SECT, MAXPATCH, MAXRANK, GRADES, MAXG, TAGS, POSTS, TIERS, DEF, CARDS, CARD, PATCHES, PATCH, PERMS, NB, opsTxt, exitTxt, opTxt, condTxt, newGame, act, canCook, autoAssign, slotTime, spiceCost, missing, deficit, condVal, legalCells, LINES, lineKind, lineGain, renown, seuil, nPatch, nFull, nCover, patchSpots, TBONUS, slotDef, onWheel, xval, tagN, tierAt, postOps, hireLevel, GOALS, GOAL, goalVal, goalNeed, ranking, botStep, resolveBot, playout, hasPerm };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else window.Etoiles = API;
})();
