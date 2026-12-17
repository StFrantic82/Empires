/* Menus pleins : node menu.js nbJoueurs nbParties [moteur] */
const E = require(process.argv[4] || '../../etoiles-engine.js'), n = +process.argv[2] || 3, N = +process.argv[3] || 400;
let pl = 0, full = 0, ten = 0, gfull = 0, gten = 0, when = [], left = []; const d = {};
for (let s = 0; s < N; s++) { const G = E.newGame(Array.from({ length: n }, (_, i) => 'J' + i), {}, 21000 + s); let g = 0; const f = {};
  while (!G.over && g++ < 4000) { const i = G.cur, p = G.players[i], t = G.turn; E.botStep(G); if (p.st.cook >= 9 && !f[i]) f[i] = t; }
  let a = 0, b = 0; G.players.forEach((p, i) => { pl++; d[p.st.cook] = (d[p.st.cook] || 0) + 1; if (p.st.cook >= 9) { full++; a = 1; left.push(G.turn - f[i]); when.push(f[i]); } if (p.st.cook >= 10) { ten++; b = 1; } }); gfull += a; gten += b; }
const av = a => a.length ? (a.reduce((x, y) => x + y) / a.length).toFixed(1) : '-', pc = x => (100 * x).toFixed(1) + '%';
console.log(`${n}j | recettes cuisinées`, JSON.stringify(d), `| joueurs à 9+ ${pc(full / pl)}, à 10+ ${pc(ten / pl)} | parties avec un menu plein ${pc(gfull / N)}, avec une 10e recette ${pc(gten / N)} | menu plein manche ${av(when)}, fin ${av(left)} manche(s) après`);
