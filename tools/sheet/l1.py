import json,re
d=json.load(open('/tmp/gs/data.json'))
by={c['nom'].lower():c for c in d['cards'] if c['niv']==1}
order=["Gaspacho","Guacamole","Quiche lorraine","Rouleaux de printemps","Salade niçoise","Soupe à l’oignon","Taboulé","Burger","Chili con carne","Couscous","Hachis parmentier","Pad thaï","Pâtes carbonara","Rougail Saucisse","Clafoutis aux cerises","Croissants","Crème brûlée","Crêpes","Mousse au chocolat","Riz au lait","Tarte Tatin","Café gourmand","Chocolat chaud","Citronnade maison","Lassi à la mangue","Mojito","Gin Tonic","Thé à la menthe","Plateau de mezzés","Ramen","Tiramisu","Sangria","Bento","Croque-monsieur","Ratatouille","Pain de campagne"]
COL={'Entrée':(0.41568628,0.65882355,0.30980393),'Plat':(1,0,0),'Dessert':(0.94509804,0.7607843,0.19607843),'Boisson':(0.23529412,0.47058824,0.84705883),'Joker':(0.6,0.6,0.6),
 'ep':(0.93,0.49,0.1),'resto':(0.55,0.2,0.75),'Départ':(0.48,0.12,0.12)}
pat=re.compile(r"(Entrées?|Plats?|Desserts?|Boissons?|Joker|épices?|Épices?|Restaurants? étoilés?|Départ)")
def key(m):
    if m.startswith(('Entrée',)): return 'Entrée'
    if m.startswith('Plat'): return 'Plat'
    if m.startswith('Dessert'): return 'Dessert'
    if m.startswith('Boisson'): return 'Boisson'
    if m=='Joker': return 'Joker'
    if m.lower().startswith('épice'): return 'ep'
    if m.startswith('Restaurant'): return 'resto'
    return 'Départ'
def rgb(c): return {"rgbColor":{"red":c[0],"green":c[1],"blue":c[2]}}
base={"fontFamily":"Calibri"}
def cell_text(parts):
    # parts: list of (label, text)
    s='';runs=[]
    for i,(lab,txt) in enumerate(parts):
        if i: s+='\n'
        runs.append({"startIndex":len(s),"format":{"bold":True}}); s+=lab+' : '
        runs.append({"startIndex":len(s),"format":{}})
        st=len(s)
        for m in pat.finditer(txt):
            runs.append({"startIndex":st+m.start(),"format":{"bold":True,"foregroundColorStyle":rgb(COL[key(m.group(0))])}})
            runs.append({"startIndex":st+m.end(),"format":{}})
        s+=txt
    runs=[r for r in runs if r["startIndex"]<len(s)]
    return s,runs
rows=[]
for nom in order:
    c=by[nom.lower()]
    parts=[]
    if c['imm']: parts.append(('Immédiat',c['imm']))
    if c['perm']: parts.append(('Permanent',c['perm']))
    if c['fin']: parts.append(('Fin',c['fin'].replace('par Épices','par épice')))
    txt,runs=cell_text(parts) if parts else ('',[])
    def num(v): return {"userEnteredValue":{"numberValue":v},"userEnteredFormat":{"horizontalAlignment":"CENTER"}}
    def st(v,fmt=None): 
        x={"userEnteredValue":{"stringValue":v},"userEnteredFormat":{"horizontalAlignment":"CENTER"}}
        return x
    eff={"userEnteredValue":{"stringValue":txt},"userEnteredFormat":{"wrapStrategy":"WRAP","verticalAlignment":"MIDDLE"}}
    if runs: eff["textFormatRuns"]=runs
    rowC=[num(c['cout'])]
    rowEFJ=[eff,num(c['pv']),
        num(c['epices']) if c['epices'] else st(''),
        st(c['age']),
        st('Départ' if c['depart'] else '', {**base,"bold":True,"foregroundColorStyle":rgb(COL['Départ'])} if c['depart'] else None),
        st(c['reduc'])]
    rows.append((rowC,rowEFJ))
reqs=[]
reqs.append({"updateCells":{"start":{"sheetId":0,"rowIndex":2,"columnIndex":2},"rows":[{"values":rc} for rc,_ in rows],"fields":"userEnteredValue,userEnteredFormat.horizontalAlignment"}})
reqs.append({"updateCells":{"start":{"sheetId":0,"rowIndex":2,"columnIndex":4},"rows":[{"values":r_} for _,r_ in rows],"fields":"userEnteredValue,userEnteredFormat.horizontalAlignment,userEnteredFormat.wrapStrategy,userEnteredFormat.verticalAlignment,textFormatRuns"}})
hdr=[{"userEnteredValue":{"stringValue":h},"userEnteredFormat":{"textFormat":{**base,"bold":True}}} for h in ["Coût en épices","Toque exigée","Départ","Réduction de poste"]]
reqs.append({"updateCells":{"start":{"sheetId":0,"rowIndex":1,"columnIndex":6},"rows":[{"values":hdr}],"fields":"userEnteredValue,userEnteredFormat.textFormat"}})
reqs.append({"updateDimensionProperties":{"range":{"sheetId":0,"dimension":"COLUMNS","startIndex":4,"endIndex":5},"properties":{"pixelSize":420},"fields":"pixelSize"}})
reqs.append({"updateDimensionProperties":{"range":{"sheetId":0,"dimension":"COLUMNS","startIndex":6,"endIndex":10},"properties":{"pixelSize":150},"fields":"pixelSize"}})
reqs.append({"repeatCell":{"range":{"sheetId":0,"startRowIndex":2,"endRowIndex":38,"startColumnIndex":6,"endColumnIndex":10},"cell":{"userEnteredFormat":{"textFormat":{"fontFamily":"Calibri"}}},"fields":"userEnteredFormat.textFormat"}})
reqs.append({"repeatCell":{"range":{"sheetId":0,"startRowIndex":2,"endRowIndex":38,"startColumnIndex":8,"endColumnIndex":9},"cell":{"userEnteredFormat":{"textFormat":{"fontFamily":"Calibri","bold":True,"foregroundColorStyle":rgb(COL["Départ"])}}},"fields":"userEnteredFormat.textFormat"}})
json.dump(reqs,open('/tmp/gs/l1req.json','w'),ensure_ascii=False)
print(len(reqs), len(json.dumps(reqs,ensure_ascii=False)))
