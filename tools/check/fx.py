import asyncio,pathlib,re
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for l in ['en','it']:
      pg=await b.new_page()
      await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
      await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}');await pg.wait_for_timeout(1300)
      r=await pg.evaluate("""()=>{const d=document.createElement('div');document.body.appendChild(d);return Empires.CARDS.map(c=>{d.innerHTML=cardHTML(c);return c.id+': '+d.innerText.replace(/\\s+/g,' ')})}""")
      bad=[x for x in r if re.search(r'\b(âme|Gagnez|Faites|recette|dans sa|niveau|Vous|votre|par|chaque)\b',x)]
      print(l,len(bad)); [print('  ',x[:160]) for x in bad]
    await b.close()
asyncio.run(m())
