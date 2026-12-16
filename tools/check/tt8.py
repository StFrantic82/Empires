import asyncio,pathlib
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for l in ['fr','en','it']:
      pg=await b.new_page()
      await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
      await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}');await pg.wait_for_timeout(1300)
      await pg.click('#tutoBtn');await pg.wait_for_timeout(500)
      out=[]
      for k in [12,14]:
        await pg.evaluate(f"__dbg.tutoGo({k})")
        await pg.wait_for_timeout(200)
        t=await pg.evaluate("()=>{const e=document.querySelector('.tb-body');return e?e.innerText:''}")
        out.append(t.replace('\n',' ')[:400])
      print(l); [print('  ',x) for x in out]
    await b.close()
asyncio.run(m())
