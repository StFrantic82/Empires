import json,re
exec(open('/tmp/gs/l1.py').read().split("rows=[]")[0].split("order=")[0])
d=json.load(open('/tmp/gs/data.json'))
by={c['id']:c for c in d['cards']}
order=['b5','b38','b8','b33','b44','b6','b14','b28','b45','b4','b60','b51','b12','b16','b3','b18','b26','b10','b11','b31','b13','b7','b23','b62','b21','b63','b61','b19','b32','b56']
COL={'Entrée':(0.41568628,0.65882355,0.30980393),'Plat':(1,0,0),'Dessert':(0.94509804,0.7607843,0.19607843),'Boisson':(0.23529412,0.47058824,0.84705883),'Joker':(0.6,0.6,0.6),'ep':(0.93,0.49,0.1),'resto':(0.55,0.2,0.75),'Départ':(0.48,0.12,0.12)}
pat=re.compile(r"(Entrées?|Plats?|Desserts?|Boissons?|Joker|épices?|Épices?|Restaurants? étoilés?|Départ)")
def key(m):
    for k in ['Entrée','Plat','Dessert','Boisson']:
        if m.startswith(k): return k
    if m=='Joker': return 'Joker'
    if m.lower().startswith('épice'): return 'ep'
    if m.startswith('Restaurant'): return 'resto'
    return 'Départ'
def rgb(c): return {"rgbColor":{"red":c[0],"green":c[1],"blue":c[2]}}
def colored(txt,st0,runs):
    for m in pat.finditer(txt):
        runs.append({"startIndex":st0+m.start(),"format":{"bold":True,"foregroundColorStyle":rgb(COL[key(m.group(0))])}})
        runs.append({"startIndex":st0+m.end(),"format":{}})
vals=[];effruns=[];reqruns=[]
for id in order:
    c=by[id];parts=[]
    if c['imm']: parts.append(('Immédiat',c['imm']))
    if c['perm']: parts.append(('Permanent',c['perm']))
    if c['fin']: parts.append(('Fin',c['fin'].replace('par Épices','par épice')))
    s='';runs=[]
    for i,(lab,t) in enumerate(parts):
        if i: s+='\n'
        runs.append({"startIndex":len(s),"format":{"bold":True}}); s+=lab+' : '
        runs.append({"startIndex":len(s),"format":{}}); colored(t,len(s),runs); s+=t
    runs=[r for r in runs if r['startIndex']<len(s)]
    rq=c['prereq']; rr=[]; colored(rq,0,rr); rr=[r for r in rr if r['startIndex']<len(rq)]
    vals.append([c['nom'],c['cout'],None,s,c['pv'],c['epices'] or '',c['age'],'Départ' if c['depart'] else '',c['reduc'],rq])
    effruns.append({"values":[{"textFormatRuns":runs}]}); reqruns.append({"values":[{"textFormatRuns":rr}]})
json.dump(vals,open('/tmp/gs/l2vals.json','w'),ensure_ascii=False)
json.dump([effruns,reqruns],open('/tmp/gs/l2runs.json','w'),ensure_ascii=False)
for v in vals: print(v[:2],v[4:])
