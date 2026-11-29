"""Régénère les PDF de chaque version du jeu : Print & Play (règles + matériel) et règles illustrées.
La Roue des Vies → pnp.pdf / regles.pdf ; La Roue des Saveurs → pnp-cuisine.pdf / regles-cuisine.pdf ;
La Grande Roue → pnp-belle.pdf / regles-belle.pdf.
Usage : python3 tools/make_pdfs.py [vies cuisine belle]  (depuis la racine du dépôt)."""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
SKINS = {'vies': '', 'cuisine': '-cuisine', 'belle': '-belle'}
LANGS = {'fr': '', 'en': '-en', 'it': '-it'}
async def main(which, langs):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for v in which:
          for lg in langs:
            suf = SKINS[v] + LANGS[lg]
            pg = await b.new_page(viewport={'width': 1200, 'height': 900})
            await pg.add_init_script("Object.defineProperty(window,'EMPIRES_FIREBASE',{value:null,writable:false})")
            url = (ROOT / 'index.html').as_uri() + '?v=' + v + '&lang=' + lg
            await pg.goto(url + '#imprimer'); await pg.wait_for_timeout(1500); await pg.evaluate('document.fonts.ready.then(() => fitCards())'); await pg.wait_for_timeout(300)
            await pg.pdf(path=str(ROOT / f'pnp{suf}.pdf'), format='A4', print_background=True, prefer_css_page_size=True)
            await pg.goto(url + '#regles'); await pg.wait_for_timeout(1200)
            await pg.emulate_media(media='print')
            await pg.pdf(path=str(ROOT / f'regles{suf}.pdf'), format='A4', print_background=True, margin={'top': '12mm', 'bottom': '12mm', 'left': '12mm', 'right': '12mm'})
            await pg.close()
            print(f'pnp{suf}.pdf et regles{suf}.pdf régénérés')
        await b.close()
asyncio.run(main([a for a in sys.argv[1:] if a in SKINS] or list(SKINS), [a for a in sys.argv[1:] if a in LANGS] or list(LANGS)))
