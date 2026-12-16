/* Renommée des lignes du menu : node lignes.js nbJoueurs nbParties [moteur] */
const E = require(process.argv[4] || '../../etoiles-engine.js'), n = +process.argv[2] || 3, N = +process.argv[3] || 400;
let pl = 0, comp = 0, lr = 0, ren = 0, win = [0, 0], los = [0, 0], first = [], turns = 0; const typ = { rien: 0, '3 différents': 0, '3 identiques': 0, 'les deux': 0 }, dist = {};
for (let s = 0; s < N; s++) {
  const G = E.newGame(Array.from({ length: n }, (_, i) => 'J' + i), {}, 11000 + s); let g = 0; const f = {};
  while (!G.over && g++ < 4000) {
    const i = G.cur, p = G.players[i], m = p.menu.slice(), k = p.st.cook, t = G.turn; E.botStep(G);
    if (p.st.cook > k) { const c = p.menu.findIndex((x, j) => x && x !== m[j]); if (c >= 0) for (const l of E.LINES) if (l.includes(c) && l.every(j => p.menu[j])) {
      comp++; f[i] = f[i] || t; const T = { P: 0, M: 0, S: 0, C: 0 }; let J = 0; for (const j of l) for (const q in E.CARD[p.menu[j]].t) q === 'J' ? J += E.CARD[p.menu[j]].t.J : T[q] += E.CARD[p.menu[j]].t[q];
      const a = Object.values(T), same = Math.max(...a) + J >= 3, nd = Math.min(4, a.filter(Boolean).length + J); typ[same && nd >= 3 ? 'les deux' : same ? '3 identiques' : nd >= 3 ? '3 différents' : 'rien']++; } }
  }
  turns += G.turn; G.players.forEach((p, i) => { pl++; lr += p.st.lines; ren += E.renown(p); const w = G.winner === i ? win : los; w[0] += p.st.lines; w[1]++; dist[p.st.lines] = (dist[p.st.lines] || 0) + 1; if (f[i]) first.push(f[i]); });
}
const r = x => x.toFixed(1), pc = x => Math.round(100 * x) + '%';
console.log(`${n}j manches ${r(turns / N)} | lignes complétées/joueur ${r(comp / pl)} (1re manche ${r(first.reduce((a, b) => a + b, 0) / first.length)}) | ${Object.entries(typ).map(([k, v]) => k + ' ' + pc(v / comp)).join(', ')} | renommée des lignes ${r(lr / pl)} sur ${r(ren / pl)} (${pc(lr / ren)}) | gagnant ${r(win[0] / win[1])}, autres ${r(los[0] / los[1])} | 0 renommée de ligne : ${pc((dist[0] || 0) / pl)} des joueurs`);
