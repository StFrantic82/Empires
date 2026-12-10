import lupa,sys
L=lupa.LuaRuntime()
src=open('/home/claude/tts/script.lua').read()
mock=r'''
log={}
function mk(n) local o={name=n}
  o.createButton=function(t) log[#log+1]="btn "..t.label end; o.editButton=function() end
  o.clearButtons=function() end; o.setPositionSmooth=function() end
  o.setCustomObject=function(t) o.co=t return true end; o.setName=function(s) o.nm=s end; o.setLock=function() end
  o.setColorTint=function(c) log[#log+1]=string.format("tint %.2f %.2f %.2f",c[1],c[2],c[3]) end; o.getGUID=function() return tostring(o) end; o.getBounds=function() return {size={x=8.4}} end; o.getScale=function() return {x=1,y=1,z=1} end; o.setScale=function(v) log[#log+1]=string.format("scale %.2f",v[1]) end
  o.shuffle=function() end; o.takeObject=function(t) log[#log+1]=string.format('take %.1f %.1f',t.position[1],t.position[3]) end
  return o end
Global={}
getObjectFromGUID=function() return mk('tile') end
getSeatedPlayers=function() return {"White","Red"} end
spawnObject=function(t) local o=mk(t.type); if t.callback_function then t.callback_function(o) end; log[#log+1]=string.format('spawn %s %.1f %.1f',t.type,t.position[1],t.position[3]); return o end
spawnObjectData=function(t) local d=t.data; if not d.CustomDeck then log[#log+1]="data "..d.Name.." "..d.CustomPDF.PDFUrl return end local id=next(d.CustomDeck); log[#log+1]='deck '..d.Nickname..' '..#d.ContainedObjects..' '..d.ContainedObjects[1].Nickname..' '..d.ContainedObjects[#d.ContainedObjects].Nickname..' '..d.CustomDeck[id].FaceURL; t.callback_function(mk('deck')) end
Wait={time=function(f) f() end}
Color={fromString=function(c) return {1,1,1} end}
broadcastToAll=function(s) log[#log+1]='msg '..s end
'''
L.execute(mock); L.execute(src)
L.execute('JSON={encode=function() return "" end}; math.atan2=math.atan2 or math.atan; onLoad(); set3(); setup("%s","White")'%(sys.argv[1] if len(sys.argv)>1 else 'it'))
log=L.eval('log'); print('\n'.join(log[i] for i in range(1,len(log)+1)))
