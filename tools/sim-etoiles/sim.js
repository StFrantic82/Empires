/* Simulations de « La Course aux Étoiles » : node sim.js nbJoueurs nbParties '{"renown":false}' [cartes] */
const E = require('../../etoiles-engine.js');
const n = +process.argv[2] || 3, N = +process.argv[3] || 200, opts = JSON.parse(process.argv[4] || '{}'), showCards = process.argv[5];
const av = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length), r1 = x => Math.round(x * 100) / 100;
const S = { turns: [], cook: [], turn: [], col: [], fx: [], idle: [], rel: [], trig: [], patch: [], bypass: [], def: [], exit: [], gone: [], full: [], lines: [], cooks: [], ren: [], spice: [] }, starAt = [[], [], []], cards = {}, posts = { emb: [], epi: [], tec: [] };
const gr = [0, 0, 0, 0, 0, 0], perk = {}, how = {}, combo = {}; const seatW = Array(n).fill(0); let tie = 0, tieR = 0, lead2 = 0, lead2n = 0, capped = 0, startWin = 0, wl = [], lstars = {}, first = 0, firstN = 0;
const t0 = Date.now();
for (let s = 0; s < N; s++) {
  const G = E.playout(Array.from({ length: n }, (_, i) => 'J' + i), opts, 1000 + s);
  if (!G.players.some(p => p.stars >= G.opts.stars)) capped++; S.turns.push(G.turn); const R = G.rank; if (R[0].stars === R[1].stars) { tie++; if (R[0].ren === R[1].ren) tieR++; }
  for (const p of G.players) for (const c of p.cooks) gr[c.g]++; for (const p of G.players) for (const h of p.st.how) how[h] = (how[h] || 0) + 1; { const k = G.players[G.winner].st.how.slice().sort().join('+'); combo[k] = (combo[k] || 0) + 1; }
  if (G.winner === G.start) startWin++; seatW[(G.winner - G.start + n) % n]++; wl.push(R[0].stars - R[1].stars); for (const x of R.slice(1)) lstars[x.stars] = (lstars[x.stars] || 0) + 1;
  const firstBy = k => { let b = null; G.players.forEach((p, i) => { const o = p.st.starAt[k]; if (o != null && (!b || o < b.o)) b = { o, i }; }); return b; };
  const f1 = firstBy(0), f2 = firstBy(1); if (f1) { firstN++; if (f1.i === G.winner) first++; } if (f2) { lead2n++; if (f2.i === G.winner) lead2++; }
  G.players.forEach((p, i) => { for (const k of ['cook', 'turn', 'col', 'fx', 'idle', 'rel', 'trig', 'patch', 'bypass', 'def', 'exit', 'gone', 'full', 'lines']) S[k].push(p.st[k]); S.cooks.push(p.cooks.length); for (const k of p.perks) { const c = perk[k] = perk[k] || [0, 0]; c[0]++; if (i === G.winner) c[1]++; } S.ren.push(E.renown(p)); S.spice.push(p.spice); p.st.starAt.slice(0, 3).forEach((t, k) => starAt[k].push(t)); for (const k in posts) posts[k].push([p.posts[k], i === G.winner]); for (const id of p.menu) if (id) { const c = cards[id] = cards[id] || [0, 0]; c[0]++; if (i === G.winner) c[1]++; } });
}
console.log(`${n} joueurs, ${N} parties, ${JSON.stringify(opts)} (${((Date.now() - t0) / N).toFixed(0)} ms/partie)`);
console.log('manches', r1(av(S.turns)), 'min/max', Math.min(...S.turns), Math.max(...S.turns), '| non finies', capped);
console.log('par joueur : recettes', r1(av(S.cook)), '| rotations choisies', r1(av(S.turn)), 'colonnes', r1(av(S.col)), 'effets', r1(av(S.fx)), '| à vide', r1(av(S.idle)), '| cuisiniers sortis', r1(av(S.rel)));
console.log('patchs', r1(av(S.patch)), 'déclenchés', r1(av(S.trig)), '| brigade', r1(av(S.cooks)), '| renommée', r1(av(S.ren)), '| épices restantes', r1(av(S.spice)), '| tags payés', r1(av(S.bypass)), '| effets Sortie', r1(av(S.exit)), '| départs', r1(av(S.gone)), '| menus complets', r1(av(S.full)), '| renommée des lignes', r1(av(S.lines)), '| grades payés', r1(av(S.def)));
console.log('étoiles à la manche', starAt.map(a => r1(av(a))).join(' / '), '| étoiles des perdants', JSON.stringify(lstars));
console.log('égalité d’étoiles', (100 * tie / N).toFixed(0) + '%', 'dont non départagées', (100 * tieR / N).toFixed(0) + '%', '| le 1er à avoir 1★ gagne', (100 * first / firstN).toFixed(0) + '%', '| le 1er à 2★ gagne', (100 * lead2 / lead2n).toFixed(0) + '%', '| 1er joueur gagne', (100 * startWin / N).toFixed(0) + '%');
console.log('victoires selon l’ordre du tour', seatW.map(w => (100 * w / N).toFixed(0) + '%').join(' / '));
console.log('étoiles gagnées par', JSON.stringify(how), '| victoires', Object.entries(combo).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / N).toFixed(0)}%`).join('  '));
console.log('brigade finale par joueur, grades 1 à 5 :', gr.slice(1).map(x => r1(x / N / n)).join(' / '));
console.log('distinctions', Object.entries(perk).map(([k, [a, w]]) => `${k} ${a} (${(100 * w / a).toFixed(0)}%)`).join('  '));
console.log('postes gagnant/perdant', Object.entries(posts).map(([k, a]) => `${k} ${r1(av(a.filter(x => x[1]).map(x => x[0])))}/${r1(av(a.filter(x => !x[1]).map(x => x[0])))}`).join('  '));
if (showCards) { const L = E.CARDS.map(c => { const [a, w] = cards[c.id] || [0, 0]; const p = 1 / n; return [c, a, a ? w / a : 0, a ? (w - a * p) / Math.sqrt(a * p * (1 - p)) : 0]; }); for (const lv of [1, 2, 3]) console.log(`Niv ${lv}\n` + L.filter(x => x[0].lvl === lv).sort((a, b) => b[1] - a[1]).map(([c, a, w, z]) => `  ${c.name.padEnd(30)} jouée ${String(a).padStart(4)}  gagne ${(100 * w).toFixed(0)}%  z ${z.toFixed(1)}`).join('\n')); }
