import {buildEast} from './east.js';
import {buildCourt} from './court.js';
import {plotter,lettering} from './vector.js';
import * as T from './three.js';
export async function createTown(scene){
 const get=async n=>new Int16Array(await (await fetch(n+'.bin')).arrayBuffer());
 const [data,heights,ground]=await Promise.all([fetch('town.json').then(r=>r.json()),get('heights'),get('ground')]);
 const {cos,sin,PI:P,hypot,min,max,atan2,abs,floor}=Math,R=P/2,clamp=(v,a,b)=>max(a,min(b,v));
 // Local seed preserves the positions of the churchyard markers.
 let seed=4193002776;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const stride=data.gridWidth;
 function h(x,z){x=clamp(x+235,0,stride-1.01);z=clamp(z+215,0,429.99);const i=floor(z)*stride+floor(x),a=x%1,b=z%1;return ((heights[i]*(1-a)+heights[i+1]*a)*(1-b)+(heights[i+stride]*(1-a)+heights[i+stride+1]*a)*b)*.001}
 const colliders=[];
 const {line,path,panel,triangle,circle,finish}=plotter(scene);
 // Keep the full terrain as a depth mask, without any mesh lines.
 let origin=0;
 for(const [name,n] of Object.entries(data.counts)){
  const lift={grass:-.033,walk:.113,road:0,brick:.114,kerb:.127,path:.079,cobble:.153}[name];
  function point(i){let x=ground[i]/50,z=ground[i+1]/100;return [x,h(x,z)+lift,z]}
  if(lift!==undefined)for(let j=origin;j<origin+n*2;j+=6)triangle(point(j),point(j+2),point(j+4));
  origin+=n*2
 }
 const F=(x,z,a=0,y=h(x,z))=>{
  const c=cos(a),s=sin(a);
  const pt=(u,v,w)=>[x+c*u-s*w,y+v,z+s*u+c*w];
  function sub(u,w,r=0,v=0){let [i,j,k]=pt(u,v,w);return F(i,k,a+r,j)}
  function base(u,w=0){const [i,,k]=pt(u,0,w);return h(i,k)-y}
  function block(u,w,width,depth){let [i,,k]=pt(u,0,w);colliders.push([i,k,c,s,width/2+.235,depth/2+.235])}
  function box(u,v,w,dx,dy,dz){
   const size=[dx,dy,dz].sort((a,b)=>a-b);
   if(size[2]<.19)return;
   if(size[1]<.17){
    const end=t=>pt(u+(dx==size[2]?t*dx:0),v+(dy==size[2]?t*dy:0),w+(dz==size[2]?t*dz:0));
    line(end(-.5),end(.5),.58);return
   }
   let a=u-dx/2,b=u+dx/2,i=v-dy/2,j=v+dy/2,r=w-dz/2,t=w+dz/2;
   let A=pt(a,i,t),B=pt(b,i,t),C=pt(b,j,t),D=pt(a,j,t),E=pt(a,i,r),G=pt(b,i,r),H=pt(b,j,r),I=pt(a,j,r);
   const front=[A,B,C,D],back=[E,G,H,I],tone=size[2]>3?1:.76;
   if(dz<.135){
    panel(...front);path(front,.72,true);return
   }
   panel(...front);panel(...back);panel(B,G,H,C);panel(E,A,D,I);panel(D,C,H,I);panel(E,G,B,A);
   if(dy<.15){path([D,C,H,I],.74,true);return}
   path(front,tone,true);path(back,tone,true);
   for(let j=0;j<4;j++)line(front[j],back[j],tone);
   if(size[1]>3&&i<0&&j>3){
    for(const [x0,z0,x1,z1] of [[a,t,b,t],[b,t,b,r],[b,r,a,r],[a,r,a,t]]){
     const p=k=>{let x=x0+(x1-x0)*k,z=z0+(z1-z0)*k;return pt(x,base(x,z)+.14,z)};
     let steps=Math.ceil(max(dx,dz)/1.6);
     for(let q=0;q<steps;q++)line(p(q/steps),p((q+1)/steps),.79)
    }
   }
  }
  function post(u,v,w,r,height,rt=r){
   if(max(r,rt)<.085){
    if(height>.23)line(pt(u,v,w),pt(u,v+height,w),.7);
    return
   }
   let ring=(y,b)=>Array.from({length:8},(_,j)=>pt(u+b*cos(j*P/4),y,w+b*sin(j*P/4)));
   let low=ring(v,r),high=ring(v+height,rt);
   for(let i=0;i<8;i++){
    let j=(i+1)%8;
    panel(low[i],low[j],high[j],high[i]);triangle(high[i],high[j],pt(u,v+height,w));
    if(height>.15)line(low[i],high[i],i%2?.48:.78)
   }
   path(high,.8,true);if(height>.3)path(ring(max(v,base(u,w)+.15),r),.72,true)
  }
  return {pt,sub,base,block,box,post,x,z,a,y}
 }
 function wall(p,height,width=.41){
  for(let j=1;j<p.length;j++){
   let [x,z]=p[j-1],[X,Z]=p[j],n=Math.ceil(hypot(X-x,Z-z)/1.6);
   for(let i=0;i<n;i++){
    let l=hypot(X-x,Z-z)/n,f=F(x+(X-x)*i/n,z+(Z-z)*i/n,atan2(Z-z,X-x)),d=f.base(l);
    for(let side of [-1,1]){
     const g=(u,v)=>f.pt(u,v,width*side/2);
     panel(g(0,-.18),g(l,d-.18),g(l,height+d),g(0,height));
     line(g(0,height),g(l,height+d),.95);line(g(0,.14),g(l,d+.14),.67);
     if(i===0)line(g(0,.08),g(0,height),.86);
     if(i==n-1&&j==p.length-1)line(g(l,d+.08),g(l,d+height),.86)
    }
    for(let u of [0,l])if((!i&&!u)||(i==n-1&&u==l)){
     let t=u?d:0;
     panel(f.pt(u,t-.18,-width/2),f.pt(u,t-.18,width/2),f.pt(u,t+height,width/2),f.pt(u,t+height,-width/2));
     line(f.pt(u,t+height,-width/2),f.pt(u,t+height,width/2),.9)
    }
    panel(f.pt(0,height,width/2),f.pt(l,height+d,width/2),f.pt(l,height+d,-width/2),f.pt(0,height,-width/2));
    f.block(l/2,0,l,width)
   }
  }
 }
 for(let p of data.kerb){
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[X,Z]=p[i];
   if(x==X&&(x==-121||x==486)||z==Z&&(z==-81||z==139))continue;
   let n=Math.ceil(hypot(X-x,Z-z));
   for(let j=0;j<n;j++){
    function edge(t,b){let u=x+(X-x)*t/n,v=z+(Z-z)*t/n;return [u,h(u,v)+b,v]}
    line(edge(j,.145),edge(j+1,.145),1);
    line(edge(j,.021),edge(j+1,.021),.50)
   }
  }
 }
 function label(f,u,v,w,width,height,words){
  if(height>.19)lettering(path,f,u,v,w+.015,width,height,words)
 }
 function gable(f,W,D,H,rise,hip=0){
  f.box(W/2,(H-1.5)/2,-D/2,W,H+1.5,D);
  f.block(W/2,-D/2,W,D);
  let peak=x=>f.pt(x,H+rise,-D/2),left=peak(hip),right=peak(W-hip);
  line(left,right);
  for(let x of [0,W]){
   let a=f.pt(x,H,0),b=f.pt(x,H,-D),c=x?right:left;
   triangle(a,b,c);path([a,c,b])
  }
  for(let z of [0,-D])panel(f.pt(0,H,z),f.pt(W,H,z),right,left)
 }
 function chimney(f,u,w,y,width=.91,pots=2){
  f.box(u,y-.32,w,width,3.5,.74);f.box(u,y+1.45,w,width+.18,.19,.9);
  for(let i=0;i<pots;i++)f.box(u+(i-(pots-1)/2)*.35,y+1.8,w,.24,.54,.24)
 }
 function arch(f,x,y,w,z,height){
  path(Array.from({length:13},(_,j)=>f.pt(x+w/2*cos(P*j/12),y+height*sin(P*j/12),z)),.88)
 }
 function windows(f,u,v,w=1.18,b=1.38,n=3,m=3,stone=false){
  let p=(x,y)=>f.pt(u+x*w,v+y*b,.119);
  path([p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],.87,true);
  if(n>1)line(p(0,-.5),p(0,.5),.55);
  if(m>1)line(p(-.5,.06),p(.5,.06),.55);
  if(stone)for(let t of [-.25,.25])arch(f,u+w*t,v+b*.32,w*.46,.12,b*.18)
 }
 function door(f,x,w=1.15,arched=false,y=f.base(x)+.12,height=2.14){
  let p=(u,v)=>f.pt(x+u*w,y+v,.14),t=height-(arched?.3:0);
  path([p(-.5,t),p(-.5,0),p(.5,0),p(.5,t)],.96);
  if(arched)arch(f,x,y+t,w,.14,.33);else line(p(-.5,t),p(.5,t),.95);
  line(p(.18,.98),p(.36,.98),.72);line(p(-.18,.74),p(.18,.74),.58)
 }
 function lamp(f,x,y,z=.41){
  line(f.pt(x,y+.29,0),f.pt(x,y+.29,z),.7);f.post(x,y-.17,z,.1,.38,.18);f.post(x,y+.21,z,.20,.14,.028)
 }
 function bench(f,w=1.85){
  f.block(0,0,w,.53);f.box(0,.55,0,w,.075,.54);f.box(0,.84,-.24,w,.35,.075);
  for(let x of [-w*.41,w*.41])for(let z of [-.22,.22])line(f.pt(x,0,z),f.pt(x,z>0?.55:1,z),.78)
 }
 function picnic(f){
  f.block(0,0,1.84,1.47);f.box(0,.91,0,1.87,.079,.76);
  for(let s of [-1,1]){
   f.box(0,.596,s*.62,1.87,.083,.27);
   for(let x of [-.62,.62])line(f.pt(x,.91,s*.28),f.pt(x,0,-s*.54),.78)
  }
 }

 // The Old White Hart, in three sections along the rising street.
 const hart=F(-55.53,-12.67,-1.225,0);
 gable(hart,16.3,7.1,4.78,2.43);
 gable(hart.sub(16.3,0,0,.87),9.55,7.82,4.39,2.51);
 for(let [x,y] of [[.55,7.1],[8.7,7.06],[16.41,7.72],[25.32,7.67]])chimney(hart,x,-3.72,y,.85,1);
 for(let x of [1.72,8.14,14.55])windows(hart,x,3.75,1.26,1.22,4,3);
 for(let x of [1.72,8.14,14.55])windows(hart,x,1.32,1.4,1.36,4,3);
 for(let x of [18.12,21.45,24.24]){
  windows(hart,x,4.14,1.28,1.31,4,3);if(x!=21.45)windows(hart,x,2.05,1.31,1.38,4,3)
 }
 door(hart,21.45,1.14);door(hart,11.15,1.35);
 let porch=hart.sub(3.12,1.19);gable(porch.sub(0,-3.7,R),3.7,3.49,4.42,1.65);
 door(porch,1.75,1.07,true);windows(porch,1.75,3.76,1.64,1.13,5,3);
 hart.box(11.46,2.91,.093,5.6,1.4,.09);
 label(hart,11.46,2.91,.153,5.48,1.32,'OLD|WHITE HART');
 for(let x of [7.8,14.3,18.8])picnic(hart.sub(x,1.58,0,hart.base(x,1.58)));
 for(let x of [2.84,12.48,22.43])lamp(hart,x,x>17?3.3:2.6);
 for(let x of [4.65,11.45,19.56])hart.post(x,-1,.137,.064,5.8);
 windows(hart.sub(0,-7.1,R),3.65,3.5,1.23,1.26,3,3);

 // Gabled municipal building and its raised entrance
 const hall=F(-1.38,-1.31,2.812,.66),face=hall.sub(0,-8.84,R);
 gable(hall,20.88,8.84,6.36,3.51);
 const rear=hall.sub(20.88,-8.84,P);
 for(let u of [2.7,7.31,12.26,16.99]){
  windows(hall,u,4.79,1.37,1.71,2,1,true);
  if(u>11)windows(hall,u,1.48,1.38,1.61,2,1,true);
  if(u>6)windows(rear,20.88-u,4.79,1.38,1.71,2,1,true);
  if(u>14)windows(rear,20.88-u,1.48,1.31,1.46,2,1,true)
 }
 for(let u of [5.4,15.04])hall.post(u,-1,.125,.061,7.26);
 door(hall,9.15,1.26,true);windows(rear,7.83,1.48,1.31,1.46,2,1,true);door(rear,11.4,1.17,true);door(rear,9.68,1.02);
 rear.box(16.72,3.03,.21,1.71,6.65,.53);
 rear.box(16.72,6.55,.12,1.82,.22,.78);
 rear.post(6.38,-.28,.122,.063,6.59);rear.post(14.72,-.25,.127,.064,6.54);
 hall.box(14.56,1.55,.165,2.48,1.52,.19);
 for(let i=0;i<4;i++)hall.box(13.77+i*.53,1.57,.267,.44,1.1,.021);
 hall.box(4.43,1.42,.72,4.12,3.48,1.53);hall.block(4.43,.83,4.12,1.54);
 for(let j=0;j<16;j++){
  let u=6.52-j*.336;hall.box(u,1.61-j*.096,.74,.34,3.18-j*.192,1.7);
  hall.post(u,3.18-j*.19,1.56,.026,.91);
  if(j<15)line(hall.pt(u,4.09-j*.19,1.56),hall.pt(u-.336,4.09-(j+1)*.19,1.56),.9);
 }
 hall.block(3.4,.89,6.34,1.72);
 gable(face.sub(1.49,-1.41,R),2.96,5.86,6.05,1.94);
 const front=face.sub(0,1.55);front.box(4.42,5.11,.077,3.35,1.59,.14);
 front.box(4.42,4.26,.149,3.7,.145,.37);
 front.box(4.42,5.99,.211,3.62,.187,.56);
 for(let x of [2.74,6.1])front.box(x,5.09,.14,.1,1.69,.12);
 for(let x of [3.58,4.42,5.26])line(front.pt(x,4.34,.175),front.pt(x,5.91,.175),.78);
 door(front,6.07,1.13,true);bench(front.sub(3.72,.51,0,.12));
 front.post(1.5,.1,.15,.061,5.98);front.post(7.34,.1,.15,.061,5.98);
 circle(front,4.42,6.93,.22,.83,1,36);
 for(let i=0;i<12;i++){
  const tick=r=>front.pt(4.42+r*cos(P*i/6),6.93+r*sin(P*i/6),.22);
  line(tick(i%3?.65:.56),tick(.76),.88)
 }
 path([front.pt(4.03,7.2,.22),front.pt(4.42,6.93,.22),front.pt(4.92,7.25,.22)]);
 function plaque(f,u,y,z){circle(f,u,y,z,.24,.54,12)}
 plaque(front,5.01,3.04,.102);
 for(let u of [.46,8.38]){
  const g=face.sub(u,.29,-.48);
  let flag=[g.pt(0,8.05,0),g.pt(1.4,7.72,0),g.pt(1.4,8.73,0),g.pt(0,9.06,0)];
  panel(...flag);path(flag,.95,true)
 }
 for(let u of [.46,8.38]){lamp(face,u,5.99);face.post(u,.12,.29,.041,9.12,.026)}
 face.box(4.42,10.21,-.13,.78,1.06,.69);
 face.box(4.42,10.3,.231,.41,.56,.032);
 face.box(4.42,10.77,-.13,1.04,.18,.91);face.post(4.42,10.84,-.13,.024,1.18);
 face.box(4.42,11.63,-.13,.74,.056,.053);

 const swan=F(-10.42,-8.97,-.038,.72);
 gable(swan,12.9,7.6,5.51,2.72);
 gable(swan.sub(-5.58,-1.46),5.61,5.95,3.83,1.99);
 gable(swan.sub(3.9,-6.4,-R),12.55,6.8,5.32,2.44);
 for(let x of [.57,8.74,12.29])chimney(swan,x,-3.75,8.04,.98,1);
 windows(swan,2.12,1.49,1.81,1.52,3,1,true);
 windows(swan,2.29,4.77,1.13,.95,2,1,true);
 door(swan,6.45,1.19,true);
 for(let u of [5.12,7.78])lamp(swan,u,2.48);
 label(swan,6.3,3.31,.208,6.3,.75,'OLD SWAN INN');
 const bay=swan.sub(9.19,1.06);
 gable(bay.sub(0,-4,R),4,3.62,5.34,2.02);
 for(let y of [1.65,4.54])windows(bay,1.79,y,1.94,1.72,3,1,true);
 for(let i=0;i<3;i++)swan.box(8.57,.11+i*.158,.49-i*.16,1.2,.19,.98-i*.3);
 plaque(swan,.83,2.65,.235);
 let end=swan.sub(0,-7.6,R);
 windows(end,4.2,1.69,1.97,1.28,3,2);
 label(end,3.79,4.46,.104,5.58,.62,'OLD SWAN INN');
 const low=swan.sub(-5.59,-7.42,R);
 windows(low,2.9,1.44,1.78,1.16,3,2);label(low,2.95,3.36,.12,5.35,.65,'OLD SWAN INN');
 wall([[-16,-10.48],[-19.27,-11.59],[-21.29,-13.15],[-22.78,-15.56]],.65);
 for(let p of [[-18.77,-15.01],[-20.67,-17.49],[-14.7,-19.31]])picnic(F(...p,.47));

 const tudor=F(-24.1,-5.64,3.12,-.06);
 gable(tudor,12.32,7.08,4.98,2.34);
 for(let u of [2.46,6.46,10.3]){
  windows(tudor,u,3.92,1.25,1.18,4,3);
  if(u!=6.46)windows(tudor,u,1.44,2.15,1.63,6,5)
 }
 door(tudor,7.11);
 label(tudor,6.18,2.81,.182,6.68,.72,'TUDOR TAVERN');
 chimney(tudor,11.96,-3.41,7.02);chimney(tudor,1.57,-3.43,7.05);
 const wing=F(-17.97,-3.47,-3.056,.29);
 gable(wing,6.1,5.61,6.55,2.57,2.79);
 wing.post(3.06,9.13,-2.74,.143,.61,.043);
 for(let f of [wing,wing.sub(0,-5.61,R)]){
  for(let y of [.67,2.68,3.48,5.53,6.35])f.box(3,y,.039,6.03,.113,.146);
  for(let x of [1.48,4.29])for(let y of [1.7,4.66]){
   f.box(x,y,.106,2.29,2.17,.172);
   let q=f.sub(x,.183);
   windows(q,0,y,1.83,1.81,3,2);
   arch(q,0,y+.89,1.96,.146,.35)
  }
 }
 wing.box(2.86,3.81,.69,.08,.074,1.42);
 let sign=wing.sub(2.86,1.01,R);
 sign.box(0,3.07,0,.91,1.25,.105);
 for(let f of [sign,sign.sub(0,0,P)])label(f,0,3.07,.06,.86,1.2,'✿|Tudor|Tavern');

 // The Celtic cross and its stepped plinth
 const memorial=F(-38.87,-20.72,-.31,.72);
 memorial.block(0,0,5.66,5.66);
 for(let i=0;i<4;i++){
  let w=5.68-i*.51,y=.29+i*.249;
  memorial.box(0,y-.39,0,w,.77,w);
  memorial.box(0,y+.017,0,w+.023,.102,w+.023)
 }
 memorial.box(0,1.28,0,1.91,.43,1.91);
 memorial.box(0,1.98,0,1.6,1.26,1.6);
 memorial.box(0,2.64,0,1.75,.167,1.75);
 memorial.post(0,2.68,0,.51,2.38,.35);
 for(let i=0;i<4;i++){
  let f=memorial.sub(0,0,i*R);
  for(let j=-4;j<=4;j++)f.post(j*.49,1.08,1.99,.03,.68);
  for(let y of [1.15,1.73])line(f.pt(-1.99,y,1.99),f.pt(1.99,y,1.99),.78);
  f.box(0,2.05,.825,1.28,.982,.079);
 }
 for(let j=0;j<28;j++){
  let v=(s,r,d)=>memorial.pt(r*cos(s*P/14),5.29+r*sin(s*P/14),d);
  for(let z of [-.166,.166]){
   panel(v(j,.52,z),v(j+1,.52,z),v(j+1,.71,z),v(j,.71,z));
   for(let r of [.52,.71])line(v(j,r,z),v(j+1,r,z))
  }
  panel(v(j,.71,-.166),v(j+1,.71,-.166),v(j+1,.71,.166),v(j,.71,.166))
 }
 memorial.box(0,5.33,0,.399,1.69,.38);memorial.box(0,5.29,0,1.62,.36,.38);
 memorial.box(0,5.29,0,.316,.32,.53);
 memorial.box(0,1.42,1.28,1.1,.59,.52);
 for(let p of [[-42.68,-16.1,.42],[-34.33,-16.72,-.46]])bench(F(...p));
 const tel=F(-43.23,-33.47,-.31);
 tel.block(0,0,.95,.95);tel.box(0,1.22,0,.888,2.45,.888);
 tel.box(0,.184,0,.975,.266,.975);
 for(let i=0;i<4;i++){
  let f=tel.sub(0,0,i*R);f.box(0,1.34,.457,.724,1.81,.042);
  for(let x of [-.37,-.204,.204,.37])f.box(x,1.34,.494,.036,1.87,.05);
  for(let j=0;j<=8;j++)f.box(0,.438+j*.224,.492,.809,.034,.059);
 }
 tel.box(0,2.55,0,.959,.38,.959);tel.box(0,2.745,0,1.026,.072,1.026);
 tel.box(0,2.83,0,.84,.13,.84);

 // Church Street and St Illtud's
 function shop(f,W,name,base=0){
   let g=f.sub(0,0,0,base);
   g.box(W/2,1.55,.105,W-.18,2.98,.227);
   windows(g.sub(0,.17),W*.34,1.43,W*.51,1.72,4,2);
   door(g.sub(0,.115),W*.781,.98,false,.13);
   label(g,W*.5,2.77,.261,W-.45,.508,name)
 }
 const shop1=F(-36.41,-5.37,3.121,-.39);
 gable(shop1,8.22,6.53,5.1,2.29);
 for(let u of [2.18,6.09]){windows(shop1,u,4.02,1.52,1.26,4,2);windows(shop1,u,1.43,1.64,1.52,4,3)}
 door(shop1,4.15);
 label(shop1,4.1,2.716,.23,3.75,.56,'S T W F F');
 let cafe=F(-44.62,-5.2,3.115,-.69);
 gable(cafe,10.94,10.21,5.58,2.16);
 shop(cafe,5.76,'CAFÉ VELO');
 for(let u of [1.48,4.57,7.43,9.79])windows(cafe,u,4.13,1.37,1.6,3,4);
 door(cafe,6.84);windows(cafe,9.18,1.46,1.87,1.57,4,4);
 chimney(cafe,.41,-5,7.34);
 let cw=F(-55.56,-4.91,2.99,-1.09);
 gable(cw,6.61,10.11,5.91,2.44);
 door(cw,1.62);windows(cw,4.42,1.47,1.92,1.72);for(let x of [1.6,4.49])windows(cw,x,4.32,1.44,1.59);
 const church=F(-161.38,18.85,-.275,-6.63);
 for(let [x,z,w,d,y,top] of [[0,0,34.5,8.3,4.76,3.85],[32.4,.19,19.6,12.72,7.24,4.88],[51.8,-2.33,10.65,11.29,5.84,3.97],[32.31,4.51,21.89,6.38,4.92,2.91],[18.2,4.28,5.79,6.21,3.24,2.49]]){
  let f=church.sub(x,z);gable(f,w,d,y,top);
  for(let u=2.1;u<w;u+=4.63){
    windows(f,u,y*.53,1.14,2.16,2,2,true);arch(f,u,y*.53+1.07,1.16,.173,.64);
    f.box(u-1.88,1.52,.268,.67,4.16,.71)
  }
  if(x>51){
   let front=f.sub(w,0,-R);
   windows(front,5.65,3.61,2.83,3.26,4,3,true);
   arch(front,5.65,5.13,2.81,.16,1.54);
   for(let u of [1.02,10.12])front.box(u,2.76,.33,.96,6.54,.97)
  }
 }
 const tower=church.sub(32.71,-.92);
 tower.box(0,8.12,0,7.24,18.24,7.28);tower.block(0,0,7.24,7.28);
 for(let i=0;i<4;i++){
  let f=tower.sub(0,0,i*R);
  f.box(0,16.84,3.64,7.52,.24,.31);
  for(let j=-3;j<=3;j++)f.box(1.1*j,17.66,3.39,.63,.94,.59);
  for(let x of [-.514,.514]){f.box(x,14.47,3.65,.62,1.72,.097);arch(f,x,15.28,.68,3.76,.47)}
  f.box(2.35,10.58,3.65,.21,1.08,.048)
 }
 wall(data.yard.slice(0,5),1.12);wall([[-100.5,-2.89],...data.yard.slice(5)],1.09);
 for(let j=0;j<65;j++){
   let x=-157+rand()*54,z=16+rand()*16;if(z<21&&x<-116||x<-152&&z>23)continue;
   let f=F(x,z,-.27+rand()*.1);f.box(0,.39,0,.54+rand()*.32,.8+rand()*.47,.149);f.block(0,0,.65,.18)
 }
 for(let p of [[[-91,1],[-86,9],[-81,18],[-76,17],[-67,15],[-52,11],[-42,8],[-30,3],[-19,-1]],[[-89,25],[-68,21],[-48,16],[-35,12]],[[-23,-16],[-26,-21],[-33,-32],[-37,-41],[-42,-49]],[[-43,-38],[-48,-43]],[[-22.7,-15.4],[-21,-22],[-10,-26]],[[3,-9],[10,-11],[16,-14],[19,-15]]])wall(p,1.27);

 const specials=new Set([639195504,639195507,638603813,639195510,639342965,639207138,639326551,639326553,639326554]);
 buildEast({F,h,line,path,panel,wall,gable,windows,door,chimney,label,lamp,bench,row,parked,stripe,mark,data,specials});
 function generic([id,name,path,top]){
   if(id<0||specials.has(id))return;
   let p=path.slice(0,-1),N=p.length;if(N<3)return;
   let x=p.reduce((s,t)=>s+t[0],0)/N,z=p.reduce((s,t)=>s+t[1],0)/N,y=h(x,z);
   let near=x>=65&&x<462&&z>-69&&z<33||id==639195505||x<65&&x>-116&&z>-63&&z<36;
   let maxlen=0,a=0,area=0;
   for(let i=0;i<N;i++){
    let [u,v]=p[i],[X,Z]=p[(i+1)%N],l=hypot(X-u,Z-v);
    if(l>maxlen){a=atan2(Z-v,X-u);maxlen=l}area+=u*Z-v*X
   }
   if(area>0)p.reverse();
   const keys=id>=639206549&&id<=639206553;
   if(keys)a=1.389;
   if(id==639206544)a=1.332;
   let d=([u,v])=>(v-z)*cos(a)-(u-x)*sin(a),us=([u,v])=>(u-x)*cos(a)+(v-z)*sin(a);
   let l=min(...p.map(d)),r=max(...p.map(d)),mid=(r+l)/2,high=clamp(top-y,3.1,10.5),rise=min(2.53,high*.32,(r-l)*.315),eave=high-rise+y;
   if(keys){eave=9.31;rise=2.18}
   const roofHeight=v=>eave+rise*(1-abs(d(v)-mid)/((r-l)*.5));
   const corners=[];
   for(let j=0;j<N;j++){
     let q=p[j],t=p[(j+1)%N],v=d(q)-mid,w=d(t)-mid;
     corners.push(q);if(v*w<0)corners.push([q[0]+(t[0]-q[0])*v/(v-w),q[1]+(t[1]-q[1])*v/(v-w)])
   }
   for(let j=0;j<corners.length;j++){
     let q=corners[j],t=corners[(j+1)%corners.length],s=hypot(q[0]-t[0],q[1]-t[1]);
     const A=[q[0],roofHeight(q),q[1]],B=[t[0],roofHeight(t),t[1]];
     const foot=p=>[p[0],h(...p)+.13,p[1]];
     panel([q[0],y-4,q[1]],[t[0],y-4,t[1]],B,A);
     line(A,B);line(foot(q),foot(t),.73);
     if(p.includes(q))line(A,foot(q),.92)
   }
   for(let side of [1,-1]){
    let pts=corners.filter(t=>(d(t)-mid)*side>-.00001);
    if(pts.length<3)continue;
    let faces=T.ShapeUtils.triangulateShape(pts.map(([u,v])=>new T.Vector2(u,v)),[]);
    let vertex=t=>[t[0],roofHeight(t),t[1]];
    for(let vs of faces)triangle(...vs.map(j=>vertex(pts[j])));
    if(side==1){
     let ridge=corners.filter(t=>abs(d(t)-mid)<.00001).sort((a,b)=>us(a)-us(b));
     for(let i=1;i<ridge.length;i+=2)line(vertex(ridge[i-1]),vertex(ridge[i]))
    }
   }
   for(let j=0;j<N;j++){
     let [u,v]=p[j],[X,Z]=p[(j+1)%N],W=hypot(X-u,Z-v);if(W<3.35)continue;
     const f=F(u,v,atan2(Z-v,X-u));
     let e=eave-f.y;
     if(abs(d([u,v])-d([X,Z]))<.2)f.box(W/2,e-.025,.054,W,.138,.154);
     if(!near&&hypot(x+31,z)>120)continue;
     // The former Cross Keys terrace wraps round the acute corner.
     if(keys&&X<43&&u<43&&Z>v){
      f.box(W/2,e-.21,.053,W,.22,.17);
      f.box(W/2,2.86,.053,W,.146,.185);
      f.box(W/2,1.43,.027,W,2.8,.066);
      f.post(.08,-.28,.136,.057,e+.19);
      for(let x of [W*.25,W*.75]){
       for(let y of [e-1.2,e-3.53]){
        windows(f,x,y,1.04,1.46,2,2);
        f.box(x,y+.82,.127,1.33,.17,.24)
       }
       if(x>W*.5)door(f,x,.94);
       else windows(f,x,1.51,1.17,1.49,2,2)
      }
      continue
     }
     if(id==639206544&&u>35&&Z<v){
      f.box(W/2,.41,.026,W,.64,.08);
      f.post(.13,0,.14,.061,e);
      for(let i=0;i<3;i++){
       let q=W*(i+.5)/3;
       windows(f,q,e-1.14,1.19,1.41,2,3);
       if(i==1&&W>8)door(f,q,1.09);
       else windows(f,q,1.54,1.48,1.49,3,2)
      }
      if(W>8)label(f,W-1.8,2.77,.08,2.35,.41,'COLHUGH STREET');
      continue
     }
     if(id==639206543&&u>39&&Z<v){
      shop(f,W,'HOWELL INSURANCE');
      continue
     }
     if(name&&x>104&&x<205&&W>4&&W<14&&((z<-45&&X>u+3.2)||(z>-45&&X<u-3.2))){
       shop(f,W,name.toUpperCase());
       if(e>4.9)for(let n=0;n<Math.round(W/3);n++)windows(f,(n+.5)*W/Math.round(W/3),e-1.2,1.28,1.47);
       continue
     }
     let n=max(1,floor(W/2.83)),doors=j%2==0&&n>1;
     for(let i=0;i<n;i++){
       let b=(i+.5)*W/n;
       if(near){
        if(doors&&i==floor(n/2)&&W>4.3)door(f,b);
        else windows(f,b,f.base(b)+1.49,1.37,1.36,3,3);
        if(e-f.base(b)>4.1)windows(f,b,e-.99,1.15,1.27,3,3)
       }else for(let m of [1.4,e-1.18])f.box(b,m,.044,1.17,1.28,.082)
     }
     if(near)f.post(.16,-.52,.114,.061,max(e+.5,1.2))
   }
   if(maxlen>6&&near&&!keys){
    let toppt=corners.filter(v=>abs(d(v)-mid)<.02)[0];if(toppt)chimney(F(...toppt,a),0,0,high-.38,.91,2)
   }
 }
 for(let item of data.houses)generic(item);
 for(let [x,z] of [[42,-19.1],[43.82,-10.44],[45.66,-1.72]])chimney(F(x,z,1.39),0,0,8.82,.83,2);

 // Closed angular crowns keep distant trees legible without a web of twigs.
 function tree(x,z,height){
  let f=F(x,z),r=height*.296;
  f.block(0,0,.36,.36);
  f.post(0,0,0,.145,height*.54,.11);
  const ring=(v,s,twist)=>Array.from({length:7},(_,j)=>{
   let a=j*2*P/7+twist+x+z;
   return f.pt(s*r*cos(a),height*(v+.042*sin(a*3)),s*r*sin(a))
  });
  let low=ring(.44,.76,.09),mid=ring(.68,1,0),top=ring(.90,.66,-.15);
  for(let j=0;j<7;j++){
   let k=(j+1)%7,c=f.pt(.08*r,height,.17*r),b=f.pt(0,height*.39,0);
   triangle(b,low[j],low[k]);triangle(c,top[j],top[k]);
   panel(low[j],low[k],mid[k],mid[j]);panel(mid[j],mid[k],top[k],top[j]);
   path([low[j],mid[j],top[j],c],.51)
  }
  path(low,.61,true);path(mid,.44,true);path(top,.51,true)
 }
 for(let p of data.trees)tree(...p);
 for(let p of [[-25,-28,8],[-35,-44,7],[-48,-39,5.4],[6,-22,8],[-88,12,7],[-113,19,8],[-61,15,6],[-29,19,7],[12,6,5.7],[17,4,5.4],[-19.6,48.5,10.5],[11.8,32,8.4],[15.65,42,10],[16,61.51,9.73],[-31,62,7.65],[-10,-34,9]])tree(...p);

 for(let [x,z] of [[-53,-12.4],[-18,-11.9],[6.5,-3.22],[18,-7.06],[-74,-3.4],[-40.2,-32.1],[-46.6,-15.2]]){
  const f=F(x,z);f.block(0,0,.17,.17);f.post(0,.03,0,.094,.91,.068);f.post(0,.76,0,.082,.073);f.post(0,.88,0,.079,.087,.033)
 }
 for(let [x,z] of [[-36.36,-16.11],[-31.58,-14.84],[4.8,-1.7],[-86,-2.13]]){
  const f=F(x,z);f.block(0,0,.61,.61);f.post(0,0,0,.31,1.02);f.post(0,1.02,0,.346,.11,.29);
  for(let y of [.18,.76])f.post(0,y,0,.319,.03)
 }
 for(let [x,z] of [[-44,-29],[-53.2,-12],[-32.1,-6.78],[-18.29,-3.97],[-1.94,-1.63],[2.99,-9.09],[-79.7,-8.73]]){
  const f=F(x,z);f.block(0,0,.22,.22);f.post(0,0,0,.107,.83);f.post(0,.8,0,.067,3.74,.043);
  f.post(0,4.48,0,.109,.53,.225);f.post(0,5,0,.286,.23,.037);
  for(let s of [-1,1])f.box(s*.16,4.76,0,.034,.49,.044)
 }
 function mark(f,u,w,l){
  stripe(f,u-l*.5,w,u+l*.5,w)
 }
 for(let [x,z,a] of [[-26,-14.47,-.523],[7.98,-2.41,.13],[-9.72,-2.26,.55]]){
  let f=F(x,z,a);for(let i=0;i<4;i++)for(let j=0;j<2;j++)mark(f,-1.23+i*.71,j*.265,.47)
 }
  // Place road paint on the local slope, including parking bays and junction hatching.
 function stripe(f,x,z,u,v){
  const n=Math.ceil(hypot(u-x,v-z)/.64);
  function point(i){
   const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
   return f.pt(a,f.base(a,b)+.036,b)
  }
  for(let j=0;j<n;j++)line(point(j),point(j+1),.78)
 }
 function hatch(f,w,d){
  for(let a=.15;a<w+d;a+=.54)stripe(f,max(0,a-d),min(a,d),min(w,a),max(0,a-w))
 }
 // Split the long Old Surgery ridge from its low back wing.
 const surgery=F(25.06,6.29,2.806,1.73);
 gable(surgery,19.53,5.7,4.75,2.11);
 for(let u of [1.59,4.56,7.62,11.13,14.04,17.82]){
  windows(surgery,u,3.66,1.16,1.31,2,3);
  if(u==4.56||u==14.04)door(surgery,u);
  else windows(surgery,u,1.36,1.44,1.3,3,2)
 }
 for(let u of [1.11,10.22,18.33])chimney(surgery,u,-2.84,6.58,.84,2);
 const surgeryEnd=surgery.sub(19.53,0,-R);
 windows(surgeryEnd,2.85,3.5,1.25,1.28,2,3);
 const surgeryRear=surgery.sub(19.53,-5.7,P);
 for(let u of [1.87,5.83,9.62,13.91,17.52])windows(surgeryRear,u,3.57,1.15,1.27,2,3);
 let extension=surgeryRear.sub(0,5.78);
 extension.box(4.28,1.1,-2.89,8.56,3.6,5.78);
 extension.box(4.28,2.96,-2.89,8.8,.23,6);
 for(let u of [2.11,6.55])windows(extension,u,1.36,1.26,1.23,2,2);
 // The high roof to the west follows the ridge in the DSM.
 const west=F(-17.3,47.75,-.906,1.09);
 gable(west,19.76,8.26,5.73,2.39);
 for(let x of [1.75,4.98,8.27,11.54,14.82,18.07]){
  windows(west,x,4.12,1.35,1.4,2,2);
  if(x==8.27||x==18.07)door(west,x);
  else windows(west,x,1.53,1.32,1.27,2,2)
 }
 const side=west.sub(19.76,0,-R);
 for(let i of [2.3,5.9])windows(side,i,4.12,1.25,1.38,2,2);
 wall([[-11.9,27.25],[-4.42,33.36],[-16.42,49.12],[-17,51.9],[-23.2,47.92],[-26.28,78.31],[-1,70.17],[20.5,61.69]],1.17);
 wall([[20.5,61.69],[15.72,43],[11,24.83],[9,25.62]],1.78);
 wall([[-16,24.02],[-20,29.6],[-24.85,37.47],[-26.6,40.22]],.96);
 wall([[-29.38,49.75],[-32,74],[-32.8,80.4]],1.01);
 // Public conveniences tucked against the Old Surgery.
 const wc=F(2,17.5,1.312,1.38);
 wc.box(4.86,1.24,-2.325,9.72,3.36,4.65);
 wc.box(4.86,2.97,-2.325,10.13,.19,5.18);
 wc.box(4.86,2.8,-2.325,10.08,.17,5.12);
 for(let u of [1.17,4.84,8.52]){
  door(wc,u,1.05);
  for(let v of [2.46,2.56,2.66])wc.box(u,v,.03,1.12,.052,.095);
  wc.box(u,1.55,.219,.27,.28,.035)
 }
 for(let u of [.14,3.02,6.62,9.58])wc.box(u,1.41,.078,.24,2.85,.28);
 label(wc.sub(0,-4.65,R),2.35,2.17,.08,2.5,.82,'TOILEDAU  |  TOILETS');
 wall([[6.85,16.35],[6.12,11],[7.38,7.12],[10.7,3.48],[16.67,.43],[19.58,.2],[23.21,4.4],[24.53,6.23]],1.33);
 wall([[7.87,16.9],[9.7,24.8]],1.88);
 // The spaces at the hall are separate from the 48 public bays.
 function row(x,z,a,n,spacing,depth=4.72){
  let f=F(x,z,a);
  for(let i=0;i<=n;i++)stripe(f,i*spacing,0,i*spacing,depth);
  stripe(f,0,0,n*spacing,0);
  return f
 }
 let reserved=row(-16.15,13.7,-.33,6,2.64,4.52);
 const southRow=row(19.35,61.52,2.801,16,2.48);
 const edgeRow=row(-25.03,66.93,-1.47,6,2.47);
 const longRow=row(-15.74,49.41,-.913,8,2.45);
 const eastRow=row(13.95,39.32,1.32,7,2.43);
 const accessRow=row(-4.54,32.91,3.823,3,3.12,4.61);
 hatch(accessRow.sub(2.64,0),.96,4.61);
 hatch(accessRow.sub(5.76,0),.96,4.61);
 for(let i=0;i<3;i++){
  let f=accessRow.sub(1.56+i*3.12,2.66);
  for(let k=0;k<13;k++){
   let a=-1.1+4.82*k/13,b=a+4.82/13;
   stripe(f,.44*cos(a),.44*sin(a),.44*cos(b),.44*sin(b))
  }
  stripe(f,-.12,-.72,-.08,0);stripe(f,-.1,0,.45,0);stripe(f,.43,0,.66,.44);
  stripe(f,-.14,-.88,-.14,-.67)
 }
 const centreRow=row(-3.07,52.26,-.323,4,2.45);
 const innerRow=row(6.22,49.1,2.819,4,2.45);
 for(let [x,z,a] of [[-7.4,47.6,.61],[9,41,-.33],[1.3,59,1.23]]){
  let f=F(x,z,a);
  stripe(f,0,1.6,0,-1.6);for(let i of [-1,1])stripe(f,0,-1.62,.36*i,-.58)
 }
 for(let i of [6,7]){
  let f=longRow.sub(2.45*(i+.5),0),b=f.base(0,0);
  f.post(0,b,-.14,.099,.85);f.box(0,b+1.04,-.14,.32,.6,.31);
  f.box(0,b+1.21,.023,.26,.11,.04);f.block(0,-.14,.33,.35);
  for(let u of [-1.08,1.08])stripe(f,u,.07,u,4.62)
 }
 for(let [x,z,a] of [[-11.2,27.26,3.79],[-24.73,63,-1.47],[14.99,43.5,1.31],[2,68.48,2.8]]){
  let f=F(x,z,a);f.post(0,0,0,.092,5.43,.055);f.box(0,5.4,.33,.32,.12,.82);f.box(0,5.32,.43,.25,.054,.53);f.block(0,0,.2,.2)
 }
 // Retaining walls, gates and the tree line along the car park.
 for(let [x,z,a,n] of [[-26.22,77.96,-1.47,14],[19.92,61.34,2.805,21],[10.71,26.35,1.311,16]]){
  let f=F(x,z,a);
  for(let i=0;i<n;i++){
   let t=i*2.12,b=f.base(t);
   f.post(t,b+.75,0,.039,1.07,.039);
   if(i)for(let v of [1.34,1.71])f.box(t-1.06,v+(b+f.base(t-2.12))*.5,0,2.14,.049,.052)
  }
 }
 for(let [x,z,a] of [[13.83,39.74,1.31],[3.9,26.98,1.32],[-15.05,49.46,-.91],[-25.01,68.18,-1.48]]){
  const f=F(x,z,a);
  f.post(0,0,0,.26,.93);f.post(0,.93,0,.29,.12,.21);
  f.block(0,0,.49,.49)
 }
 let parking=F(1.84,16.49,2.68);
 parking.post(0,0,0,.052,2.93);parking.box(0,2.44,0,.83,.94,.08);
 label(parking,0,2.44,.052,.76,.86,'P');

 // Stationary cars give the rows scale. Wheel contacts follow the local road plane.
 function parked(row,slot,pitch,reverse=false){
  const o=row.sub((slot+.5)*pitch,2.36,reverse?P:0),f=F(o.x,o.z,o.a);
  const ax=(f.base(1)-f.base(-1))/2,az=(f.base(0,1.4)-f.base(0,-1.4))/2.8;
  const point=(u,v,w)=>f.pt(u,v+u*ax+w*az,w);
  // Height, half-width, front and rear extents of each horizontal ring.
  let rings=[[.16,.77,1.96,-1.94],[.37,.87,2.1,-2.03],[.68,.88,2.04,-2.04],[.81,.85,1.79,-2],[.9,.82,.96,-1.94],[1.4,.68,.19,-1.45],[1.46,.61,.08,-1.29]];
  function ring([y,b,a,d]){
   return [[-b+.16,a],[b-.16,a],[b,a-.21],[b,d+.22],[b-.16,d],[-b+.16,d],[-b,d+.22],[-b,a-.21]].map(([x,z])=>point(x,y,z))
  }
  let last=ring(rings[0]);
  path(last,.77,true);
  for(let i of [2,4,5]){
   let next=ring(rings[i]);
   for(let j=0;j<8;j++){
    let k=(j+1)%8;
    panel(last[j],last[k],next[k],next[j]);
    if(i==5||j%2==0)line(last[j],next[j],.7)
   }
   path(next,i==2?.5:.85,true);last=next
  }
  for(let j=0;j<8;j++)triangle(last[j],last[(j+1)%8],point(0,1.49,-.59));
  for(let s of [-1,1]){
   for(let z of [-1.36,1.32]){
    const rim=(r,j)=>point(.91*s,.324+r*cos(j*P/6),z+r*sin(j*P/6));
    for(let j=0;j<12;j++){
     triangle(rim(.32,j),rim(.32,j+1),rim(0,j));
     for(let r of [.32,.17])line(rim(r,j),rim(r,j+1),.78)
    }
   }
   line(point(.833*s,.89,-.5),point(.69*s,1.41,-.5),.8);
   for(let z of [2.045,-2.073])line(point(s*.43,.6,z),point(s*.72,.6,z),.9)
  }
  f.block(0,0,1.8,4.13)
 }
 parked(reserved,0,2.64);
 parked(southRow,3,2.48,true);parked(southRow,8,2.48);parked(southRow,12,2.48,true);
 parked(centreRow,1,2.45);parked(centreRow,3,2.45,true);
 parked(innerRow,0,2.45);parked(longRow,2,2.45);parked(longRow,4,2.45,true);
 parked(edgeRow,1,2.47);parked(eastRow,5,2.43);

 // The upper bend and the turn behind Island House.
 wall([[27,-8.9],[25.59,-9.74],[24.4,-8.44],[24.98,-5.22],[27.87,-2.2]],.88,.34);
 wall([[42.76,2.87],[43.5,8.72],[46.74,7.96],[47.32,6.77]],.88,.35);
 wall([[44.24,14.02],[45.41,20.2],[45.6,22.02]],.98,.29);
 wall([[44.85,25.31],[46.7,35.57],[48.94,37.4]],.83,.29);
 wall([[34.47,28.6],[37.22,31.9],[38.53,38.9],[36.04,43.22],[32.23,44.69]],1.34);
 const humpSign=F(35.59,-6.5,2.91);
 humpSign.post(0,0,0,.051,3.31);humpSign.block(0,0,.14,.14);
 humpSign.box(0,2.49,0,.72,.64,.046);
 label(humpSign,0,2.49,.027,.69,.6,'TWMPATHAU|HUMPS');
 for(let [r,z] of [[.427,0],[.292,.012]]){
  let p=(u,v)=>humpSign.pt(u,3.2+v,z);
  path([p(-r,-.79*r),p(r,-.79*r),p(0,.93*r)],1,true)
 }
 humpSign.box(0,3.077,.029,.33,.103,.038);
 for(let [x,z,a] of [[39.19,-1.79,-.20],[40.9,30.24,-.105]]){
  const f=F(x,z,a);
  function v(u,w,offset=0){return f.pt(u,f.base(u,w)+.014+.093*max(0,1-w*w/1.96)+offset,w)}
  for(let i=-7;i<7;i++){
   let w=i/5;
   panel(v(-2.11,w+.2),v(2.11,w+.2),v(2.11,w),v(-2.11,w));if(i==-7||i==6)line(v(-2.11,w,.01),v(2.11,w,.01),.69)
  }
  for(let s of [-1,1]){
   let u=s*1.03;
   path([v(u-.42,s*1.13,.041),v(u+.42,s*1.13,.041),v(u,s*.16,.041)],.93,true)
  }
 }
 for(let [x,z,a,n] of [[35.59,-15.9,-.21,5],[44.59,11.61,1.33,4],[38,22.8,-1.3,4],[15.96,-6.09,-.46,5]]){
  let f=F(x,z,a);
  for(let i=0;i<n;i++)for(let j of [0,.23])stripe(f,i*.79-n*.395,j,i*.79-n*.395+.52,j)
 }
 hatch(F(14.62,-4.54,.352),4.3,2.4);

 for(let j=0;j<30;j++){let f=F(-30-j*1.84,-10.7+j*.168,-.1);if(j%3==0)mark(f,0,0,1.18)}
 for(let [x,z,a] of [[-48,-6.1,0],[-16.7,-11.13,.34],[-35.6,-6.12,0],[-42.9,-6.06,0],[-7.53,-8.35,0],[-51.8,-16.2,-1.24],[-19.2,-4.39,.12]]){
  let f=F(x,z,a);f.block(0,0,1.07,.39);f.box(0,.34,0,1.07,.49,.41);
  for(let x of [-.42,.42])line(f.pt(x,.09,0),f.pt(x,0,0),.6);
  for(let y of [.15,.52])f.box(0,y,0,1.1,.045,.437);
 }
 const way=F(-46.8,-14.57,-.11);
 way.post(0,.08,0,.048,3.02);way.block(0,0,.09,.09);
 for(let [i,n] of ['Church Street','Wine Street','Town Hall'].entries()){
   let f=way.sub(0,0,[-.08,1.21,3.09][i]);f.box( .67,2.92-i*.26,0,1.34,.228,.066);
   for(let d of [0,P])label(f.sub(.67,0,d),0,2.92-i*.26,.036,1.32,.22,n)
 }

 buildCourt({F,wall,gable,windows,door,line,path,triangle,panel,row,parked,stripe,tree});

 function inside(x,z,p){
  let hit=false;
  for(let i=1;i<p.length;i++){
   let a=p[i-1],b=p[i];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit
  }return hit
 }
 function allowed(x,z){
  let hit=false;
  for(let p of data.walk)if(inside(x,z,p))hit=!hit;
  if(!hit)return false;
  for(let [u,v,c,s,w,d] of colliders){
   let a=x-u,b=z-v;
   if(abs(a*c+b*s)<w&&abs(b*c-a*s)<d)return false
  }
  return true
 }
 finish();
 return {h,allowed,data}
}
