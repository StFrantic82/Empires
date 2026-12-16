import asyncio,pathlib,re,sys,json
from playwright.async_api import async_playwright
FR=r"\b(âmes?|Karma|œuvres?|Sanctuaires?|offrandes?|autels?|mandala|Gagnez|Faites|Vous|votre|vos|recettes?|toques?|épices?|renforts?|niveaux?|joueurs?|partie|Tournez|Immédiat|Départ|dans sa|avec|pour|une|des|les|du|au|est|sont|chaque|sur|qui|que|Égalité|Atelier|Accueil|Règles|Cartes)\b"
EN_FR=FR
IT_EXTRA=r"\b(the|and|your|with|soul|souls|cook|cooks|level|turn|recipe|recipes)\b"
async def grab(pg):
    return await pg.evaluate("""()=>{const out=[document.body.innerText];document.querySelectorAll('[title],[aria-label],[alt],[placeholder]').forEach(e=>{for(const a of ['title','aria-label','alt','placeholder']){const v=e.getAttribute(a);if(v)out.push('@'+a+': '+v)}});return out.join('\\n')}""")
async def m(l):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1280,'height':1000});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
    U=pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}'
    texts={}
    await pg.goto(U);await pg.wait_for_timeout(1300);texts['accueil']=await grab(pg)
    await pg.click('#goRemote');await pg.wait_for_timeout(300);texts['distance']=await grab(pg)
    for h in ['simulateur','cartes','regles','imprimer']:
        await pg.goto(U+'#'+h);await pg.wait_for_timeout(1200);texts[h]=await grab(pg)
    await pg.goto(U);await pg.wait_for_timeout(1200)
    await pg.click('#startLocal');await pg.wait_for_timeout(500);texts['jeu0']=await grab(pg)
    await pg.add_script_tag(content="window.__adv=n=>{const G=__dbg.G;for(let k=0;k<n&&!G.over;k++)Empires.botTurn(G);__dbg.render()}")
    for i in range(6):
        await pg.evaluate("__adv(7)");await pg.wait_for_timeout(200);texts[f'jeu{i+1}']=await grab(pg)
    o=await pg.query_selector('#openCardList')
    if o: await o.click();await pg.wait_for_timeout(500);texts['listecartes']=await grab(pg)
    await pg.evaluate("__adv(4000)");await pg.wait_for_timeout(300);texts['fin']=await grab(pg)
    # tutoriel
    await pg.goto(U);await pg.wait_for_timeout(1200);await pg.click('#tutoBtn');await pg.wait_for_timeout(600)
    for i in range(40):
        texts[f'tuto{i}']=await grab(pg)
        nx=await pg.query_selector('#tutoNext, [data-tuto="next"], button:has-text("Suivant"), button:has-text("Next"), button:has-text("Avanti")')
        if not nx: break
        try: await nx.click(timeout=1500)
        except Exception: break
        await pg.wait_for_timeout(250)
    bad={}
    rx=re.compile(FR) if True else None
    for k,t in texts.items():
        for line in t.split('\n'):
            line=line.strip()
            if not line: continue
            hits=rx.findall(line)
            if l=='it': hits=[h for h in hits if h.lower() not in ('sono','une'.lower()) ]+re.findall(IT_EXTRA,line)
            if l=='it': hits=[h for h in hits if h not in ('Cartes',)]
            if hits:
                bad.setdefault(line[:170],set()).add(k)
    print(l,'errs',errs[:3])
    for line,ks in sorted(bad.items()):
        print('  ['+','.join(sorted(ks))[:40]+']',line)
    await b.close()
asyncio.run(m(sys.argv[1]))
