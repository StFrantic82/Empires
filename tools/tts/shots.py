import asyncio,pathlib,json,sys
from playwright.async_api import async_playwright
OUT=pathlib.Path('/home/claude/tts/img')
async def m(langs):
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for l in langs:
      d=OUT/l; d.mkdir(parents=True,exist_ok=True)
      pg=await b.new_page(viewport={'width':1200,'height':900},device_scale_factor=2)
      await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
      await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={l}#imprimer');await pg.wait_for_timeout(1500)
      meta=await pg.evaluate("""()=>{
        const E=Empires;const L1=E.CARDS.filter(c=>c.lvl===1),L2=E.CARDS.filter(c=>c.lvl===2);
        const offer=document.querySelector('.pnp-off:not(:has(.cback))');
        const grp=[['w1',L1.map(c=>cardHTML(c)),cardBackHTML('w1')],['w2',L2.map(c=>cardHTML(c)),cardBackHTML('w2')],['sanct',E.WONDERS.map(w=>wonderCardHTML(w)),cardBackHTML('sanct')]];
        const offs=[...document.querySelectorAll('.pnp-ogrid')][0];
        const offCells=[...document.querySelectorAll('.pnp-ogrid .pnp-off')].filter(e=>!e.closest('.pnp-backs')).map(e=>e.outerHTML);
        const offBack=document.querySelector('.pnp-backs .pnp-ogrid .pnp-off');
        const z=document.createElement('div');z.id='tts';z.className='pnp';z.style.cssText='position:absolute;left:0;top:0;z-index:999;background:#fff';
        let h='';for(const [k,arr,back] of grp){h+=`<section class="pnp-sheet"><div class="pnp-grid">${arr.concat([back]).map((x,i)=>`<div class="pnp-card" data-k="${k}" data-i="${i}">${x}</div>`).join('')}</div></section>`}
        h+=`<section class="pnp-sheet"><div class="pnp-grid pnp-ogrid">${offCells.map((x,i)=>x.replace('class="pnp-card pnp-off"',`class="pnp-card pnp-off" data-k="off" data-i="${i}"`)).join('')}${offBack?offBack.outerHTML.replace('class="pnp-card pnp-off"',`class="pnp-card pnp-off" data-k="off" data-i="${offCells.length}"`):''}</div></section>`;
        z.innerHTML=h;document.body.innerHTML='';document.body.appendChild(z);
        return {w1:L1.map(c=>c.id),w2:L2.map(c=>c.id),sanct:E.WONDERS.map(w=>w.id),off:offCells.length,lang:document.documentElement.lang};
      }""")
      await pg.evaluate('document.fonts.ready.then(() => fitCards())'); await pg.wait_for_timeout(500)
      els=await pg.query_selector_all('#tts [data-k]')
      for e in els:
        k=await e.get_attribute('data-k'); i=await e.get_attribute('data-i')
        await e.screenshot(path=str(d/f'{k}_{int(i):03d}.png'))
      json.dump(meta,open(d/'meta.json','w'))
      print(l,{k:(len(v) if isinstance(v,list) else v) for k,v in meta.items()},len(els))
      await pg.close()
    await b.close()
asyncio.run(m(sys.argv[1:] or ['fr']))
