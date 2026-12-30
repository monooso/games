from elev import *
import sys
sys.path.append('modules')
import shapely as s
from shapely import Polygon as P,LineString as L,Point as Pt
from scipy.ndimage import maximum_filter
import random
random.seed(11)
bounds=s.union_all([s.box(-207,-123,140,155),s.box(135,-106,501,57),s.box(330,35,584,154)])
def polygons(v):return [a for a in s.get_parts(v) if a.geom_type=='Polygon' and a.area>.005]
def arr(p):return np.round(np.array(p.coords),3).tolist()
def outlines(p):return [arr(r) for g in polygons(p) for r in [g.exterior,*g.interiors]]
bld=[];houses=[];roads=[];walk=[];lines=[];paths=[];access=[]
core=s.box(-163,-53,43,27).union(s.box(25,-40,54,42)).union(s.box(-34,21,22,81))
# Colhugh Street as far as the junction by the Court. Keep the private
# drive separate from the Town Hall car park across the boundary wall.
core=core.union(s.box(33,40,59,80)).union(s.box(-36,56,42,127))
court=P([(-12.8,91.3),(-6.9,89.3),(-2.8,100.1),(8.8,95.1),(5.5,85.9),(17.6,81.4),(21.4,76.8),(26.2,79.3),(29.2,77.4),(31.65,81.4),(28,86.8),(17.8,97.1),(15.9,99.6),(15.5,102.4),(22.8,112.9),(10,125.9),(.53,108.63),(-7.9,112.8),(-9.9,107.8),(-8.7,106.92)])
garden=P([(-18.6,76.5),(20.4,62),(34,57.8),(37.2,60.4),(27.3,81.4),(7,99),(-4.4,97),(-9,89),(-15,90)])
# Only the street frontage of the precinct is open at this stage.
core=s.union_all([core,s.box(36,-69,158,-24),s.box(136,-61,250,-17),
 s.box(218,-46,377,1),s.box(313,-30,440,26),s.box(375,6,464,128)])
# The clinic and the library share a forecourt. The RFC has an angled
# two-storey section extending part way along the hall, leaving a corner free.
rfc=[(402.14,71.15),(421.6,53.68),(425.56,58.08),(430.9,53.29),(444.89,67.04),(419.69,91.24)]
frontage=P([(136,-54.7),(202,-52),(218,-55),(282,-37),(302,-32),(364,-22),(381,-15),(381,1),(299,-15),(279,-20),(217,-29),(170,-35),(167,-29),(141,-32)])
forecourt=P([(394,24.1),(400,24.8),(403,20.1),(413.3,22.1),(418,27.4),(413.3,45.6),(409,43),(390,38)])
green=P([(394,7),(459,18),(464,61),(443,77),(416,98),(409,92),(413,76),(398,67),(384,69)])
club=P([(385.8,56.31),(389.4,55.5),(408.58,59.65),(410,64.5),(402.14,71.15),(418.35,93.92),(383.1,125.3),(374.8,123.7)])
bays=[P(p) for i,t,p in ways if i in (386880044,386880202,386880427,639206561)]
bays.extend([P([(294,-23.35),(330.9,-17.3),(349,-12.97),(347.79,-5.35),(292.38,-17.81)]),
 P([(139,-45),(168,-38),(167,-33.15),(139,-38.9)])])
# Keep the long side lane and the car park separate except at their shared entrance.
apron=P([(-18.7,13.2),(.8,6.6),(4.6,5),(9,-2),(16,-6),(23,-3),(18,-.3),(12,2),(8,7),(6.5,16),(4.8,21),(-9,27.8),(-15,23.4)])
# Two missing footprints, local IDs. The western ridge is visible in the surface survey.
for i,n,p,top in [(-1,'Public toilets',[(2,17.5),(6.5,16.3),(9,25.7),(4.5,26.9)],4.55),
                  (-2,'',[(-11.6,27.1),(-5.1,32.2),(-17.3,47.75),(-23.8,42.65)],9.22)]:
 poly=P(p)
 bld.append(poly)
 houses.append([i,n,arr(poly.exterior),top])
