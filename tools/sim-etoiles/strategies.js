/* Stratégies forcées : node strategies.js nbJoueurs nbParties — un joueur suit une consigne, les autres jouent normalement */
const E = require('../../etoiles-engine.js'), n = +process.argv[2] || 3, N = +process.argv[3] || 300;
const small = pref => (G, p) => { if (G.phase !== 'small' || G.pending) return false; for (const k of pref(p)) { const i = G.small.indexOf(k); if (i >= 0) return E.act(G, { type: 'small', i }); } return false; };
const S = {
  'normal (témoin)': () => false,
  'Embauche d’abord': small(() => ['emb']), 'Épices d’abord': small(() => ['epi']), 'Technique d’abord': small(() => ['tec']),
  'sans Embauche': small(p => ['tec', 'epi']), 'sans Épices': small(() => ['tec', 'emb']), 'sans Technique': small(() => ['emb', 'epi']),
  'colonnes (3 postes égaux)': small(p => ['emb', 'epi', 'tec'].sort((a, b) => p.posts[a] - p.posts[b])),
  'rue : cuisine dès que possible': (G, p) => { if (G.phase !== 'main' || G.pending) return false; let b = null; for (const L of [1, 2, 3]) G.river[L].forEach((id, i) => { const r = E.canCook(G, p, id); if (r.ok) for (const cell of r.cells) { const v = E.lineGain(G, p, id, cell) * 3 + E.CARD[id].ren * 2 - L; if (!b || v > b.v) b = { v, a: { type: 'cook', L, i, cell, assign: r.assign } }; } }); return b ? E.act(G, b.a) : false; },
  'tourne 1 tour sur 2': (G, p) => G.phase === 'main' && !G.pending && G.turn % 2 === 0 && E.act(G, { type: 'turn' }),
};
for (const [name, f] of Object.entries(S)) {
  let win = 0, turns = 0, ren = 0, cook = 0; const how = {};
  for (let s = 0; s < N; s++) {
    const G = E.newGame(Array.from({ length: n }, (_, i) => 'J' + i), {}, 8000 + s), me = s % n; let g = 0;
    while (!G.over && g++ < 4000) if (!(G.cur === me && f(G, G.players[me]))) E.botStep(G);
    const p = G.players[me]; if (G.winner === me) { win++; for (const h of p.st.how) how[h] = (how[h] || 0) + 1; } turns += G.turn; ren += E.renown(p); cook += p.st.cook;
  }
  console.log(name.padEnd(27), 'gagne', (100 * win / N).toFixed(0).padStart(3) + '%', `(équitable ${Math.round(100 / n)} %)`, '| manches', (turns / N).toFixed(1), '| recettes', (cook / N).toFixed(1), '| renommée', (ren / N).toFixed(1), '| étoiles des victoires', Object.entries(how).map(([k, v]) => k + ' ' + (v / win).toFixed(1)).join(', '));
}
