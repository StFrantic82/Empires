import asyncio,pathlib
from playwright.async_api import async_playwright
OUT=pathlib.Path('/home/claude/tts/img')
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for l in ['fr','en','it']:
      d=OUT/l; d.mkdir(parents=True,exist_ok=True)
      pg=await b.new_page(viewport={'width':1200,'height':900},device_scale_factor=3)
      await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
      await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}#imprimer');await pg.wait_for_timeout(1500)
      await (await pg.query_selector('.pnp-board2')).screenshot(path=str(d/'board.png'))
      if l=='fr':
        tks=await pg.query_selector_all('.pnp-tok .tk')
        # dernier jeton 1, premier jeton 5, premier joueur
        k1=(await pg.query_selector_all('.pnp-tok .tk:not(.tk-first)'))[-21]
        await (await k1.query_selector('svg,img')).screenshot(path=str(OUT/'spice1.png'),omit_background=True)
        k5=await pg.query_selector_all('.pnp-tok .tk:not(.tk-first)')
        await (await k5[-1].query_selector('svg,img')).screenshot(path=str(OUT/'spice5.png'),omit_background=True)
        await (await pg.query_selector('.tk-first img')).screenshot(path=str(OUT/'first.png'),omit_background=True)
        await (await pg.query_selector('.pnp-tok .tk svg')).screenshot(path=str(OUT/'toque.png'),omit_background=True)
      await pg.close()
    await b.close()
asyncio.run(m())