for i,t,p in ways:
 if not bounds.intersects(L(p)):continue
 if i==31544884:yard=P(p)
 if i==386879946:
  car=P([(-11.31,27.11),(-3.86,20.18),(1.04,17.51),(4.04,26.96),(10.85,24.72),(20.35,61.48),(3.52,68.56),(-26.15,78.25),(-23.1,48.1),(-16.56,52.87),(-15.73,49.68),(-3.92,33.89)])
  continue
 if i==386718304:p=rfc+[rfc[0]]
 if 'building' in t:
  poly=P(p).buffer(0)
  bld.append(poly)
  c=poly.centroid;x,y=c.x,c.y
  if not (-200<x<500 and -121<y<153 and (x<140 or y<43 or x>339)):continue
  xx,yy=map(round,(x,y))
  loc=(abs(X-x)<30)&(abs(Y-y)<30)
  inside=s.contains_xy(poly,X[loc],Y[loc])
  top=np.percentile(S[loc][inside],96) if inside.any() else val(G,x,y)+6
  houses.append([i,t.get('name',''),arr(poly.exterior),round(float(top)-43,2)])
 if 'highway' in t:
  h=t['highway']
  if h in ['steps','footway','path','cycleway']:
   if i in (1173709736,1173709726,1173709727,1173709734,1173709725,386834696,1173709724,1173709728):
    access.append(L(p).buffer(1.28))
   if i!=1167850845:paths.append(L(p).buffer(.84))
   if i==31766710:access.append(L(p).buffer(1.4))
   continue
  if i in (31544836,852415559,697114896):continue
  if i==389927829:p=p[-7:]
  if i==31718122:
   # Limit this spur to the pedestrian entrance by the zebra.
   p=p[:2]
  if i==45019902:p=[(394.25,2.99),(394.67,9.5),(389.8,33.9),(385.8,56.31)]
  if i==4597019:
   # Offset the carriageway on the narrow section to clear Island House.
   p=[(34.69,-19.56),(35.34,-15.91),(39.19,-1.79),(40.85,7.92),(41.99,12.26),(41.89,17.79),*p[6:]]
  w={31718031:3.08,407830455:3.32,389927829:3.5,4597016:3.45,45019902:2.69,23626512:2.83,31962722:1.74,904029963:2.34,904029964:2.45,4597019:2.28,1246721649:2.36,1246721648:2.51,23679030:2.47,310381660:2.71,23679024:2.69,23679079:2.47,658313882:1.62,31544850:1.76,31544857:1.83,31258178:1.48,31766467:1.72}.get(i,{'tertiary':2.95,'service':1.65,'residential':2.5}.get(h,2.1))
  rd=L(p).buffer(w,quad_segs=4)
  if i==31258178:rd=rd.union(L(p[:7]).buffer(2.25))
  if i==31766467:rd=rd.union(L(p[:4]).buffer(2.32))
  roads.append(rd)
  if i in [23679030,310381660,23679024,23679079,658313882,31544850,31544857,31258178,31766467,1246721648,1246721649,31545572,1234964226,4597019,31718024,31542709,31718031,407830455,389927829,4597016,45019902,23626512,23725897,31962722,29000570,904029963,904029964]:
   walk.append(rd)
   lines.append([t.get('name',''),p,w])
blocks=s.union_all(bld)
# Paved splays by the back of Island House and the mouth of Colhugh.
island=P([(17,-8),(29,-15),(34,-18),(36,-14),(32,-11),(27,-6),(27,1),(31,6),(37,5),(39,10),(33,11),(30,9),(22,1)])
roads.extend([apron,car,island,court,club,*bays,Pt(404.32,-.08).buffer(6.85)])
roads.append(P([(397.3,-10.8),(406,-11.2),(417.7,2.6),(426.9,10.7),(412,9.6),(400.7,8),(396.3,7),(397.3,3)]))

