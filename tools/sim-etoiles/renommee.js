/* Un bot qui vise la renommée seule : node renommee.js nbJoueurs nbParties [moteur] */
const E = require(process.argv[4] || '../../etoiles-engine.js'), n = +process.argv[2] || 3, N = +process.argv[3] || 300;
let win = 0, full = 0, turns = 0, ren = 0, at = [], lines = 0, fullN = 0; const used = {};
for (let s = 0; s < N; s++) {
  const G = E.newGame(Array.from({ length: n }, (_, i) => 'J' + i), {}, 9000 + s), me = s % n, p = G.players[me]; p.plan = 'ren'; let g = 0;
  while (!G.over && g++ < 4000) E.botStep(G);
  const q = G.players[me], k = q.st.how.filter(x => x === 'piste').length; if (G.winner === me) { win++; if (k === 3) { full++; at.push(G.turn); } }
  G.players.forEach((x, i) => { if (i !== me && i === G.winner && x.st.how.every(h => h === 'piste')) fullN++; });
  turns += G.turn; ren += E.renown(q); lines += q.st.lines; for (const id of q.menu) if (id) used[E.CARD[id].name] = (used[E.CARD[id].name] || 0) + 1;
}
const f = x => x.toFixed(1), av = a => a.length ? f(a.reduce((x, y) => x + y) / a.length) : '–';
console.log(`${n}j bot renommée : gagne ${f(100 * win / N)} % (équitable ${Math.round(100 / n)} %), dont 3 étoiles de piste ${f(100 * full / N)} % (manche ${av(at)}) | renommée finale ${f(ren / N)}, dont lignes ${f(lines / N)} | manches ${f(turns / N)} | adversaires gagnant par la piste seule ${f(100 * fullN / N)} %`);
if (process.argv[5]) console.log('cartes', Object.entries(used).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => k + ' ' + Math.round(100 * v / N) + '%').join(', '));
