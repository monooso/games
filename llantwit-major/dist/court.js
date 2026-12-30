// Coordinates in metres along the walls of OSM way 639195504.
// Heights are relative to 43 m OD, including for the adjoining lower roofs.
export function buildCourt({F,wall,gable,windows,door,line,path,triangle,panel,row,parked,stripe,tree}){
 const R=Math.PI/2, site=F(-29.62,81.12,-.337,0);
 const south=(x,z)=>site.sub(x,z),east=(x,z)=>site.sub(x,z,-R);
 function sash(f,u,y,w=1,h=1.7,lights=1,fan=false){
  const p=(a,b)=>f.pt(u+a*w,y+b*h,.028);
  path([p(-.5,-.5),p(-.5,.5),p(.5,.5),p(.5,-.5)],.94,true);
  for(let i=1;i<lights;i++)line(p(i/lights-.5,-.5),p(i/lights-.5,.5),.88);
  line(p(-.5,fan?.28:.03),p(.5,fan?.28:.03),.66);
  line(p(-.59,-.535),p(.59,-.535),.78);
  if(fan)line(p(-.5,-.08),p(.5,-.08),.59)
 }
 function dormer(f,u,y,width,rise=.58){
  const front=f.sub(u,-.86,0,y),p=front.pt,b=width/2;
  let A=p(-b,0,0),B=p(b,0,0),C=p(b,1.34,0),D=p(-b,1.34,0),E=p(0,1.34+rise,0);
  panel(A,B,C,D);triangle(C,D,E);path([A,B,C,E,D],1,true);
  for(let s of [-1,1]){
   const a=p(s*b,1.34,0),b0=p(s*b,1.34,-2.55);
   panel(a,b0,p(s*b,-.35,-2.55),p(s*b,-.35,0));
   panel(a,b0,p(0,1.34+rise,-2.55),E);
   line(a,b0,.9);line(p(s*b*1.12,1.39,.09),p(0,1.46+rise,.09))
  }
  windows(front,0,.67,width*.72,1.12,width>1.9?2:1,2)
 }
 // The main gable faces the parking court. The bay spans both floors.
 const front=south(18.26,27.96);
 gable(front.sub(0,-11.58,R),11.58,8.63,8.68,4.7);
 for(let [a,b] of [[-.16,8.67],[.21,8.4]]){
  path([front.pt(a,b,.14),front.pt(4.315,b+4.7,.14),front.pt(8.63-a,b,.14)],.94)
 }
 for(let i=0;i<4;i++){
  const x=3+i*.86,y=i==1||i==2?9.89:9.64;
  sash(front,x,y,.68,y>9.8?2.22:1.72,1,true)
 }
 sash(front,6.69,6.62,1.03,2.13);
 const bay=[[.72,0],[1.55,1.02],[4.26,1.02],[5.02,0]];
 for(let j=1;j<bay.length;j++){
  let [u,w]=bay[j-1],[x,z]=bay[j],width=Math.hypot(x-u,z-w);
  let f=front.sub(u,w,Math.atan2(z-w,x-u));
  const e=y=>[f.pt(0,y,0),f.pt(width,y,0)];
  panel(...e(-.25),...e(8.63).reverse());line(e(.12)[0],e(8.63)[0]);
  for(let y of [.69,1,4.37,5.12,8.38,8.63])line(...e(y),.87);
  sash(f,width/2,2.75,width*.79,2.27,j==2?2:1,true);
  sash(f,width/2,6.67,width*.79,2.11,j==2?2:1);
  for(let i=0;i<(j==2?2:1);i++){
   let d=width/(j==2?2:1),x=(i+.5)*d;
   path([[x,4.5],[x+.43*d,4.75],[x,5],[x-.43*d,4.75]].map(([a,b])=>f.pt(a,b,.03)),.62,true)
  }
 }
 panel(...bay.map(([x,z])=>front.pt(x,8.63,z)));
 // Recessed double doors, pointed archivolt and stepped cheek walls.
 const porch=front.sub(6.68,0);
 for(let side of [-1,1]){
  const p=(u,y,d=.13)=>porch.pt(side*u,y,d);
  for(let d of [0,.22]){
   path([p(.93+d,.77),p(.93+d,3.13),p(.84+d*.92,3.51),p(.57+d*.78,3.9+d),p(0,4.39+d)],.99)
  }
  line(p(0,.76),p(0,3.18),.83);line(p(0,3.18),p(.93,3.18),.92);
  for(let y of [1.11,2.15])path([p(.13,y),p(.75,y),p(.75,y+.77),p(.13,y+.77)],.68,true);
  let a=p(1.14,.14,1.63),b=p(1.14,.54,1.63),c=p(1.14,1.19,0),d=p(1.14,.14,0);
  panel(a,b,c,d);path([a,b,c,d],.94,true);
  line(b,p(.93,.54,1.63));line(p(.93,.54,1.63),p(.93,1.19,0))
 }
 for(let i=0;i<4;i++)porch.box(0,.10+i*.165,.72-i*.16,1.9,.37,1.47-i*.32);
 porch.block(0,.71,2.3,1.55);
 // Long garden elevation. The hipped return has a clipped gable at its east end.
 const garden=east(32.4,26.75);
 gable(garden.sub(7.57,0),17.27,10.87,7.71,3.51);
 const end=south(26.84,26.75);
 end.box(2.78,3.44,-3.8,5.56,8.56,7.6);
 let p=end.pt;
 for(let x of [0,5.56]){
  let t=x?1.43:0;
  let A=p(x,7.72,0),B=p(x,7.72,-7.6),C=p(x-t,11.62,-3.8);
  if(x){
   let D=p(x,10.32,-2.54),E=p(x,10.32,-5.06);
   panel(A,D,E,B);triangle(D,E,C);path([A,D,E,B]);line(D,C);line(E,C);
   panel(A,D,C,p(0,11.62,-3.8));panel(B,E,C,p(0,11.62,-3.8))
  }else triangle(A,B,C)
 }
 for(let z of [0,-7.6]){
  triangle(p(0,7.72,z),p(0,11.62,-3.8),p(5.56,7.72,z));
  // Continue across the valley until the roof meets the front gable.
  panel(p(0,7.72,z),p(-4,7.72,z),p(-4,11.62,-3.8),p(0,11.62,-3.8));
  line(p(0,8.68,z? -6.66:-.94),p(-2.65,11.62,-3.8),.9);
 }
 line(p(-4,11.62,-3.8),p(4.13,11.62,-3.8));
 dormer(end,2.45,8.53,1.85,.89);
 sash(end,1.47,6.04,1.02,1.73);sash(end,1.47,2.62,1.25,2.25,1,true);
 for(let y of [4.25,4.9]){
  for(let [f,w] of [[front,8.63],[east(26.89,27.96),1.21],[end,5.56],[garden,24.85]])line(f.pt(0,y,.026),f.pt(w,y,.026),.85)
 }
 sash(east(26.89,27.96),.64,2.65,.77,2.18,1,true);
 for(let u of [2.16,5.55,9.48,12.55,16.37,21.98]){
  sash(garden,u,6.06,1.07,1.76);
  sash(garden,u,2.61,u==16.37?2.21:1.09,2.35,u==16.37?2:1,u!=5.55&&u!=12.55)
 }
 sash(garden,3.75,9.18,.6,1.14);door(garden,9.42,1.28,false,.75,2.73);
 for(let u of [3.15,11.57,19.35])garden.post(u,.52,.075,.06,7.23);
 for(let [u,z,y] of [[3.84,-2.27,11.23],[11.78,-5.38,10.94],[19.46,-5.38,10.94]]){
  garden.box(u,y,z,.94,3.34,.85);garden.box(u,y+1.65,z,1.1,.23,1.06);
  for(let i of [-.23,.23])garden.post(u+i,y+1.75,z,.15,.45)
 }
 const north=site.sub(32.4,1.91,Math.PI);
 for(let u of [2.27,5.48,8.69])for(let y of [2.64,6.02])sash(north,u,y,1.14,1.84);
 // Parallel lower spans step down towards the Town Hall car park.
 for(let [z,h] of [[9.86,5.91],[16.38,6.15]]){
  const f=south(14.3,z);gable(f,7.26,6.76,h,2.34);
  if(z>10)for(let u of [1.24,4.05])dormer(f,u,6.67,1.51,.46);
  for(let u of [1.63,4.8])for(let y of [1.67,4.49])sash(z<10?site.sub(21.56,3.1,Math.PI):f,u,y,1.13,1.49)
 }
 const westSide=site.sub(18.26,16.38,R);
 for(let u of [2.04,5.75,9.29]){
  for(let y of [2.55,6.29])sash(westSide,u,y,1.05,1.84);
  dormer(westSide,u,9.74,1.71)
 }
 // The lower wing has a projecting entrance and three different dormers.
 const lower=east(9.44,35.51);
 gable(lower,18.39,12.74,5.48,3.23);
 gable(east(10.75,17.12),10.75,12.22,5.51,3);
 gable(east(10.75,6.37),6.37,10.75,5.54,2.9);
 const cross=east(11.28,21.17);
 gable(cross.sub(0,-8.22,R),8.22,4.79,5.53,2.65);
 for(let u of [1.33,3.36])sash(cross,u,4.27,.91,1.29);
 door(cross,1.28,1.02,false,.16,2.17);
 for(let [u,w] of [[2,1.99],[6.11,1.05],[11.67,1.05]]){
  sash(lower,u,4.27,w,1.32,w>1.5?2:1);
  dormer(lower,u,5.92,w>1.5?2.12:1.67)
 }
 sash(lower,2,1.32,2.11,2.23,4);
 const lean=lower.sub(4.22,1.84);
 lean.box(5.09,1.16,-.92,10.18,3.34,1.84);
 const roof=[lean.pt(-.19,2.82,.14),lean.pt(10.37,2.82,.14),lean.pt(10.37,3.5,-1.89),lean.pt(-.19,3.5,-1.89)];
 panel(...roof);path(roof,.95,true);
 for(let u of [0,10.18])triangle(lean.pt(u,2.82,0),lean.pt(u,3.5,-1.84),lean.pt(u,2.82,-1.84));
 sash(lean,1.96,1.59,1.04,1.49);sash(lean,8.4,1.59,1.86,1.49,2);
 door(lean,5.57,1.04,false,.16,2.14);
 for(let u of [.44,10.03])lean.post(u,.12,.09,.045,2.71);
 const endWall=south(-3.3,35.51);
 for(let u of [2.29,8.73])for(let y of [1.53,4.3])sash(endWall,u,y,1.04,1.39);
 sash(endWall,6.4,6.59,1.01,1.23);
 for(let [x,z,n] of [[-3.3,17.12,5],[-1.47,6.37,3],[0,0,2]]){
  let f=site.sub(x,z,R);
  for(let i=0;i<n;i++)for(let y of [1.53,4.27])sash(f,1.58+i*3.54,y,1.15,1.32)
 }
 // Glazed single-storey link and balustrade.
 const link=south(10.75,16.38);
 link.box(3.76,1.26,-1.74,7.52,3.71,3.48);
 for(let i=0;i<7;i++)sash(link,.54+1.07*i,1.69,1.05,1.64);
 for(let i=0;i<=5;i++)line(link.pt(i*1.5,3.11,0),link.pt(i*1.5,4.15,0),.8);
 for(let y of [3.27,4.15])line(link.pt(0,y,0),link.pt(7.51,y,0));
 // The garden paths follow the ground rather than the building datum.
 function paving(f,points,width){
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[u,w]=points[j],l=Math.hypot(u-x,w-z);
   for(let side of [-1,1]){
    let i=(w-z)*side*width/(2*l),k=(x-u)*side*width/(2*l);
    const point=t=>{
     let a=x+i+t*(u-x),b=z+k+t*(w-z);
     return f.pt(a,f.base(a,b)+.147,b)
    };
    const n=Math.ceil(l);
    for(let a=0;a<n;a++)line(point(a/n),point((a+1)/n),.71)
   }
  }
 }
 paving(garden,[[9.42,0],[9.42,4.35],[6.15,6.57],[2.88,6.57]],1.28);
 paving(garden,[[6.15,6.57],[.6,2.18],[.6,0]],1.22);
 paving(garden,[[6.15,6.57],[22.84,6.57],[24.22,5.63],[24.22,0]],1.25);
 paving(lean,[[5.57,0],[5.57,3.2],[.16,3.2],[.16,5.04]],1.02);
 paving(cross,[[1.28,0],[1.28,1.25],[3.99,1.25]],.98);
 // The boundary at the far end stops the walk short of Methodist Lane.
 wall([[-30.34,126.74],[.53,108.63],[9.81,126.31]],1.12,.34);
 wall([[9.81,126.31],[23.08,112.82],[16.1,102.23],[17.8,97.1],[31.65,81.4],[39.11,62.87],[42.94,59.84],[45.15,60.23]],1.73,.32);
 wall([[-32.8,80.4],[-34.5,99],[-35.01,111.42],[-34.44,126.1]],1.04);
 wall([[-26.28,78.31],[-29.2,79.34],[-31.16,100.14],[-31.82,111.23],[-31.14,126.81]],1.69,.4);
 wall([[20.5,61.69],[25.1,59.69],[33.74,60.47]],1.25,.34);
 wall([[33.74,60.47],[36.46,55.44],[41.98,52.59]],1.12,.33);
 wall([[38.53,38.9],[40.12,46.1],[41.98,52.59]],1.16,.34);
 wall([[48.94,37.4],[51.03,45.32],[49.15,48.15]],.85,.28);
 // The mapped gate is open in the virtual walk.
 const gate=F(36.6,61.69,.439);
 for(let s of [-1,1]){
  let f=gate.sub(2.81*s,0);
  f.box(0,.88,0,.56,2.1,.58);f.box(0,1.98,0,.68,.15,.69);f.block(0,0,.56,.58);
  let leaf=f.sub(-s*.24,.1,R);
  for(let y of [.34,1.46])line(leaf.pt(0,y,0),leaf.pt(2.52,y,0));
  for(let j=0;j<=12;j++)line(leaf.pt(.21*j,.22,0),leaf.pt(.21*j,1.63,0),.65);
  leaf.block(1.26,0,2.52,.09)
 }
 tree(23.9,76.3,9.47);
 // The raised edging runs across the front, stepping round the bay.
 paving(front,[[-.12,1.24],[.88,2.16],[4.82,2.16],[5.61,1.61]],.23);
 paving(front,[[7.88,1.61],[8.72,1.61],[9.98,.26],[13.38,.26],[15.36,-1.29],[15.36,-2.47]],.22);
 paving(lower,[[0,1.06],[2.96,1.06],[3.12,2.95],[13.92,2.95]],.2);
 const boundary=row(9.89,125.69,-2.054,7,2.64,4.83);
 const facing=row(16.71,102.34,1.01,4,2.54);
 const lawn=row(7.62,88.15,-.337,3,2.53);
 parked(boundary,1,2.64);parked(boundary,5,2.64,true);
 parked(facing,2,2.54,true);parked(lawn,1,2.53);
 for(let u of [11,13.65,16.3])stripe(site,u,31.88,u,35.46);
 stripe(site,11,31.88,16.3,31.88)
}