patio=P([(-22.78,-15.56),(-21,-13),(-19,-11.6),(-16,-10.48),(-15,-16),(-6,-16),(-9,-24),(-18,-26),(-26,-22)])
extra=P([(-55,-12),(-49,-38),(-39,-39),(-26,-14),(-26,-10)])
roads+= [P([(-30,-13),(-24,-11),(-15,-8),(-9,-7.6),(-10,-3.7),(-19,-5.9),(-29,-8.1)]),P([(-49,-13),(-51,-14),(-54,-13.5),(-54,-10),(-49,-10)])]
road=s.union_all(roads).buffer(1.15,quad_segs=4).buffer(-1.15,quad_segs=4).intersection(bounds)
road=s.simplify(road,.042)
pave=s.union_all([forecourt,frontage,road.buffer(1.33),extra,road.buffer(2.6).intersection(s.box(-91,-13,-37,2)),P([(-51,-40),(-36,-40),(-25,-12),(-52,-11)]),s.box(-68,-14,-55,-9),s.box(-26,-13,-10,-9)]).difference(road)
lane=L([(-13,25),(-19,32),(-26,43),(-28,50),(-30.56,75.53),(-32.85,98.89),(-33.48,111.41),(-32.88,125.42)])
pave=pave.difference(car.buffer(1.7)).difference(lane.buffer(3.6))
curb=road.buffer(.17).difference(road)
curb=curb.difference(lane.buffer(3.6))
walk=s.union_all(walk).buffer(1.98).union(extra).union(patio).union(yard.buffer(-.28)).union(s.union_all(access)).union(car).union(apron).union(island).union(court).union(garden).intersection(core)
walk=walk.union(s.union_all([frontage,forecourt,green,club,*bays]).intersection(core))
walk=walk.difference(blocks.buffer(.24)).difference(lane.buffer(5).difference(lane.buffer(1.24)).difference(car).intersection(s.box(-39,30,-10,128)))
out='../../dist/'
data={'gridWidth':X.shape[1],'eastPaving':[arr(g.exterior) for g in [frontage,forecourt,club,*bays]],'houses':houses,'lines':lines,'walk':outlines(walk),'kerb':outlines(road.intersection(s.box(-121,-81,486,139))),'yard':arr(yard.exterior),'car':arr(car.exterior),'court':arr(court.exterior),'apron':arr(apron.exterior),'island':arr(island.exterior)}
# Terrain sampling in local metres, heights relative to 43 m OD.
np.round((G-43)*1000).astype('<i2').tofile(out+'heights.bin')
data['trees']=[]
peaks=(maximum_filter(S,size=7)==S)&(H>4.4)&(X>-190)&(X<115)&(Y>-96)&((Y<76)|((Y<122)&(X>-38)&(X<57)))
peaks |= (maximum_filter(S,size=7)==S)&(H>4.65)&(X>=115)&(X<490)&(Y>-77)&((Y<31)|((Y<142)&(X>350)))
avoid=blocks.buffer(1.9).union(road.buffer(.4)).union(car).union(forecourt)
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
 # Two-centimetre eastings allow the far end of the pitch to fit int16.
 geo[name]=np.round(a.reshape(-1,2)*[50,100]).astype('<i2')
mesh('grass',bounds.difference(road.buffer(.3)).difference(pave.buffer(-.05)).difference(car.buffer(-.12)).difference(patio.buffer(-.1)),4.25)
mesh('road',road,1.85)
mesh('walk',pave.difference(curb).difference(patio).difference(car).difference(extra),1.9)
mesh('brick',extra.difference(road.buffer(.17)),1.25)
mesh('kerb',curb,1.5)
mesh('cobble',patio,1.1)
mesh('path',s.union_all(paths).difference(road),1.4)
data['counts']={k:len(v) for k,v in geo.items()}
print(data['counts'])
np.concatenate(list(geo.values())).tofile(out+'ground.bin')
json.dump(data,open(out+'town.json','w'),separators=(',',':'))
