const fs=require('fs');const E=require('/home/claude/gh_empires/engine.js');if(process.env.OV)E.applyOverrides(JSON.parse(fs.readFileSync(process.env.OV,'utf8')));
const src=fs.readFileSync('/home/claude/gh_empires/skins.js','utf8');const m=src.match(/names: \{([\s\S]*?)\n      \},/);const names={};m[1].replace(/(\w+): '([^']*)'/g,(_,k,v)=>names[k]=v);
const C={};const S={};let N=0,tot=0,NP=0,mar=0,rd=0;
for(const f of process.argv.slice(2))for(const l of fs.readFileSync(f,'utf8').trim().split('\n')){const g=JSON.parse(l);const base=1/g.n;N++;rd+=g.rounds;const s=g.players.map(p=>p.fin.total).sort((a,b)=>b-a);mar+=s[0]-s[1];
 g.players.forEach((p,i)=>{NP++;tot+=p.fin.total;const gl=p.guilds;const gm=Math.max(gl.mar,gl.art,gl.eru);const k=gm>=6?Object.keys(gl).find(k=>gl[k]===gm):'rep';const y=S[k]=S[k]||{k:0,z:0,v:0};y.k++;y.z+=(g.winner===i?1:0)-base;y.v+=base*(1-base);
  for(const id of p.grid.filter(Boolean)){const x=C[id]=C[id]||{k:0,z:0,v:0};x.k++;x.z+=(g.winner===i?1:0)-base;x.v+=base*(1-base)}})}
console.log('parties',N,'manches',(rd/N).toFixed(1),'score',(tot/NP).toFixed(1),'écart',(mar/N).toFixed(1));
for(const k in S)console.log(' poste',k,'n',S[k].k,'z',(S[k].z/Math.sqrt(S[k].v)).toFixed(1));
const rows=E.CARDS.map(c=>{const x=C[c.id]||{k:0,z:0,v:1};return{c,k:x.k,z:x.z/Math.sqrt(x.v||1)}}).sort((a,b)=>b.z-a.z);
const big=rows.filter(r=>Math.abs(r.z)>=2);console.log('cartes |z|>=2 :',big.length,' |z|>=3 :',rows.filter(r=>Math.abs(r.z)>=3).length);
for(const r of rows)if(Math.abs(r.z)>=2||(process.env.SHOW||'').includes(r.c.id+','))console.log(' ',(names[r.c.id]||'').padEnd(28),'jouée',String(r.k).padStart(4),'z',r.z.toFixed(1).padStart(5))
