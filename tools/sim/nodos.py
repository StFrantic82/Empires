import asyncio, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path('/home/claude/gh_empires')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1200, 'height': 900})
        await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
        await pg.goto((ROOT / 'index.html').as_uri() + '?v=cuisine&lang=fr&nodos=1#imprimer'); await pg.wait_for_timeout(1500)
        await pg.evaluate('document.fonts.ready.then(() => fitCards())'); await pg.wait_for_timeout(1500)
        await pg.pdf(path='/home/claude/pnp-cuisine-sans-dos.pdf', format='A4', print_background=True, prefer_css_page_size=True)
        await b.close()
asyncio.run(main())
