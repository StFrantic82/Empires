/* Tours bloqués : node blocage.js nbJoueurs nbParties '{"maxCooks":5}' — que peut faire un joueur au moment de choisir entre cuisiner et tourner ? */
const E = require('../../etoiles-engine.js'), n = +process.argv[2] || 3, N = +process.argv[3] || 200, opts = JSON.parse(process.argv[4] || '{}');
let t = 0, none = 0, dispo = Array(10).fill(0), occ = 0, forced2 = 0, ch = 0, turns = 0, rot = 0, cook = 0, fb = 0, win = Array(n).fill(0), str = 0, maxstr = [];
for (let s = 0; s < N; s++) {
  const G = E.newGame(Array.from({ length: n }, (_, i) => 'J' + i), opts, 7000 + s), run = Array(n).fill(0), best = Array(n).fill(0); let g = 0;
  while (!G.over && g++ < 3000) {
    if (G.phase === 'main' && !G.pending) {
      const p = G.players[G.cur], free = p.cooks.filter(c => !c.pos).length, R = [1, 2, 3].flatMap(L => G.river[L]).map(id => E.canCook(G, p, id)), ok = R.filter(r => r.ok).length;
      t++; dispo[free]++; ch += ok; if (!ok) { none++; run[G.cur]++; best[G.cur] = Math.max(best[G.cur], run[G.cur]); if (R.some(r => r.why === 'Cuisiniers occupés' || r.why === 'Brigade trop petite')) occ++; } else run[G.cur] = 0;
    }
    E.botStep(G);
  }
  turns += G.turn; win[(G.winner - G.start + n) % n]++; maxstr.push(...best); for (const p of G.players) { rot += p.st.turn + p.st.col + p.st.fx; cook += p.st.cook; }
}
const pc = x => (100 * x / t).toFixed(0) + '%';
console.log(JSON.stringify(opts), '| manches', (turns / N).toFixed(1), '| recettes', (cook / N / n).toFixed(1), '| rotations', (rot / N / n).toFixed(1), '| cuisiniers disponibles 0/1/2/3/4+ :', [0, 1, 2, 3].map(i => pc(dispo[i])).join(' '), pc(dispo.slice(4).reduce((a, b) => a + b)), '| aucune recette possible', pc(none), '(faute de cuisiniers', pc(occ) + ')', '| recettes au choix', (ch / t).toFixed(1), '| 2 tours bloqués de suite', (100 * maxstr.filter(x => x >= 2).length / maxstr.length).toFixed(0) + '% des joueurs', '| places', win.map(w => (100 * w / N).toFixed(0) + '%').join('/'));
