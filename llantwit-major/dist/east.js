// East Street, the Boverton Road frontage and the approach to the playing field.
export function buildEast({F,h,line,path,panel,wall,gable,windows,door,chimney,label,lamp,bench,row,parked,stripe,mark,data,specials}){
 const P=Math.PI,R=P/2;
 for(let id of [639352661,639206558,639352653,639206562,639206563,639206564,639206565,639206566,639206567,41259635,1173252361,638603814,638603816,638603817,638677525,638677527,386718304])specials.add(id);
 function slab(f,w,d,height){
  f.box(w/2,height/2-.55,-d/2,w,height+1.1,d);
  f.box(w/2,height,-d/2,w+.18,.17,d+.16);
  f.block(w/2,-d/2,w,d)
 }
 function glazing(f,x,y,w,b,count){
  const a=x-w/2,t=y+b/2,r=y-b/2;
  path([[a,r],[a,t],[a+w,t],[a+w,r]].map(([u,v])=>f.pt(u,v,.06)),.91,true);
  for(let i=1;i<count;i++)line(f.pt(a+i*w/count,r,.06),f.pt(a+i*w/count,t,.06),.7);
  line(f.pt(a,t-.44,.06),f.pt(a+w,t-.44,.06),.66)
 }
 function unit(f,w,text,level=0){
  const u=f.sub(0,0,0,level);
  u.box(w/2,3.03,.09,w-.06,.76,.23);
  if(text)label(u,w/2,3.04,.222,w-.35,.66,text);
  const d=w*.72;
  glazing(u,d/2-.17,1.53,d-1.21,2.09,Math.ceil(w/3.3));
  glazing(u,d+.11,1.38,1.31,2.42,2);
  if(w>5.5)glazing(u,(d+w)/2+.3,1.53,w-d-1.17,2.09,1);
  for(let x of [.12,w-.12])u.box(x,1.28,.07,.21,2.79,.24)
 }
 // On the bend the two pub fronts follow different bearings.
 const king=F(68.36,-48.52,-.542,2.83);
 gable(king,15.79,6.94,5.53,2.12);
 slab(king.sub(.3,-6.83),12.35,7.75,3.29);
 for(let x of [1.42,5.6,9.85,14.1]){
  windows(king,x,4.38,1.08,1.42);
  if(x==9.85){
   door(king,x,1.19);king.box(x,2.49,.4,1.78,.21,.94);
   for(let d of [-.9,.9])lamp(king,x+d,2.09)
  }else windows(king,x,1.26,1.66,1.37)
 }
 label(king,5.98,2.91,.12,6.72,.76,'KINGS HEAD');
 for(let x of [.47,7.63,15.16])chimney(king,x,-3.46,7.28,1.1);
 king.box(1.63,4.58,1.04,.06,.08,2.14);
 king.box(1.63,3.87,1.73,.18,1.22,.89);
 for(let d of [-R,R])label(king.sub(1.63,1.73,d),0,3.87,.1,.83,1.05,'KINGS|HEAD');
 const bend=F(84.85,-52.66,-.298,3.18);
 gable(bend,18.18,9.26,6.07,3.11);
 const corner=F(81.87,-56.66,.929,3.1);
 gable(corner,5.06,4.33,5.98,1.78);
 windows(corner,2.53,4.63,1.78,1.55);
 unit(corner,5.06,'');
 const facing=bend.sub(0,-9.26,R);
 for(let x of [2.14,6.72])windows(facing,x,4.65,1.34,1.52);
 glazing(facing,7.23,1.44,3.03,2.13,3);
 windows(bend.sub(18.18,0,-R),4.63,4.74,1.6,1.56);
 for(let [u,w] of [[0,6.45],[6.45,8.51],[14.96,3.22]]){
  if(w>4)unit(bend.sub(u,0),w,'');
  else door(bend,u+1.48);
  for(let x=1.45;x<w;x+=3.12)windows(bend,u+x,4.67,1.17,1.65)
 }
 for(let x of [1,10,17.6])chimney(bend,x,-4.55,8.9);
 const lion=F(82.06,-43.39,P-.418,2.81);
 gable(lion.sub(5.6,0),18.28,6.31,5.68,2.04);
 gable(lion.sub(0,-15.5,R),15.5,5.94,6.47,3.05);
 slab(lion.sub(5.83,-6.2),12.91,4.04,2.96);
 const wing=lion.sub(0,-15.5,R);
 for(let x of [2.2,6.83,11.58]){
  windows(wing,x,4.89,1.49,1.75);
  windows(wing,x,1.62,1.54,1.59);
  wing.box(x,2.51,.06,1.74,.15,.21)
 }
 for(let y of [1.59,4.98])glazing(lion,2.81,y,2.39,1.91,3);
 lion.box(2.81,6.67,.12,4.44,.27,.4);
 for(let u of [7.98,12.31,16.73,21.56])windows(lion,u,4.38,1.18,1.51);
 for(let u of [8.21,16.6]){
  let f=lion.sub(u,.6);
  f.box(0,1.26,-.3,2.92,2.69,.62);f.block(0,-.32,2.92,.65);
  glazing(f,0,1.4,2.7,1.87,3);
  for(let x of [-1.47,1.47])line(f.pt(x,2.6,.12),f.pt(x*.78,3.12,-.63));
  panel(f.pt(-1.56,2.6,.1),f.pt(1.56,2.6,.1),f.pt(1.18,3.12,-.64),f.pt(-1.18,3.12,-.64));
  line(f.pt(-1.56,2.6,.1),f.pt(1.56,2.6,.1))
 }
 label(lion,8.12,3.66,.13,4.2,.97,'THE|WHITE LION');
 door(lion,12.33,1.29);lion.box(12.33,2.48,.31,1.86,.27,.81);
 door(lion,19.36);windows(lion,21.99,1.47,1.45,1.37);
 for(let x of [5.29,13.66,22.77])chimney(lion,x,-3.25,7.62);
 const sign=lion.sub(19.03,1.34,R);
 lion.box(19.03,4.92,.91,.06,.07,1.89);
 sign.box(0,4.24,0,.98,1.17,.18);
 for(let d of [0,P])label(sign.sub(0,0,d),0,4.24,.113,.88,.91,'WHITE|LION');
 wall([[94.84,-46.69],[99,-47.8],[108.2,-47.9],[116.21,-47.51],[122.41,-45.64]],.91,.29);
 wall([[107.17,-35.61],[103.91,-34.8],[99.6,-33.1],[97.26,-32.1]],1.1);
 // Six narrow south-side units with a continuous ridge and low rear extension.
 const terrace=F(166.6,-31.84,P+.2,3.99);
 gable(terrace,31.03,6.3,5.29,1.93);
 slab(terrace.sub(0,-6.26),31,6.62,3.02);
 const cuts=[0,4.67,9.24,14.16,20.04,25.12,31.03];
 for(let j=0;j<6;j++){
  let f=terrace.sub(cuts[j],0),w=cuts[j+1]-cuts[j];
  unit(f,w,['NINA DAVIES','FARMERS PANTRY','VICTORIAS QUEST','THE CHOCOLATE BOX','',''][j],-.14);
  windows(f,w*.5,4.19,1.97,1.24);
  f.post(.08,-.25,.14,.046,5.54)
 }
 const pharmacy=F(187.69,-49.89,.17,4.71);
 gable(pharmacy.sub(0,-29.85,R),29.85,10.82,5.96,3.07);
 unit(pharmacy,10.82,'PHARMACY');
 for(let x of [2.33,7.67])windows(pharmacy,x,4.73,1.86,1.36);
 const returnWall=pharmacy.sub(10.82,0,-R);
 for(let x=2.2;x<14;x+=3.62)windows(returnWall,x,4.49,1.61,1.55);
 // One outline on the map covers many buildings. Keep its pavement edges,
 // then build the alternating parapets, gables and shop windows separately.
 const outline=data.houses.find(a=>a[0]===41259635)[2];
 for(let i=1;i<outline.length;i++){
  let [x,z]=outline[i-1],[u,v]=outline[i],a=[x,7.83,z],b=[u,7.83,v];
  panel(a,b,[u,3,v],[x,3,z]);line(a,b,.7);
  if(i>23&&i<33)line(a,[x,h(x,z)+.13,z],.65)
 }
 const precinct=F(216.78,-46.12,.161,4.89);
 gable(precinct.sub(-11.47,-7.19),11.57,30.5,6.58,2.99);
 const greggs=precinct.sub(-11.51,-6.01,R);
 unit(greggs.sub(-7.8,0),6.43,'GREGGS');
 gable(precinct,11.39,16.41,6.59,2.89);
 slab(precinct.sub(11.32,0),8.55,15.82,6.61);
 slab(precinct.sub(19.87,0),42.67,11.65,3.72);
 for(let [u,w,name] of [[0,11.39,'LM SPORTS'],[11.39,8.48,'PRINCIPALITY'],[19.87,11,'BOOTS'],[30.87,12.38,''],[43.25,5.35,'GOODFELLAS'],[48.6,5.53,'BIG SAMS'],[54.13,8.36,'FEED N SEED']]){
  const f=precinct.sub(u,0);
  unit(f,w,name);
  if(u<19)for(let x of [.27,.73])windows(f,w*x,4.95,1.61,1.77)
 }
 gable(precinct.sub(31,-.72),12.3,7.81,5.65,2.32);
 for(let x of [33.2,37,40.7])windows(precinct.sub(0,-.72),x,4.64,1.64,1.37);
 const spar=F(278.18,-31.76,.158,4.96);
 slab(spar,14.65,15.82,3.57);unit(spar,5.47,'CAFE');unit(spar.sub(5.47,1.2),9.18,'SPAR');
 const market=F(292.91,-27.25,.1635,5.13);
 gable(market,37.36,12.5,5.11,3.77,4.28);
 slab(market.sub(37.22,0),20.93,14.4,3.97);
 for(let x of [1.48,4.81,8.04,11.59,14.45])windows(market,x,3.84,1.47,1.86);
 for(let x of [18.77,25.46,32.15]){
  const bay=market.sub(x,0);
  gable(bay.sub(-1.76,-4.26,R),4.66,3.52,5.55,1.96);
  glazing(bay.sub(0,.41),0,5.01,2.6,1.35,2);
  for(let d of [-1,1])bay.box(d*1.43,1.92,.26,.28,4.56,.57);
  bay.box(0,4.21,.55,3.68,.16,1.3)
 }
 glazing(market,18.8,1.49,2.71,2.72,2);
 label(market,18.8,3.44,.83,3.19,.67,'FILCO');
 for(let x of [26.3,28,29.7,31.4,33.1,34.8])windows(market,x,2.49,.67,1.1,1,1);
 market.box(38.72,2.73,.095,9.66,1.13,.21);
 label(market,38.72,2.73,.215,9.4,.99,'FILCO');
 const post=F(356.71,-14.64,.185,5.27);
 for(let [u,w,d,name] of [[-6.87,6.87,14,''],[0,4.96,9.64,'POST OFFICE'],[4.96,4.81,9,''],[10.79,9.59,6.74,'']]){
  let f=post.sub(u,u>10?1.55:0);
  slab(f,w,d,3.82);unit(f,w,name)
 }
 gable(post.sub(3.37,-9.43),27.88,15.26,4.64,3.79,5.47);
 for(let [x,z] of [[359,-11.11],[360.16,-10.93]]){
  let f=F(x,z,.2);f.post(0,.1,0,.29,1.19);f.post(0,1.29,0,.35,.12,.22);f.block(0,0,.55,.55);
  f.box(0,1.05,.285,.32,.055,.04)
 }
 // Street markings follow the road surface, including the raised pavements.
 function trace(points,tone=.76,lift=.155){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z));
   function p(t){let a=x+(u-x)*t/n,b=z+(v-z)*t/n;return [a,h(a,b)+lift,b]}
   for(let j=0;j<n;j++)line(p(j),p(j+1),tone)
  }
 }
 function bollard(x,z){
  const f=F(x,z);f.post(0,.08,0,.082,.96);f.post(0,.96,0,.11,.13,.06);f.block(0,0,.2,.2)
 }
 function crossing(x,z,a){
  const f=F(x,z,a);
  for(let i=-3;i<=3;i++){
   let b=i*.94;
   for(let u of [-1.61,1.61])stripe(f,u,b-.22,u,b+.22);
   for(let d of [-.22,.22])stripe(f,-1.61,b+d,1.61,b+d)
  }
  for(let s of [-1,1]){
   let b=f.base(1.94*s,3.82*s);
   f.post(1.94*s,b+.12,3.82*s,.087,2.59);
   f.post(1.94*s,b+2.74,3.82*s,.205,.31,.16);f.block(1.94*s,3.82*s,.21,.21);
   for(let j=0;j<4;j++){
    let u=s*(2.63+j*2.25);
    stripe(f,u,2.78*s,u+s*2.06,2.35*s);stripe(f,u+2.06*s,2.35*s,u+2.25*s,2.78*s)
   }
  }
 }
 crossing(198.84,-32.39,.186);crossing(353.35,-4.24,.21);
 for(let [x,z,a] of [[104.14,-55.55,-.11],[292,-14.49,.197],[394.43,6.37,.053],[398.92,1.56,1.22],[402.37,-6.23,-.23],[409.62,4.23,-.92]]){
  const f=F(x,z,a);for(let j=0;j<6;j++)mark(f,-2.28+j*.91,0,.54)
 }
 let ro=F(404.32,-.08);
 for(let r of [1.75,2.04])for(let i=0;i<30;i++){
  let a=i*P/15,b=(i+1)*P/15;
  stripe(ro,r*Math.cos(a),r*Math.sin(a),r*Math.cos(b),r*Math.sin(b))
 }
 for(let i=0;i<3;i++){
  const f=ro.sub(0,0,i*P*2/3-.4);
  stripe(f,-1.3,-3.31,1.11,-3.31);
  for(let d of [-.4,.4])stripe(f,.26,-3.31+d,1.11,-3.31)
 }
 for(let i=1;i<6;i++)bollard(200.6+i*2.63,-39.4+i*.44);
 for(let i=0;i<7;i++)bollard(276.45+i*2.35,-28.55+i*.42);
 for(let [x,z] of [[56.3,-40.34],[94.26,-47.1],[121.3,-47.62],[143.62,-49.55],[172.8,-43.6],[221.02,-40.68],[254.92,-34.39],[282.71,-28.96],[317.28,-18.91],[346.22,-12.81],[374.21,-4.05],[409.32,11.73],[385.55,69.68],[414.43,94.34]]){
  const f=F(x,z,.17);f.post(0,.07,0,.093,5.76,.06);f.block(0,0,.19,.19);
  f.box(0,5.84,.54,.11,.09,1.11);f.box(0,5.75,1.18,.37,.14,.74)
 }
 const shoppers=row(230.01,-39.77,.165,17,2.53,4.66);
 for(let i of [1,5,6,10,14])parked(shoppers,i,2.53,i%2);
 for(let [x,z,a] of [[304,-19.89,.203],[325,-15.71,.205],[156.2,-38.91,.215],[144.36,-41.98,.215],[116.61,-55.53,.12]]){
  const f=F(x,z,a-R);parked(f.sub(-1.17,-2.36),0,2.34);
 }
 wall([[195,-27.26],[202.5,-26.21],[227,-21.72],[252,-18.44],[277.97,-15.37],[288.03,-12.63],[287.6,-6.35]],.77,.26);
 wall([[294.53,-7.8],[295.6,-11.05],[333,-2.86],[349.56,.78]],.8,.27);
 wall([[356.8,2.39],[378,6.94],[388.66,9.65],[390.36,11.81],[381.18,56.54]],.87,.3);
 for(let x of [211,230,255,299,320,340,361]){
  let z=x<290?-24+(x-211)*.159:-10.27+(x-299)*.214;
  if(x==361)z=3.35;
  let f=F(x,z,.18);f.box(0,.54,0,.42,1.18,.42);f.block(0,0,.42,.42)
 }
 // Edge of the clinic drive.
 for(let [x,z,X,Z] of [[392.13,36.15,388.53,54.83],[397.18,11.61,395.14,22.33]]){
  const f=F(x,z,Math.atan2(Z-z,X-x)),span=Math.hypot(X-x,Z-z);
  const n=Math.ceil(span/2.4);
  for(let j=0;j<=n;j++){
   const u=span*j/n;
   f.post(u,f.base(u),0,.044,1.04);
   if(j)for(let v of [.54,1.03])line(f.pt(u,f.base(u)+v,0),f.pt(u-span/n,f.base(u-span/n)+v,0),.77)
  }
 }
 // The library's 25.7 m axis runs almost north–south. Its low roof and
 // the separate stepped clinic are taken from the two survey surfaces.
 const library=F(418.03,22.87,R+.17,4.76);
 slab(library,25.68,7.5,3.39);
 const libEnd=library.sub(0,-7.5,R);
 glazing(libEnd,3.75,1.56,5.92,1.68,5);
 label(libEnd,3.75,2.86,.12,6.24,.72,'LLYFRGELL  LIBRARY');
 for(let [x,w] of [[2.16,3.26],[11.47,4.26],[16.6,4.46],[22.33,5.2]])glazing(library,x,1.61,w,1.77,Math.ceil(w/1.23));
 let entry=library.sub(6.49,.47);
 entry.box(0,1.37,-.24,4.21,2.95,.54);entry.block(0,-.24,4.2,.54);
 glazing(entry,0,1.34,3.82,2.37,4);
 entry.box(0,2.87,.28,4.85,.23,1.79);
 label(entry,0,2.51,.085,3.69,.46,'LIBRARY');
 const ramp=(u,w,y)=>entry.pt(u,entry.base(u,w)+.16+y+.18*(1-w/6.4),w);
 for(let s of [-1,1]){
  const p=(w,y)=>ramp(s*1.49,w,y);
  for(let i=0;i<4;i++){
   let a=i*1.6,b=a+1.6;
   line(p(a,0),p(b,0));line(p(a,.88),p(b,.88));
   line(p(a,0),p(a,.88),.69);
   if(s>0)panel(p(a,0),p(b,0),ramp(-1.49,b,0),ramp(-1.49,a,0))
  }
  line(p(6.4,0),p(6.4,.88),.7)
 }
 const gardenSide=library.sub(25.68,-7.5,P);
 for(let u of [2.76,7.76,12.76,17.76,22.76])glazing(gardenSide,u,1.52,4.45,1.88,4);
 const clinic=F(389.27,55.46,.197,4.39);
 slab(clinic,19.76,20.49,2.82);
 slab(clinic.sub(3.29,-20.34),11.83,3.52,2.8);
 gable(clinic.sub(5.16,-3.47),9.1,11.85,2.94,1.57,3.86);
 for(let u of [2.5,7.45,12.32,17.22])glazing(clinic,u,1.64,3.1,1.21,3);
 const approach=clinic.sub(15.12,-23.86,P);
 for(let u of [2.13,9.61])glazing(approach,u,1.58,3.22,1.42,3);
 glazing(approach,5.92,1.34,2.54,2.36,2);
 approach.box(5.91,2.63,.74,4.95,.27,1.7);
 label(approach,5.91,2.63,1.61,4.64,.32,'HEALTH CENTRE');
 const side=clinic.sub(0,-20.49,R);
 for(let u of [2.43,7.13,11.82,16.59])glazing(side,u,1.52,3.6,1.36,3);
 trace([[395.2,23.67],[401.22,24.14],[403.05,20.13],[415.24,22.52],[417.28,24.84]]);
 trace([[393.33,29.56],[397.34,30.56],[408.8,32.46],[411.26,33.32],[412.26,38.76]]);
 trace([[403.65,12.24],[401.29,23.83]]);trace([[405.68,12.94],[403.21,23.93]]);
 for(let [x,z] of [[395.78,23.19],[402.65,19.82],[414.55,21.88],[393.3,30.73],[396.5,31.35]])bollard(x,z);
 bench(F(413.13,22.04,.191));
 // The club's tall block stops before the far corner of the lower hall.
 const club=F(402.14,71.15,-.7315,4.15);
 gable(club.sub(0,10.68),26.26,10.68,5.94,2.06);
 gable(club.sub(.21,25.94),35.06,16.52,2.83,2.02);
 slab(club.sub(25.97,12.5),7.53,6.12,2.96);
 const west=club.sub(0,0,R);
 for(let x of [2.41,7.49])glazing(west,x,4.37,3.61,1.63,3);
 glazing(west,2.4,1.49,3.32,1.53,3);glazing(west,7.32,1.28,2.85,2.48,2);
 west.box(7.36,2.66,.79,4.79,.18,1.76);
 for(let u of [5.14,9.57]){west.post(u,0,1.5,.085,2.66);west.block(u,1.5,.16,.16)}
 west.box(5.32,3.36,.14,10.49,.72,.33);
 label(west,5.32,3.36,.32,10.38,.67,'LLANTWIT MAJOR RFC');
 for(let u of [12.86,17.45,22.28])glazing(west.sub(0,-.2),u,1.48,3.32,1.45,3);
 const clubFront=club.sub(26.26,0,P);
 for(let i=0;i<6;i++){
  let x=2.23+4.36*i;
  glazing(clubFront,x,4.48,3.37,1.68,3);
  if(i==1)door(clubFront,x,1.81);else glazing(clubFront,x,1.45,2.96,1.45,2)
 }
 const pitchSide=club.sub(35.27,25.94,-R);
 for(let i of [2.27,6.43,10.5,14.34])glazing(pitchSide,i,1.54,3.22,1.49,3);
 const upper=club.sub(26.26,10.68,-R);
 glazing(upper,5.33,4.43,8.85,1.54,7);
 label(upper,5.33,6.16,.12,8.08,.85,'LLANTWIT MAJOR RFC');
 for(let x of [2.93,8.09,13.32,18.41,23.6,28.73,33.07])glazing(club.sub(0,25.94),x,1.67,3.08,1.33,3);
 const back=row(390.08,56.08,.205,7,2.52,4.4);
 parked(back,4,2.52);
 const outer=row(375.61,120.49,-1.425,21,2.51);
 for(let i of [2,6,9,12,16])parked(outer,i,2.51,i%2);
 const middle=row(393.08,97.18,-.818,7,2.48);
 const inner=row(404.89,84.43,2.324,7,2.48);
 for(let i of [0,2,6])parked(middle,i,2.48);
 for(let i of [0,4])parked(inner,i,2.48,true);
 const diag=row(413.37,94.09,2.344,14,2.49);
 for(let i of [1,5,8,11])parked(diag,i,2.49,true);
 // Flank the path round the pitch end. Keep a gap to the field.
 for(let d of [-1,1])trace([[414.12+d,97.77+d],[431.75+d,81.55+d],[447.44+d,69.39+d],[468.77+d,51.24+d],[490+d,29+d]]);
 trace([[428.8,53.5],[435.85,46.05],[451.77,64.26],[452.94,65.43]]);
 trace([[424.28,25.53],[429.6,39.44],[433.91,45.49]]);
 const pitch=F(484.18,43.9,.306);
 for(let u of [0,22,50,78,100])stripe(pitch,u,0,u,66);
 for(let v of [0,66])stripe(pitch,0,v,100,v);
 for(let u of [0,100]){
  for(let v of [30.2,35.8]){
   let b=pitch.base(u,v);
   pitch.post(u,b,v,.112,11.25,.078);pitch.post(u,b,v,.224,1.75)
  }
  line(pitch.pt(u,pitch.base(u,30.2)+3,30.2),pitch.pt(u,pitch.base(u,35.8)+3,35.8))
 }
 for(let x=0;x<=100;x+=4.16){
  let y=pitch.base(x,-4.26);
  pitch.post(x,y,-4.26,.051,1.18);
  if(x>0)line(pitch.pt(x-4.16,pitch.base(x-4.16,-4.26)+1.15,-4.26),pitch.pt(x,y+1.15,-4.26),.77)
 }
}
