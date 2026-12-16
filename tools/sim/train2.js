const {execFile}=require('child_process');const fs=require('fs');
const run=(W,B,N,seed)=>new Promise(r=>execFile('node',['ev.js',JSON.stringify(W),JSON.stringify(B),N,seed],{cwd:'/tmp/sp'},(e,o)=>r(e?{d:0,w:0,g:0}:JSON.parse(o))));
const ev=async(W,B,N,seed)=>{const a=await Promise.all([run(W,B,N/2,seed),run(W,B,N/2,seed+500009)]);const g=a[0].g+a[1].g;return{d:(a[0].d+a[1].d)/g,w:(a[0].w+a[1].w)/g,g}};
const base={a0:1.0,a1:0.6,b0:0.9,b1:0.7,wk:1.4,wl:0.45,wp:0.9,wr:2.6,wperm:1.5,wt:0,wb:0,gp:1,et:0,sf:1,lt:9,en:0};
const steps={wr:[2.0,3.2],wk:[1.1,1.8],wl:[0.3,0.6],wp:[0.7,1.15],wperm:[1.0,2.0],a1:[0.4,0.8],b0:[0.75,1.05],b1:[0.55,0.85],a0:[0.8,1.2],wt:[0.25]};
(async()=>{let cur={...base},seed=31000;const log=m=>{fs.appendFileSync('train2.log',m+'\n')};
 for(const k of Object.keys(steps)){let best=null;
  for(const v of steps[k]){const c={...cur,[k]:v};const r=await ev(c,cur,200,seed+=7);log(`${k}=${v} d=${r.d.toFixed(2)} w=${r.w.toFixed(2)} g=${r.g}`);if(r.d>1.2&&(!best||r.d>best.d))best={v,d:r.d}}
  if(best){cur[k]=best.v;log(`-> garde ${k}=${best.v}`)}}
 const r=await ev(cur,base,400,777001);log(`FINAL ${JSON.stringify(cur)} vs base d=${r.d.toFixed(2)} w=${r.w.toFixed(2)} g=${r.g}`);})();
