// évalue un jeu de poids candidat contre le bot de base : 1 candidat et 2 bots de base à 3 joueurs, siège tournant
const E=require('/home/claude/gh_empires/engine.js');
const W=JSON.parse(process.argv[2]),B=JSON.parse(process.argv[3]||'{}'),N=+process.argv[4],seed0=+process.argv[5];
let d=0,w=0,g=0;
for(let s=0;s<N;s++){const G=E.newGame(['a','b','c'],{},seed0+s*7919);const c=s%3;G.players.forEach((p,i)=>{p.bw=i===c?W:B});let k=0;
 try{while(!G.over&&k++<4000)E.botTurn(G)}catch(e){continue} if(!G.over)continue;
 const t=G.final.map(f=>f.total);const o=t.filter((_,i)=>i!==c);d+=t[c]-(o[0]+o[1])/2;w+=t[c]>Math.max(...o)?1:t[c]===Math.max(...o)?.5:0;g++}
console.log(JSON.stringify({d,w,g}));
