import json,re,sys
sys.path.insert(0,'/home/claude')
from tr_ui import T
from tr_names import VIES,CUISINE,BELLE
d={'en':{},'it':{}}
for line in T.strip().split('\n'):
    if not line.strip(): continue
    parts=[p.strip() for p in line.split('|||')]
    assert len(parts)==3, line
    fr,en,it=parts
    for l,v in (('en',en),('it',it)):
        if fr.count('#')!=v.replace('&#32;','').count('#') or fr.count('%')!=v.count('%'):
            print('NB',l,fr[:60],'|',v[:60]) if not (fr=='toujours par #' and l=='en') else None
        d[l][fr]=v.replace('&#32;',' ')
def names(txt):
    out={'en':({},{}),'it':({},{})}
    for line in txt.strip().split('\n'):
        i,en,it=[p.strip() for p in line.split('|')]
        k=1 if i.startswith('M') else 0
        out['en'][k][i]=en; out['it'][k][i]=it
    return out
N={'vies':names(VIES),'cuisine':names(CUISINE),'belle':names(BELLE)}
for l in ['en','it']:
    skins={k:{'names':N[k][l][0],'wonders':N[k][l][1]} for k in N}
    rules=open(f'/home/claude/tr_rules_{l}.js').read()
    js=f"/* Traduction {l} (générée par build_i18n.py) */\nwindow.I18N = window.I18N || {{}};\n(function () {{\nconst I = window.I18N.{l} = {{ dict: {json.dumps(d[l],ensure_ascii=False,indent=0)}, skins: {json.dumps(skins,ensure_ascii=False)} }};\n{rules}\n}})();\n"
    open(f'/home/claude/gh_empires/i18n-{l}.js','w').write(js)
print({l:len(d[l]) for l in d})
