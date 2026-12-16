import json
exec(open('/tmp/gs/l2b.py').read().split("vals=[]")[0])  # by(id), order2, COL, pat, key, rgb, colored
order2=order
d=json.load(open('/tmp/gs/data.json')); byn={c['nom'].lower():c for c in d['cards'] if c['niv']==1}
order1=["Soupe au pistou", "Rillettes", "Quiche lorraine", "Œufs mimosa", "Salade niçoise", "Soupe à l’oignon", "Poireaux vinaigrette", "Steak-frites", "Cassoulet", "Couscous", "Hachis parmentier", "Blanquette de veau", "Tartiflette", "Rougail saucisse", "Clafoutis aux cerises", "Profiteroles", "Crème brûlée", "Crêpes", "Mousse au chocolat", "Riz au lait", "Tarte Tatin", "Café gourmand", "Chocolat chaud", "Citronnade maison", "Diabolo menthe", "Ti-punch", "Panaché", "Thé à la menthe", "Plateau de charcuterie", "Potée auvergnate", "Millefeuille", "Vin chaud", "Casse-croûte", "Croque-monsieur", "Ratatouille", "Pain de campagne"]
def sv(v,runs=None):
    c={"userEnteredValue":{"numberValue":v} if isinstance(v,(int,float)) else {"stringValue":str(v)}}
    if runs is not None: c["textFormatRuns"]=runs
    return c
def eff(c):
    parts=[]
    if c['imm']: parts.append(('Immédiat',c['imm']))
    if c['perm']: parts.append(('Permanent',c['perm']))
    if c['fin']: parts.append(('Fin',c['fin'].replace('par Épices','par épice')))
    s='';runs=[]
    for j,(lab,t) in enumerate(parts):
        if j: s+='\n'
        runs.append({"startIndex":len(s),"format":{"bold":True}}); s+=lab+' : '
        runs.append({"startIndex":len(s),"format":{}}); colored(t,len(s),runs); s+=t
    return s,[r for r in runs if r['startIndex']<len(s)]
red=lambda c: (c['reduc']+' (−2 par renfort)') if c['reduc'] else ''
R1=[];R1b=[]
for n in order1:
    c=byn[n.lower()]; s,runs=eff(c)
    R1.append({"values":[sv(c['cout']), sv(c['epices'] or ''), sv(c['age']), sv('Départ' if c['depart'] else ''), sv(red(c))]})
    R1b.append({"values":[sv(s,runs), sv(c['pv'])]})
R2=[]
for id in order2:
    c=by[id]; s,runs=eff(c); rq=c['prereq']; rr=[]; colored(rq,0,rr); rr=[r for r in rr if r['startIndex']<len(rq)]
    R2.append(([sv(c['cout']), sv(c['epices'] or ''), sv(c['age']), sv('Départ' if c['depart'] else ''), sv(red(c)), sv(rq,rr)],[sv(s,runs), sv(c['pv'])]))
S2=1428027103
reqA=[{"updateCells":{"start":{"sheetId":0,"rowIndex":3,"columnIndex":2},"rows":R1,"fields":"userEnteredValue"}},
      {"updateCells":{"start":{"sheetId":0,"rowIndex":3,"columnIndex":8},"rows":R1b,"fields":"userEnteredValue,textFormatRuns"}}]
reqB=[{"updateCells":{"start":{"sheetId":S2,"rowIndex":3,"columnIndex":2},"rows":[{"values":a} for a,_ in R2],"fields":"userEnteredValue,textFormatRuns"}},
      {"updateCells":{"start":{"sheetId":S2,"rowIndex":3,"columnIndex":9},"rows":[{"values":b} for _,b in R2],"fields":"userEnteredValue,textFormatRuns"}}]
open('FA.json','w').write(json.dumps(reqA,ensure_ascii=False,separators=(',',':')))
open('FB.json','w').write(json.dumps(reqB,ensure_ascii=False,separators=(',',':')))
print(len(json.dumps(reqA,ensure_ascii=False)),len(json.dumps(reqB,ensure_ascii=False)))
