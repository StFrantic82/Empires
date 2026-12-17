/* Objectifs communs : node objectifs.js nbJoueurs nbParties [id,id…] [seuil] — manche de la première réussite */
const E = require(process.env.MOTEUR || '../../etoiles-engine.js'), n = +process.argv[2] || 3, N = +process.argv[3] || 200, ids = process.argv[4] ? process.argv[4].split(',') : E.GOALS.map(g => g.id);
for (const id of ids) {
  if (process.argv[5]) E.GOAL[id].n = +process.argv[5]; const first = []; let win = 0, ok = 0, t = 0;
  for (let s = 0; s < N; s++) { const G = E.newGame(Array.from({ length: n }, (_, i) => 'J' + i), { goal: id }, 60000 + s); let g = 0, f = 0; while (!G.over && g++ < 4000) { const T = G.turn; E.botStep(G); if (!f && G.players.some(p => p.gstar)) f = T; } if (f) first.push(f); t += G.turn; ok += G.players.filter(p => p.gstar).length; if (G.players[G.winner].gstar) win++; }
  first.sort((a, b) => a - b); const q = x => first[Math.floor(x * (first.length - 1))];
  console.log(`${n}j ${E.GOAL[id].name} (${E.GOAL[id].n}) | jamais ${(100 - 100 * first.length / N).toFixed(0)} % | 1re réussite : au plus tôt manche ${first[0]}, 10 % ${q(.1)}, médiane ${q(.5)}, 90 % ${q(.9)} | avant la manche 5 : ${(100 * first.filter(x => x < 5).length / N).toFixed(0)} % | étoiles par partie ${(ok / N).toFixed(2)} | le gagnant l’a ${(100 * win / N).toFixed(0)} % | manches ${(t / N).toFixed(1)}`);
}
