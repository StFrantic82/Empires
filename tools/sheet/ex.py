import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright
JS = r'''() => {
 const E = window.Empires || window.E; const S = window.SKIN; const tx = s => s ? window.skinText(s) : '';
 const TN = {P:'Entrée',M:'Plat',S:'Dessert',C:'Boisson',J:'Joker'};
 const tags = t => Object.entries(t||{}).filter(([k,v])=>v).map(([k,v])=>(v>1? v+' × ':'')+TN[k]).join(' + ') || 'aucun';
 const st = {mar:'Poste d’embauche',art:'Poste de formation',eru:'Poste des épices',voy:'Chef invité'};
 const AGE = {br:'Jeune toque (niv. 0-2)', ag:'Toque confirmée (niv. 3+)', or:'Grande toque (niv. 5)'};
 const cards = E.CARDS.map(c => { const t = E.cardText(c); return {
   id:c.id, nom:S.names[c.id]||c.name, niv:c.lvl, tags:tags(c.t), cout:E.cardValue(c), epices:c.k||0,
   age:c.f? (c.fn>1? c.fn+' × ':'')+AGE[c.f] : '', depart:c.sx?'oui':'', prereq:tx(t.req||''), reduc:c.gd? st[c.g]:'', pv:c.pv||0,
   imm:tx(t.imm||''), act:tx(t.act||''), perm:tx(t.perm||''), fin:tx(t.end||'')}; });
 const wonders = E.WONDERS.map(W => ({id:W.id, nom:(S.wonders||{})[W.id]||W.name, v1:W.vals[0], v2:W.vals[1], txt:tx(E.wonderText(W))}));
 const counts = {}; E.GCARDS.forEach(g=>counts[g.g]=(counts[g.g]||0)+1);
 const posts = ['mar','art','eru'].map(g => ({g, nom:st[g], renfort:(S.offerNames||{})[g], n:counts[g], ranks:[1,2,3,4,5,6].map(k=>tx(E.matrixText(g,k)))}));
 posts.push({g:'voy', nom:'Chef invité (joker)', renfort:(S.offerNames||{}).voy, n:counts.voy||0, ranks:[tx('Autel au choix : appliquez la bénédiction de cet autel à son rang')]});
 const o = E.DEFAULT_OPTS;
 return {cards, wonders, posts, opts:{startWheel:o.startWheel, startPlans:o.startPlans, soulCap:o.soulCap, endPer:o.endPer||2, refresh:o.refresh}};
}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto(Path('/home/claude/gh_empires/index.html').as_uri()+'?v=cuisine&lang=fr'); await pg.wait_for_timeout(1500)
        d = await pg.evaluate(JS)
        json.dump(d, open('/tmp/gs/data.json','w'), ensure_ascii=False, indent=1)
        await b.close()
asyncio.run(main())
