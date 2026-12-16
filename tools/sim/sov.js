const [n,N,seed0,optsS]=[+process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]||'{}'];
const E=require('/home/claude/gh_empires/engine.js');if(process.env.OV)E.applyOverrides(JSON.parse(require('fs').readFileSync(process.env.OV,'utf8')));if(process.env.CAP)E.setRankCap(JSON.parse(process.env.CAP));
for(let r=0;r<N;r++){const g=E.newGame(Array.from({length:n},(_,i)=>'P'+i),JSON.parse(optsS),seed0+r*7919);let G=0;
 try{while(!g.over&&G++<4000)E.botTurn(g)}catch(e){continue} if(!g.over)continue;
 console.log(JSON.stringify({n,start:g.start,rounds:g.round-1,end:g.endReason,winner:g.winner,wonders:g.wonders.map(w=>({id:w.id,slots:w.slots})),
  players:g.players.map((p,pi)=>({grid:p.grid.map(c=>c?c.id:null),sp:p.grid.map(c=>c&&c.sp||0),guilds:{mar:p.guilds.mar.length,art:p.guilds.art.length,eru:p.guilds.eru.length},st:p.st,plans:p.plans,wheel:p.wheel,fin:g.final[pi]}))}));}
