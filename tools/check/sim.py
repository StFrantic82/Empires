import asyncio,pathlib,sys
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1400,'height':1000})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
    lang=sys.argv[1] if len(sys.argv)>1 else 'fr'
    await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={lang}#simulateur');await pg.wait_for_timeout(1500)
    v=await pg.evaluate("[...document.querySelector('#sng').options].map(o=>o.value)[0]"); await pg.select_option('#sng',v); await pg.click('#runSim'); await pg.wait_for_timeout(15000)
    el=await pg.query_selector('section:has(h2:has-text("Profil")), section:has(h2:has-text("profile")), section:has(h2:has-text("Profilo"))')
    if el: await el.screenshot(path='/tmp/prof.png'); print((await el.inner_text())[:1500])
    else: print('no section')
    print(errs)
    await b.close()
asyncio.run(m())
