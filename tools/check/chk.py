import asyncio,pathlib,re,json
from playwright.async_api import async_playwright
ps=json.load(open('/tmp/tuto.json'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for lang in ['fr','en']:
            pg=await b.new_page()
            await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
            await pg.goto(pathlib.Path('/home/claude/gh_empires/index.html').as_uri()+f'?v=cuisine&lang={lang}#regles'); await pg.wait_for_timeout(1500)
            t=await pg.evaluate("document.body.innerText")
            tut=await pg.evaluate("ps=>ps.map(([a,b])=>{const f=window.skinText||(x=>x);const tr=(window.I18N_TR||(x=>x));return f(a)+' : '+f(b)}).join('\\n')",ps)
            for w in ['à répartir','6, 7','deux places','2 places','Cassoulet','Croissants','Karma',' âme','Sanctuaire','mandala','œuvre','offrande','autel','share out','two places','soul','Altar']:
                n=len(re.findall(re.escape(w),t)); m=len(re.findall(re.escape(w),tut))
                if n or m: print(lang,repr(w),'règles',n,'tuto(skin fr)',m)
            if lang=='fr': print(tut)
            await pg.close()
        await b.close()
asyncio.run(main())
