import asyncio,pathlib
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1280,'height':1000})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
    await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+'?v=cuisine&lang=fr');await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/home.png')
    await pg.click('#startLocal');await pg.wait_for_timeout(500)
    await pg.add_script_tag(content="window.__fin=()=>{const G=__dbg.G;let n=0;while(!G.over&&n++<5000)Empires.botTurn(G);__dbg.render();return G.over};window.__st=()=>{const G=__dbg.G;return [G&&G.over,G&&G.round]}");r=await pg.evaluate("__fin()")
    await pg.wait_for_timeout(300)
    el=await pg.query_selector('#replay'); await el.scroll_into_view_if_needed()
    await pg.screenshot(path='/tmp/fin.png')
    await pg.click('#replay');await pg.wait_for_timeout(500)
    print('over avant',r,'après (over, manche, mode)',await pg.evaluate("__st()"),'errs',errs)
    await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+'?v=cuisine&lang=en');await pg.wait_for_timeout(1500)
    await pg.click('#startLocal');await pg.wait_for_timeout(500)
    await pg.add_script_tag(content="window.__fin=()=>{const G=__dbg.G;let n=0;while(!G.over&&n++<5000)Empires.botTurn(G);__dbg.render()}");await pg.evaluate("__fin()");await pg.wait_for_timeout(300)
    print('EN:',await pg.inner_text('#replay'))
    await b.close()
asyncio.run(m())
