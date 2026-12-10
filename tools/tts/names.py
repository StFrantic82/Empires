import asyncio,pathlib,json
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();R={}
    for l in ['fr','en','it']:
      pg=await b.new_page()
      await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
      await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}#imprimer');await pg.wait_for_timeout(1500)
      R[l]=await pg.evaluate("""()=>{const E=Empires;const z=document.createElement('div');document.body.appendChild(z);
        const nm=h=>{z.innerHTML=h;if(window.I18N&&I18N.apply)I18N.apply(z);const t=z.querySelector('.cname,.card-name,.wname,h3,h4,b,strong');return (t?t.textContent:z.innerText.split('\\n')[1]||'').trim()};
        const offs=[...document.querySelectorAll('.pnp-ogrid .pnp-off')].filter(e=>!e.closest('.pnp-backs')).map(e=>(e.querySelector('.po-n')||e).textContent.trim());
        return {w1:E.CARDS.filter(c=>c.lvl===1).map(c=>cardHTML(c)),w2:E.CARDS.filter(c=>c.lvl===2).map(c=>cardHTML(c)),sanct:E.WONDERS.map(w=>wonderCardHTML(w)),off:offs}}""")
      await pg.close()
    await b.close()
    json.dump(R,open('/tmp/rawnames.json','w'),ensure_ascii=False)
asyncio.run(m())
