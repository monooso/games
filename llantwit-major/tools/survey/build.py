from elev import *
import sys
sys.path.append('modules')
import shapely as s
from shapely import Polygon as P,LineString as L,Point as Pt
from scipy.ndimage import maximum_filter
import random
random.seed(11)
bounds=s.box(-207,-123,140,109)
def polygons(v):return [a for a in s.get_parts(v) if a.geom_type=='Polygon' and a.area>.005]
def arr(p):return np.round(np.array(p.coords),3).tolist()
def outlines(p):return [arr(r) for g in polygons(p) for r in [g.exterior,*g.interiors]]
bld=[];houses=[];roads=[];walk=[];lines=[];paths=[];access=[]
core=s.box(-163,-53,43,27)
for i,t,p in ways:
 if not bounds.intersects(L(p)):continue
 if i==31544884:yard=P(p)
 if i==386879946:car=P(p)
 if 'building' in t:
  poly=P(p).buffer(0)
  bld.append(poly)
  c=poly.centroid;x,y=c.x,c.y
  if not (-200<x<136 and -121<y<111):continue
  xx,yy=map(round,(x,y))
  loc=(abs(X-x)<30)&(abs(Y-y)<30)
  inside=s.contains_xy(poly,X[loc],Y[loc])
  top=np.percentile(S[loc][inside],96) if inside.any() else val(G,x,y)+6
  houses.append([i,t.get('name',''),arr(poly.exterior),round(float(top)-43,2)])
 if 'highway' in t:
  h=t['highway']
  if h in ['steps','footway','path','cycleway']:
   if i!=1167850845:paths.append(L(p).buffer(.84))
   if i==31766710:access.append(L(p).buffer(1.4))
   continue
  w={23679030:2.47,310381660:2.71,23679024:2.69,23679079:2.47,658313882:1.62,31544850:1.76,31544857:1.83,31258178:2.3,31766467:1.93}.get(i,{'tertiary':2.95,'service':1.65,'residential':2.5}.get(h,2.1))
  rd=L(p).buffer(w,quad_segs=4)
  roads.append(rd)
  if i in [23679030,310381660,23679024,23679079,658313882,31544850,31544857,31258178,31766467,1246721648,1246721649,31545572,1234964226,4597019,31718024,31542709]:
   walk.append(rd)
   lines.append([t.get('name',''),p,w])
blocks=s.union_all(bld)
patio=P([(-22.78,-15.56),(-21,-13),(-19,-11.6),(-16,-10.48),(-15,-16),(-6,-16),(-9,-24),(-18,-26),(-26,-22)])
extra=P([(-55,-12),(-49,-38),(-39,-39),(-26,-14),(-26,-10)])
roads+= [P([(-30,-13),(-24,-11),(-15,-8),(-9,-7.6),(-10,-3.7),(-19,-5.9),(-29,-8.1)]),P([(-49,-13),(-51,-14),(-54,-13.5),(-54,-10),(-49,-10)])]
road=s.union_all(roads).buffer(1.15,quad_segs=4).buffer(-1.15,quad_segs=4).intersection(bounds)
road=s.simplify(road,.042)
pave=s.union_all([road.buffer(1.33),extra,road.buffer(2.6).intersection(s.box(-91,-13,-37,2)),P([(-51,-40),(-36,-40),(-25,-12),(-52,-11)]),s.box(-68,-14,-55,-9),s.box(-26,-13,-10,-9)]).difference(road)
curb=road.buffer(.17).difference(road)
walk=s.union_all(walk).buffer(1.98).union(extra).union(patio).union(yard.buffer(-.28)).union(s.union_all(access)).union(car).intersection(core)
walk=walk.difference(blocks.buffer(.24))
out='../../dist/'
data={'houses':houses,'lines':lines,'walk':outlines(walk),'kerb':outlines(road.intersection(s.box(-121,-62,59,37))),'yard':arr(yard.exterior),'car':arr(car.exterior)}
# Terrain sampling in local metres, heights relative to 43 m OD.
np.round((G-43)*1000).astype('<i2').tofile(out+'heights.bin')
data['trees']=[]
peaks=(maximum_filter(S,size=7)==S)&(H>4.4)&(X>-190)&(X<115)&(Y>-96)&(Y<76)
avoid=blocks.buffer(1.9).union(road.buffer(.3)).union(car)
for x,y,h in zip(X[peaks],Y[peaks],H[peaks]):
 if not avoid.contains(Pt(x,y)) and not (-56<x<5 and -34<y<2):
  data['trees'].append([int(x),int(y),round(float(h),1)])
print(len(houses),len(data['trees']),[t for t in data['trees'] if abs(t[0])<65 and abs(t[1])<45])
geo={}
def mesh(name,g,size):
 g=g.intersection(bounds).buffer(0)
 minx,miny,maxx,maxy=g.bounds
 xx,yy=np.meshgrid(np.arange(minx,maxx,size),np.arange(miny,maxy,size))
 cells=s.box(xx.ravel(),yy.ravel(),xx.ravel()+size,yy.ravel()+size)
 parts=s.get_parts(s.intersection(cells,g))
 tris=s.get_parts(s.constrained_delaunay_triangles(parts))
 a=s.get_coordinates(tris).reshape(-1,4,2)[:,:3,:]
 geo[name]=np.round(a.reshape(-1,2)*100).astype('<i2')
mesh('grass',bounds.difference(road.buffer(.3)).difference(pave.buffer(-.05)).difference(car.buffer(-.12)).difference(patio.buffer(-.1)),3.5)
mesh('road',road.union(car),1.48)
mesh('walk',pave.difference(curb).difference(patio).difference(car).difference(extra),1.55)
mesh('brick',extra.difference(road.buffer(.17)),1.25)
mesh('kerb',curb,1.05)
mesh('cobble',patio,1.1)
mesh('path',s.union_all(paths).difference(road),1.4)
# Screened double yellow lines along the historic streets
paint=s.union_all([road.buffer(-r).difference(road.buffer(-r-.077)) for r in [.115,.276]])
mesh('paint',paint.intersection(s.box(-113,-44,54,11)).difference(s.box(-110,2,-10,12)),.82)
data['counts']={k:len(v) for k,v in geo.items()}
print(data['counts'])
np.concatenate(list(geo.values())).tofile(out+'ground.bin')
json.dump(data,open(out+'town.json','w'),separators=(',',':'))
