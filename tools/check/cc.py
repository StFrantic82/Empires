import asyncio,pathlib
from playwright.async_api import async_playwright
IDS=['b51','a15']
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for l in ['fr','en','it']:
      pg=await b.new_page(viewport={'width':1400,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
      await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}#cartes');await pg.wait_for_timeout(1500)
      ids=','.join(IDS)
      await pg.evaluate(f"""()=>{{const ids='{ids}'.split(',');const all=[...document.querySelectorAll('.card')];const keep=[];all.forEach(c=>{{const hc=c.closest('[data-hc]')||c;}});
        const z=document.createElement('div');z.id='zz';z.style.cssText='display:flex;flex-wrap:wrap;gap:6px;width:1380px;background:#fff;position:absolute;top:0;left:0;z-index:99';document.body.appendChild(z);
        z.innerHTML=ids.map(i=>cardHTML(Empires.CARDS.find(c=>c.id===i))).join('');}}""")
      await pg.wait_for_timeout(400)
      txt=await pg.inner_text('#zz'); await (await pg.query_selector('#zz')).screenshot(path=f'/tmp/new_{l}.png')
      print(l,errs, ' || '.join(t.replace('\n',' ')[:0] for t in []))
    await b.close()
asyncio.run(m())
