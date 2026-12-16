import asyncio,pathlib,re
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page()
    await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
    for l in ['fr','en','it']:
      await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}#cartes');await pg.wait_for_timeout(1500)
      t=await pg.evaluate("document.body.innerText")
      print(l,[x for x in t.split('\n') if re.search(r'(niveau 1 ou 2|level 1 or 2|livello 1 o 2)|séries de 4|sets of 4|serie di 4',x)][:4])
    await b.close()
asyncio.run(m())
