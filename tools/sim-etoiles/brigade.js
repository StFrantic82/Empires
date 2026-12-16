/* Taille des brigades : node brigade.js nbJoueurs [moteur] [detail] */
const E=require(process.argv[3] || require('path').join(__dirname, '../../etoiles-engine.js'));const n=+process.argv[2]||3;const N=800,src={},fin=[],top=[0,0,0,0],big={};let pl=0;
for(let s=0;s<N;s++){const G=E.newGame(Array.from({length:n},(_,i)=>'J'+i),{},3000+s);let g=0;const got=G.players.map(()=>({}));const m=[0,0,0,0];
 for(const p of G.players){const a=p.cooks,push=a.push.bind(a);}
 const hook=(p,i)=>{let cur=p.cooks;const wrap=a=>{const op=Array.prototype.push;Object.defineProperty(a,'push',{value:function(...x){const t=new Error().stack;const k=G.__src||'?';got[i][k]=(got[i][k]||0)+x.length;return op.apply(this,x)},enumerable:false,configurable:true});return a};wrap(cur)};
 G.players.forEach(hook);
 const sh=G.q;const wq=q=>{const os=q.shift;Object.defineProperty(q,'shift',{value:function(){const o=os.call(this);if(o&&o.k==='H')G.__src=o.src||'poste Embauche';return o},enumerable:false,configurable:true})};wq(G.q);
 while(!G.over&&g++<4000){E.botStep(G);const c=[0,0,0,0];for(const p of G.players)for(const k of p.cooks)c[k.g]++;c.forEach((x,i)=>m[i]=Math.max(m[i],x))}
 m.forEach((x,i)=>top[i]=Math.max(top[i],x));
 G.players.forEach((p,i)=>{pl++;fin.push(p.cooks.length);for(const k in got[i])src[k]=(src[k]||0)+got[i][k];if(p.cooks.length>=13)for(const k in got[i])big[k]=(big[k]||0)+got[i][k]})}
fin.sort((a,b)=>a-b);const q=x=>fin[Math.floor(x*(fin.length-1))];
console.log(n+'j brigade médiane',q(.5),'| 90%',q(.9),'| 99%',q(.99),'| max',q(1),'| table max',top.slice(1).join('/'));
if(process.argv[4]){const B=fin.filter(x=>x>=13).length;console.log('moy/joueur',Object.entries(src).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/pl).toFixed(2)).join(', '));console.log('brigades ≥13 ('+B+')',Object.entries(big).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/B).toFixed(2)).join(', '))}
