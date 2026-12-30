import xml.etree.ElementTree as E
import math, json
root=E.parse('ll.osm')
def tags(n):return {t.get('k'):t.get('v') for t in n.findall('tag')}
def pos(n):return [round((float(n.get('lon'))+3.4859641)*69584,2),round((51.4080919-float(n.get('lat')))*111255,2)]
nodes={n.get('id'):pos(n) for n in root.findall('node')}
ways=[]
for w in root.findall('way'):
 p=[nodes[n.get('ref')] for n in w.findall('nd')]; t=tags(w)
 if not p or min(math.hypot(x,y) for x,y in p)>265:continue
 ways.append([int(w.get('id')),t,p])
pts=[[tags(n),pos(n)] for n in root.findall('node') if tags(n) and math.hypot(*pos(n))<265]
if __name__=='__main__':
 for t,p in pts:
  if 'name' in t or (math.hypot(*p)<75 and 'amenity' in t): print(p,t.get('name',t.get('amenity')))
 for i,t,p in ways:
  if 'name' in t and min(math.hypot(*j) for j in p)<155:print(i,p[0],t['name'],t.get('building',t.get('highway')))
