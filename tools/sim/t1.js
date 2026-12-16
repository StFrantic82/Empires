const E=require('/home/claude/gh_empires/engine.js');let n=0,sp=0,games=0,err=0;
for(let k=0;k<30;k++){const g=E.newGame(['a','b','c'],{},k*13+7);let G=0;try{while(!g.over&&G++<4000)E.botTurn(g)}catch(e){err++;console.log(e.message);continue}games++;g.players.forEach(p=>p.grid.forEach(c=>{if(c&&c.sp){n++;sp+=c.sp}}))}
console.log('parties',games,'erreurs',err,'cartes avec épices posées',n,'épices posées',sp);
