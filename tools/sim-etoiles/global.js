/* Bilan complet : node global.js nbJoueurs nbParties graine > out.json ; node global.js lire a.json b.json … */
const E = require(process.env.MOTEUR || '../../etoiles-engine.js'), fs = require('fs');
if (process.argv[2] === 'lire') {
  const R = process.argv.slice(3).map(f => JSON.parse(fs.readFileSync(f))), M = { n: R[0].n, N: 0, turns: 0, seat: [], card: {}, patch: {}, goal: {}, how: {}, fin: 0 };
  const add = (a, b, top) => { for (const k in b) if (typeof b[k] === 'object') add(a[k] = a[k] || (Array.isArray(b[k]) ? [] : {}), b[k]); else if (!top || k !== 'n') a[k] = (a[k] || 0) + b[k]; }; R.forEach(r => add(M, r, true));
  const pc = (a, b) => (100 * a / b).toFixed(0) + '%', base = 100 / M.n;
  console.log(`${M.n}j, ${M.N} parties | manches ${(M.turns / M.N).toFixed(2)} | ordre ${M.seat.map(x => pc(x, M.N)).join(' / ')} | fin par menu plein ${pc(M.fin, M.N)}`);
  console.log('victoires :', Object.entries(M.how).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + pc(v, M.N)).join(', '));
  console.log('objectif : réussi par le gagnant / par personne :', Object.entries(M.goal).map(([k, v]) => `${k} ${pc(v.win, v.n)} / ${pc(v.none, v.n)} (manche ${(v.t / Math.max(1, v.ok)).toFixed(1)})`).join(', '));
  for (const l of [1, 2, 3]) { const L = E.CARDS.filter(c => c.lvl === l), T = L.reduce((s, c) => [s[0] + (M.card[c.id] || { n: 0 }).n, s[1] + (M.card[c.id] || { w: 0 }).w], [0, 0]), m = T[1] / T[0];
    console.log(`Niveau ${l}, moyenne ${(100 * m).toFixed(0)}% :`, L.map(c => { const x = M.card[c.id] || { n: 1, w: 0 }, p = x.w / x.n, z = (p - m) / Math.sqrt(m * (1 - m) / x.n); return { c, x, p, z }; }).sort((a, b) => b.p - a.p).map(({ c, x, p, z }) => `${c.name} ${(100 * p).toFixed(0)}% [${(x.n / M.N).toFixed(2)}${Math.abs(z) > 3 ? (z > 0 ? ' ++' : ' --') : ''}]`).join(', ')); }
  for (const t of [1, 2, 3]) console.log('Patchs ' + E.TIERS[t], E.PATCHES.filter(q => q.tier === t).map(q => { const x = M.patch[q.id] || { n: 1, w: 0 }; return `${E.opsTxt(q.ops)} ${pc(x.w, x.n)} [${(x.n / M.N).toFixed(2)}]`; }).join(' | '));
  process.exit();
}
const n = +process.argv[2] || 3, N = +process.argv[3] || 300, S = +process.argv[4] || 100000, O = { n, N, turns: 0, seat: Array(n).fill(0), card: {}, patch: {}, goal: {}, how: {}, fin: 0 };
for (let s = 0; s < N; s++) {
  const G = E.newGame(Array.from({ length: n }, (_, i) => 'J' + i), {}, S + s), C = G.players.map(() => new Set()), g = O.goal[G.goal.id] = O.goal[G.goal.id] || { n: 0, win: 0, none: 0, ok: 0, t: 0 }; let k = 0; const gs = {};
  while (!G.over && k++ < 4000) { const i = G.cur, p = G.players[i]; E.botStep(G); p.menu.forEach(x => x && C[i].add(x)); if (p.gstar && !gs[i]) { gs[i] = 1; g.ok++; g.t += G.turn; } }
  O.turns += G.turn; O.seat[(G.winner - G.start + n) % n]++; if (G.full != null) O.fin++; const w = G.players[G.winner], h = w.st.how.slice().sort().join('+'); O.how[h] = (O.how[h] || 0) + 1;
  g.n++; if (w.gstar) g.win++; if (!G.players.some(p => p.gstar)) g.none++;
  G.players.forEach((p, i) => { for (const id of C[i]) { const x = O.card[id] = O.card[id] || { n: 0, w: 0 }; x.n++; if (i === G.winner) x.w++; } for (const id of p.wheel.flat()) { const x = O.patch[id] = O.patch[id] || { n: 0, w: 0 }; x.n++; if (i === G.winner) x.w++; } });
}
console.log(JSON.stringify(O));
