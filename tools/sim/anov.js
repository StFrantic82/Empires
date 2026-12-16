const fs=require('fs');const E=require('/home/claude/gh_empires/engine.js');if(process.env.OV)E.applyOverrides(JSON.parse(require('fs').readFileSync(process.env.OV,'utf8')));
const src=fs.readFileSync('/home/claude/gh_empires/skins.js','utf8');const m=src.match(/names: \{([\s\S]*?)\n      \},/);const names={};m[1].replace(/(\w+): '([^']*)'/g,(_,k,v)=>names[k]=v);
const games=process.argv.slice(2).flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)));
const N=games.length,n=games[0].n,base=1/n;const pc=x=>Math.round(100*x)+'%';
const ends={};let rounds=0,seat=Array(n).fill(0),margin=0,tot=0,parts={bat:0,fin:0,wond:0},left=0;
const P=[];for(const g of games){ends[g.end]=(ends[g.end]||0)+1;rounds+=g.rounds;seat[g.winner]++;const s=g.players.map(p=>p.fin.total).sort((a,b)=>b-a);margin+=s[0]-s[1];
 g.players.forEach((p,i)=>{tot+=p.fin.total;for(const k in parts)parts[k]+=p.fin[k];left+=p.plans;const cards=p.grid.filter(Boolean).map(id=>E.BY_ID[id]);const t={P:0,M:0,S:0,C:0,J:0};cards.forEach(c=>{for(const k in c.t)t[k]+=c.t[k]});
  const gl=p.guilds,gt=gl.mar+gl.art+gl.eru,gm=Math.max(gl.mar,gl.art,gl.eru);
  P.push({w:g.winner===i,sc:p.fin.total,fin:p.fin,cards,t,gl,gt,gm,gmk:Object.keys(gl).find(k=>gl[k]===gm),l2:cards.filter(c=>c.lvl===2).length,nc:cards.length,mk:g.wonders.filter(w=>w.slots.includes(i)).length,wids:g.wonders.filter(w=>w.slots.includes(i)).map(w=>w.id),
   spent:(p.st.kCard||0)+(p.st.kByp||0)+(p.st.kFx||0)+(p.st.kRefresh||0),st:p.st,spicy:cards.filter(c=>c.k).length,dep:cards.filter(c=>c.sx).length})});}
const NP=P.length;console.log(`${n}j ${N} parties | manches ${(rounds/N).toFixed(1)} | score ${(tot/NP).toFixed(1)} (recettes ${(parts.bat/NP).toFixed(1)}, fin ${(parts.fin/NP).toFixed(1)}, restos ${(parts.wond/NP).toFixed(1)}) | écart ${(margin/N).toFixed(1)} | fins ${JSON.stringify(ends)} | places ${seat.map(v=>pc(v/N)).join('/')} | épices restantes ${(left/NP).toFixed(1)}`);
const grp=(title,key,order)=>{const G={};for(const p of P){const k=key(p);if(k==null)continue;(G[k]=G[k]||[]).push(p)}console.log('== '+title);for(const k of (order||Object.keys(G).sort()))if(G[k])console.log('  '+String(k).padEnd(26),'joueurs',String(G[k].length).padStart(4),'gagne',pc(G[k].filter(p=>p.w).length/G[k].length).padStart(4),'score',(G[k].reduce((a,p)=>a+p.sc,0)/G[k].length).toFixed(1))};
grp('poste dominant (≥6 renforts sur un poste)',p=>p.gm>=6?p.gmk+' ≥6':'réparti');
grp('max renforts sur un poste',p=>p.gm>=9?'9+':p.gm>=7?'7-8':p.gm>=5?'5-6':'≤4');
grp('tag dominant (≥4)',p=>{const k=['P','M','S','C'].sort((a,b)=>p.t[b]-p.t[a])[0];return p.t[k]>=4?k:'aucun'});
grp('recettes niveau 2',p=>p.l2>=5?'5+':String(p.l2));
grp('toques sur restos',p=>String(Math.min(3,p.mk))+(p.mk>=3?'+':''));
grp('épices dépensées',p=>p.spent>=12?'12+':p.spent>=8?'8-11':p.spent>=4?'4-7':'0-3');
grp('recettes épicées',p=>String(Math.min(4,p.spicy))+(p.spicy>=4?'+':''));
grp('recettes Départ',p=>String(Math.min(3,p.dep))+(p.dep>=3?'+':''));
grp('recettes réalisées',p=>String(p.nc));
const W={};for(const p of P)for(const id of p.wids){(W[id]=W[id]||[]).push(p)}const present={};for(const g of games)for(const w of g.wonders)present[w.id]=(present[w.id]||0)+1;
console.log('== restos (joueurs avec une toque dessus)');for(const X of E.WONDERS){const a=W[X.id]||[];console.log('  '+X.id.padEnd(4),E.wonderText(X).slice(0,58).padEnd(58),'toques/partie',(a.length/(present[X.id]||1)).toFixed(2),'gagne',pc(a.filter(p=>p.w).length/(a.length||1)))}
const C={};for(const p of P)for(const c of p.cards){const x=C[c.id]=C[c.id]||[0,0];x[0]++;if(p.w)x[1]++}
const rows=E.CARDS.map(c=>({c,k:(C[c.id]||[0,0])[0],w:(C[c.id]||[0,0])[1]})).map(r=>({...r,wr:r.w/(r.k||1),pr:r.k/N}));
console.log('== cartes (référence '+pc(base)+')');rows.sort((a,b)=>b.wr-a.wr).forEach(r=>{const se=Math.sqrt(base*(1-base)/(r.k||1));const z=(r.wr-base)/se;console.log('  '+r.c.id.padEnd(4),(names[r.c.id]||'').padEnd(28),'n'+r.c.lvl,(E.cardValue(r.c)+(r.c.k?'+'+r.c.k:'')).padEnd(4),'pv'+r.c.pv,'jouée',pc(r.pr).padStart(4),'gagne',pc(r.wr).padStart(4),'z',z.toFixed(1).padStart(5),Math.abs(z)>=2?'  <<<':'')});
if(process.env.DEEP){const sub=(t,f)=>{const a=P.filter(f);const av=k=>(a.reduce((s,p)=>s+k(p),0)/a.length).toFixed(1);console.log(t.padEnd(14),'n',a.length,'gagne',pc(a.filter(p=>p.w).length/a.length),'score',av(p=>p.sc),'recettes',av(p=>p.fin.bat),'fin',av(p=>p.fin.fin),'restos',av(p=>p.fin.wond),'toques restos',av(p=>p.mk),'cartes',av(p=>p.nc),'niv2',av(p=>p.l2),'éjectées',av(p=>p.st.ejected||0),'épices dép.',av(p=>p.spent),'Brunch',pc(a.filter(p=>p.cards.some(c=>c.id==='b63')).length/a.length))};
 sub('art≥6',p=>p.gl.art>=6);sub('art≥6 sans Brunch/M11',p=>p.gl.art>=6&&!p.cards.some(c=>c.id==='b63'||c.id==='b32')&&!p.wids.includes('M11'));sub('eru≥6',p=>p.gl.eru>=6);sub('mar≥6',p=>p.gl.mar>=6);sub('réparti',p=>p.gm<6);}
