import * as T from './three.js';
export async function createTown(scene,unlit=false){
 const get=async n=>new Int16Array(await (await fetch(n+'.bin')).arrayBuffer());
 const [data,heights,ground,light]=await Promise.all([fetch('town.json').then(r=>r.json()),get('heights'),get('ground'),unlit?null:fetch('light.bin').then(r=>r.arrayBuffer()).then(b=>new Uint8Array(b)).catch(()=>null)]);
 const {cos,sin,PI:P,sqrt,hypot,min,max,atan2,abs,floor}=Math,R=P/2,clamp=(v,a,b)=>max(a,min(b,v));
 let seed=1158;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function h(x,z){x=clamp(x+235,0,449.99);z=clamp(z+215,0,429.99);const i=floor(z)*451+floor(x),a=x%1,b=z%1;return ((heights[i]*(1-a)+heights[i+1]*a)*(1-b)+(heights[i+451]*(1-a)+heights[i+452]*a)*b)*.001}
 const loader=new T.TextureLoader(),pending=[],mats={},scales={},batches={},colliders=[];
 const material=(name,file,scale,light=1,bump=.65)=>{
   let props={vertexColors:true,side:T.DoubleSide,roughness:.91};
   if(file){
    for(let type of ['diff','nor_gl']){
     let tex=loader.load('textures/'+file+'_'+type+'.webp',()=>{},undefined,()=>{});
     tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
     if(type=='diff'){tex.colorSpace=T.SRGBColorSpace;props.map=tex}else props.normalMap=tex;
    }
    props.normalScale=new T.Vector2(bump,bump)
   }
   mats[name]=new T.MeshStandardMaterial(props);mats[name].color.setScalar(light);scales[name]=scale;
 }
 material('stone','castle_wall_slates',2.75,.97,.85);
 material('mason','old_stone_wall',3.65,1.32,.8);
 material('slate','roof_slates_03',4.6,.68,.85);
 material('lime','white_plaster_02',3.1,2.75,.27);
 material('road','asphalt_02',5.2,.78,.32);
 material('walk','concrete_pavement',2.35,1.07,.52);
 material('cobble','cobblestone_01',1.35,1.21,.74);
 material('wood','brown_planks_03',2.4,1.6,.5);
 material('grass','grass_ground',6.5,1.1,.62);
 material('brick','herringbone_brick_02',2.1,.87,.45);
 material('brickwall','brick_wall_08',2.95,1.55,.67);
 material('solid',null,1);material('glass',null,1);
 mats.glass.roughness=.17;mats.glass.metalness=.26;
 const sky=loader.load('sky.jpg');sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;
 const glassSky=loader.load('reflection.jpg');glassSky.colorSpace=T.SRGBColorSpace;glassSky.mapping=T.EquirectangularReflectionMapping;

 // Window panes have a dark backing with varying tints.
 mats.glass.envMap=glassSky;mats.glass.envMapIntensity=.72;
 const white=0xf3efe5,black=0x242422,iron=0x222426,cream=0xd8c9ae,grey=0x817f75;
 const palette=new Map();
 function colour(v){if(!palette.has(v))palette.set(v,new T.Color(v));return palette.get(v)}
 function batch(k){return batches[k]??={p:[],c:[],u:[]}}
 function emit(b,pt,c,f,u,v){b.p.push(...pt);b.c.push(c.r*f,c.g*f,c.b*f);b.u.push(u,v)}
 function quad(k,col,a,b,c,d,w,l,ao=1,top=1,offset=0){
  let t=batch(k),q=colour(col),s=scales[k],u=w/s,v=l/s;
  emit(t,a,q,ao,offset,0);emit(t,b,q,ao,offset+u,0);emit(t,c,q,top,offset+u,v);
  emit(t,a,q,ao,offset,0);emit(t,c,q,top,offset+u,v);emit(t,d,q,top,offset,v)
 }
 function tri(k,col,a,b,c,w,l){let t=batch(k),q=colour(col),s=scales[k];emit(t,a,q,1,0,0);emit(t,b,q,1,w/s,0);emit(t,c,q,.75,w/s/2,l/s)}
 function flush(name,noShadow=false){
  for(let [k,b] of Object.entries(batches)){
   if(!b.p.length)continue;
   const g=new T.BufferGeometry();
   for(let [a,v,n] of [['position',b.p,3],['color',b.c,3],['uv',b.u,2]])g.setAttribute(a,new T.Float32BufferAttribute(v,n));
   g.computeVertexNormals();g.computeBoundingSphere();
   let m=new T.Mesh(g,mats[k]);m.name=name+' '+k;m.castShadow=!noShadow&&k!='glass';m.receiveShadow=true;scene.add(m);delete batches[k]
  }
 }
 let origin=0;
 for(const [name,n] of Object.entries(data.counts)){
   const [k,l,c]=({grass:['grass',-.033,0x9dcc74],walk:['walk',.113,0xe4e5eb],road:['road',0,0xe4e6ee],brick:['brick',.114,0xf0d7c8],kerb:['walk',.127,0xd5d2c8],paint:['solid',.021,0xe6bd52],path:['walk',.079,0xebe5dd],cobble:['cobble',.153,white]})[name];
   const b=batch(k),s=scales[k];
   for(let j=origin;j<origin+n*2;j+=2){
    let x=ground[j]/100,z=ground[j+1]/100,y=h(x,z)+l;
    emit(b,[x,y,z],colour(c),.96+.043*sin(.9*x+z)*sin(.6*z)+.048*sin(x*1.7-z*2.4),x/s,-z/s)
   }
   origin+=n*2
 }
 // Continuous backing below the road and kerb seams
 for(let x=-209;x<144;x+=4)for(let z=-126;z<112;z+=4){
  const g=(x,z)=>[x,h(x,z)-.17,z];quad('road',grey,g(x,z+4),g(x+4,z+4),g(x+4,z),g(x,z),4,4)
 }
 flush('Terrain',true);
 const F=(x,z,a=0,y=h(x,z))=>{
  const c=cos(a),s=sin(a);
  const pt=(u,v,w)=>[x+c*u-s*w,y+v,z+s*u+c*w];
  function sub(u,w,r=0,v=0){let [i,j,k]=pt(u,v,w);return F(i,k,a+r,j)}
  function base(u,w=0){const [i,,k]=pt(u,0,w);return h(i,k)-y}
  function block(u,w,width,depth){let [i,,k]=pt(u,0,w);colliders.push([i,k,c,s,width/2+.235,depth/2+.235])}
  function box(u,v,w,dx,dy,dz,col=white,k='solid',ao=.82,shade=1){
   let a=u-dx/2,b=u+dx/2,i=v-dy/2,j=v+dy/2,r=w-dz/2,t=w+dz/2;
   let A=pt(a,i,t),B=pt(b,i,t),C=pt(b,j,t),D=pt(a,j,t),E=pt(a,i,r),G=pt(b,i,r),H=pt(b,j,r),I=pt(a,j,r);
   quad(k,col,A,B,C,D,dx,dy,ao,shade);quad(k,col,G,E,I,H,dx,dy,ao,shade);
   quad(k,col,B,G,H,C,dz,dy,ao,shade);quad(k,col,E,A,D,I,dz,dy,ao,shade);
   quad(k,col,D,C,H,I,dx,dz,shade,shade);quad(k,col,E,G,B,A,dx,dz,.66,.66)
  }
  function post(u,v,w,r,height,col=iron,rt=r,n=10,k='solid'){
    for(let i=0;i<n;i++){let a=i*P*2/n,b=(i+1)*P*2/n;
     const p=(a,r,j)=>pt(u+r*cos(a),j,w+r*sin(a));
     let U=p(a,rt,v+height),V=p(b,rt,v+height);
     quad(k,col,p(b,r,v),p(a,r,v),U,V,r*6.28/n,height,.68,1);tri(k,col,V,U,pt(u,v+height,w),r,r)
    }
  }
  return {pt,sub,base,block,box,post,x,z,a,y}
 }
 const root=F(0,0,0,0);
 function wall(p,height,width=.41,collision=true,cap=true){
   for(let j=1;j<p.length;j++){
    let [x,z]=p[j-1],[X,Z]=p[j],n=Math.ceil(hypot(X-x,Z-z)/1.6);
    for(let i=0;i<n;i++){
     let l=hypot(X-x,Z-z)/n,a=x+(X-x)*i/n,b=z+(Z-z)*i/n,f=F(a,b,atan2(Z-z,X-x)),d=f.base(l);
     for(let side of [-1,1]){
      const g=(u,v)=>f.pt(u,v,width*side/2);
      quad('stone',white,g(0,-.18),g(l,d-.18),g(l,height+d),g(0,height),l,height+.18,.52,1)
     }
     if(cap)f.box(l/2,height+d/2,0,l+.02,.105,width+.075,0x938c78,'walk');
     if(collision)f.block(l/2,0,l,width)
    }
   }
 }
 wall(data.kerb[0],.086,.042,false,false);
 for(let p of data.kerb.slice(1))wall(p,.096,.045,false,false);
 flush('Kerbs',true);
 let count=0;
 function label(f,u,v,w,width,height,words,bg,fg=white,font='Georgia',border=true){
  let canvas=document.createElement('canvas');canvas.width=1024;canvas.height=clamp(Math.round(1024*height/width),72,1024);
  let ctx=canvas.getContext('2d'),A=canvas.width,B=canvas.height;
  if(typeof words=='function')words(ctx,A,B);
  else{
   if(bg){ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,A,B)}
   ctx.fillStyle=ctx.strokeStyle='#'+fg.toString(16).padStart(6,'0');
   if(!bg){ctx.shadowColor='#130d09';ctx.shadowOffsetY=4;ctx.shadowBlur=6}
   if(border){ctx.lineWidth=3;ctx.strokeRect(8,8,A-16,B-16)}
   let rows=words.split('|'),size=B/rows.length*.69;
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold '+size+'px '+font;
   for(let [i,line] of rows.entries())ctx.fillText(line,A/2,B*(i+.54)/rows.length,A*.91)
  }
  let k='sign'+count++,tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  mats[k]=new T.MeshStandardMaterial({map:tex,alphaTest:.32,side:T.DoubleSide,roughness:.76});scales[k]=1;
  quad(k,white,f.pt(u-width/2,v-height/2,w),f.pt(u+width/2,v-height/2,w),f.pt(u+width/2,v+height/2,w),f.pt(u-width/2,v+height/2,w),1,1)
 }
 function gable(f,W,D,H,rise,k='stone',col=white,tiles=0xb9c6d9,hip=0){
  let m=f.pt,low=-1.5;
  f.box(W/2,(H+low)/2,-D/2,W,H-low,D,col,k,.56,.93);
  f.block(W/2,-D/2,W,D);
  let e=.135,T=H+rise;
  for(let i of [0,W]){
   let l=i===0?-e:W+e,r=i===0?hip:W-hip;
   tri(hip?'slate':k,hip?tiles:col,m(i,H,0),m(i,H,-D),m(r,T,-D/2),D,rise);
   if(!hip){
    for(let side of [0,-D]){
     let xx=i===0?-.09:W+.09;
     quad('walk',0x99948b,m(xx,H-.05,side),m(i,H-.05,side),m(i,T+.09,-D/2),m(xx,T+.09,-D/2),.1,rise);
     quad('walk',0xbbb3a5,m(xx,H-.16,side),m(xx,H+.075,side),m(xx,T+.09,-D/2),m(xx,T-.15,-D/2),.2,rise)
    }
   }
  }
  for(let z of [e,-D-e]){
   quad('slate',tiles,m(-.05,H-.025,z),m(W+.05,H-.025,z),m(W-hip+.05,T+.035,-D/2),m(hip-.05,T+.035,-D/2),W,hypot(D/2,rise));
   f.box(W/2,H-.081,z,W+.18,.165,.155,iron);
  }
  f.box(W/2,T+.05,-D/2,W-2*hip+.15,.13,.19,0x61605c);
  for(let u of [.13,W-.13])f.post(u,-.2,.095,.051,H+.15,iron)
 }
 function chimney(f,u,w,y,width=.91,pots=2){
  f.box(u,y-.32,w,width,3.5,.74,0xe1d9cc,'stone');f.box(u,y+1.41,w,width+.17,.125,.89,grey,'walk');f.box(u,y+1.56,w,width+.09,.17,.81,cream,'mason');
  for(let i=0;i<pots;i++){let x=u+(i-(pots-1)/2)*.35;f.post(x,y+1.6,w,.144,.4,0x9d543b,.13);f.post(x,y+1.98,w,.17,.08,0x7c412d)}
 }
 function arch(f,x,y,w,z,height,c,k='solid',N=12,th=.13){
   for(let i=0;i<N;i++){
    function edge(a,r){return f.pt(x+(w/2+r)*cos(a),y+(height+r)*sin(a),z)}
    const a=i*P/N,b=(i+1)*P/N;quad(k,c,edge(a,0),edge(a,th),edge(b,th),edge(b,0),th,w*1.5/N)
   }
 }
 function windows(f,u,v,w=1.18,b=1.38,n=3,m=3,c=white,stone=false){
  const box=f.box;
  box(u,v,.027,w+.19,b+.19,.079,stone?0x978c75:0x534f45);
  box(u,v,.074,w,b,.04,[0x293035,0x273237,0x394143,0x303b40][floor(rand()*4)],'glass',.42,1);
  let edge=stone?.12:.066;
  for(let j=0;j<=n;j++){
   let x=u+w*(j/n-.5),q=(j==0||j==n||stone)?edge:.027;
   box(x,v,.127,q,b+.11,stone?.16:.079,c)
  }
  for(let j=0;j<=m;j++){
   let y=v+b*(j/m-.5);
   box(u,y,.132,w+edge,j==0||j==m?edge:.031,.087,c)
  }
  box(u,v-b/2-.079,.128,w+.29,.117,.32,stone?cream:0xc6c1af,'walk');
  if(stone){
    box(u,v+b/2+.14,.126,w+.36,.15,.25,cream,'walk');
    for(let j=0;j<n;j++)arch(f,u+w*((j+.5)/n-.5),v+b/2-.2,w/n-.09,.185,.175,c,'solid',8,.095);
  }
 }
 function door(f,x,c=0x39342b,w=1.15,arched=false,y=f.base(x)+.09,height=2.14){
  let b=f.box;
  b(x,y+height/2,.043,w+.2,height+.12,.135,0x292624);
  b(x,y+height/2,.119,w,height,.079,c,'wood');
  for(let i of [-1,1]){
   b(x+i*(w/2+.096),y+height/2,.127,.155,height+.085,.23,0xaba18a,'walk');
   for(let j=0;j<2;j++)b(x+i*w*.215,y+height*(.25+j*.47),.174,.36*w,.365*height,.053,c,'wood')
  }
  if(arched)arch(f,x,y+height-.21,w+.02,.213,.25,0xb5aa96,'walk',16,.18);
  else b(x,y+height+.1,.125,w+.43,.185,.23,cream,'walk');
  b(x+w*.32,y+1,.23,.09,.09,.099,0xe5be71);
  b(x,y-.028,.19,w+.41,.15,.46,grey,'walk')
 }
 function lamp(f,x,y,z=.41){
   f.box(x,y+.29,z/2,.06,.06,z,iron);f.post(x,y-.17,z,.095,.38,0xffe9b5,.162,6);f.post(x,y+.21,z,.218,.16,iron,.035,6);f.post(x,y-.25,z,.12,.09,iron);
   for(let s of [-1,1])f.box(x+.112*s,y,z+.029,.028,.41,.03,iron)
 }
 function bench(f,w=1.85){
  f.block(0,0,w,.53);
  for(let i=0;i<5;i++)f.box(0,.55,-.22+i*.112,w,.058,.101,0xac7952,'wood');
  for(let i=0;i<3;i++)f.box(0,.7+i*.136,-.24,w,.119,.058,0xa87350,'wood');
  for(let i of [-w*.41,w*.41]){
   for(let j of [-.22,.22])f.box(i,.28,j,.065,.63,.067,iron);
   f.box(i,.73,-.26,.07,.59,.056,iron);f.box(i,.69,0,.073,.066,.54,iron);f.box(i,.61,.22,.06,.16,.06,iron)
  }
 }
 function picnic(f){
  f.block(0,0,1.84,1.47);
  for(let i=-2;i<=2;i++)f.box(0,.91,i*.155,1.87,.079,.141,0x936242,'wood');
  for(let s of [-1,1]){
   f.box(0,.596,s*.62,1.87,.083,.27,0x956040,'wood');
   for(let x of [-.62,.62]){f.box(x,.52,0,.12,.13,1.51,0x75482d,'wood');f.box(x,.49,s*.32,.118,.78,.134,0x75482d,'wood')}
  }
 }
 function basket(f,x,y,z=.32){
  f.box(x,y+.21,z*.5,.05,.05,z,black);f.post(x,y-.23,z,.12,.23,0x372a1f,.32);
  for(let i=0;i<37;i++){
   let a=i*2.4,r=.15+rand()*.23,b=.09+rand()*.067;
   f.box(x+r*cos(a),y+.2-r*.66+rand()*.15,z+r*sin(a),b,b,b,[0x486024,0x3d682e,0xe73a65,0xffddf3,0xb92348,0x628225][i%6])
  }
 }
 // The Old White Hart, in three sections along the rising street.
 const hart=F(-55.53,-12.67,-1.225,0);
 const dark=0x272929,gold=0xf3d390;
 gable(hart,16.3,7.1,4.78,2.43,'lime',0xfffcfc);
 gable(hart.sub(16.3,0,0,.87),9.55,7.82,4.39,2.51,'lime');
 for(let [x,y] of [[.55,7.1],[8.7,7.06],[16.41,7.72],[25.32,7.67]])chimney(hart,x,-3.72,y,.85,1);
 for(let x of [1.72,8.14,14.55])windows(hart,x,3.75,1.26,1.22,4,3,dark);
 for(let x of [1.72,8.14,14.55])windows(hart,x,1.32,1.4,1.36,4,3,dark);
 for(let x of [18.12,21.45,24.24]){
  windows(hart,x,4.14,1.28,1.31,4,3,dark);if(x!=21.45)windows(hart,x,2.05,1.31,1.38,4,3,dark)
 }
 door(hart,21.45,0x613328,1.14);door(hart,11.15,0x322820,1.35);
 let porch=hart.sub(3.12,1.19);gable(porch.sub(0,-3.7,R),3.7,3.49,4.42,1.65,'lime');
 door(porch,1.75,0x37302b,1.07,true);windows(porch,1.75,3.76,1.64,1.13,5,3,dark);
 hart.box(11.46,2.91,.093,5.6,1.4,.09,0xe1dbce,'lime');
 label(hart,11.46,2.91,.153,5.48,1.32,'OLD|WHITE HART',null,0x242326,'Georgia',false);
 for(let x of [3.4,6.89,12.56,16.96,23.18])basket(hart,x,2.49+(x>16?.5:0));
 for(let x of [7.8,14.3,18.8])picnic(hart.sub(x,1.58,0,hart.base(x,1.58)));
 for(let x of [2.84,12.48,22.43])lamp(hart,x,x>17?3.3:2.6);
 for(let x of [4.65,11.45,19.56])hart.post(x,-1,.137,.064,5.8,iron);
 windows(hart.sub(0,-7.1,R),3.65,3.5,1.23,1.26,3,3,dark);
 flush('Old White Hart');
 // Gabled municipal building and its raised entrance
 const hall=F(-1.38,-1.31,2.812,.66),face=hall.sub(0,-8.84,R);
 gable(hall,20.88,8.84,6.36,3.51,'stone',0xf1efee);
 const rear=hall.sub(20.88,-8.84,P);
 for(let u of [2.7,7.31,12.26,16.99]){
  windows(hall,u,4.79,1.37,1.71,2,1,cream,true);
  if(u>6)basket(hall,u,3.33);
  if(u>11)windows(hall,u,1.48,1.38,1.61,2,1,cream,true);
  if(u>6)windows(rear,20.88-u,4.79,1.38,1.71,2,1,cream,true);
  if(u>14)windows(rear,20.88-u,1.48,1.31,1.46,2,1,cream,true)
 }
 for(let u of [5.4,15.04])hall.post(u,-1,.125,.061,7.26);
 door(hall,9.15,0x392821,1.26,true);windows(rear,7.83,1.48,1.31,1.46,2,1,cream,true);door(rear,11.4,0x453933,1.17,true);door(rear,9.68,0x382e26,1.02);
 rear.box(16.72,3.03,.21,1.71,6.65,.53,white,'stone');
 rear.box(16.72,6.55,.12,1.82,.22,.78,grey,'walk');
 rear.post(6.38,-.28,.122,.063,6.59);rear.post(14.72,-.25,.127,.064,6.54);
 hall.box(14.56,1.55,.165,2.48,1.52,.19,0x4d3623,'wood');
 for(let i=0;i<4;i++)hall.box(13.77+i*.53,1.57,.267,.44,1.1,.021,0xf2ebd4);
 hall.box(4.43,1.42,.72,4.12,3.48,1.53,0xe3d9c8,'stone');hall.block(4.43,.83,4.12,1.54);
 for(let j=0;j<16;j++){
  let u=6.52-j*.336;hall.box(u,1.61-j*.096,.74,.34,3.18-j*.192,1.7,0xbcafa0,'walk');
  hall.post(u,3.18-j*.19,1.56,.026,.91);
  hall.box(u,4.11-j*.19,1.56,.36,.072,.072,iron);
 }
 hall.block(3.4,.89,6.34,1.72);
 gable(face.sub(1.49,-1.41,R),2.96,5.86,6.05,1.94,'stone',0xeeeae1);
 const front=face.sub(0,1.55);front.box(4.42,5.11,.077,3.35,1.59,.14,0x181714);
 front.box(4.42,4.26,.149,3.7,.145,.37,grey,'walk');
 front.box(4.42,5.99,.211,3.62,.187,.56,0x382f24,'wood');
 for(let x of [2.74,6.1])front.box(x,5.09,.14,.1,1.69,.12,0x2a2623);
 door(front,6.07,0x2d2825,1.13,true);bench(front.sub(3.72,.51,0,.12));
 front.post(1.5,.1,.15,.061,5.98);front.post(7.34,.1,.15,.061,5.98);
 label(front,4.42,6.93,.192,1.65,1.65,(c,A,B)=>{
  c.translate(512,512);c.fillStyle='#171a1c';c.strokeStyle='#e9c47a';c.lineWidth=23;
  c.beginPath();c.arc(0,0,495,0,P*2);c.fill();c.stroke();
  c.textAlign='center';c.textBaseline='middle';c.font='bold 118px Georgia';c.fillStyle='#efcb83';
  for(let n of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){c.fillText(n,0,-375);c.rotate(P/6)}
  for(let a of [-1.04,1.04]){c.save();c.rotate(a);c.lineWidth=32;c.beginPath();c.moveTo(0,55);c.lineTo(0,a<0?-215:-295);c.stroke();c.restore()}
  c.beginPath();c.arc(0,0,42,0,6.29);c.fill()
 });
 function plaque(f,u,y,z){label(f,u,y,z,.53,.53,(c)=>{c.fillStyle='#28557a';c.strokeStyle='#dddaca';c.lineWidth=24;c.beginPath();c.arc(512,512,484,0,P*2);c.fill();c.stroke();c.fillStyle='#fff';c.font='bold 103px Georgia';c.textAlign='center';c.fillText('LLANTWIT',512,465);c.fillText('MAJOR',512,610)})}
 plaque(front,5.01,3.04,.102);
 for(let [i,u] of [.46,8.38].entries()){
   const tex=loader.load(i?'gb-wls.svg':'gb.svg');tex.colorSpace=T.SRGBColorSpace;
   const k='flag'+i;
   mats[k]=new T.MeshStandardMaterial({map:tex,vertexColors:true,side:T.DoubleSide});
   const g=face.sub(u,.29,-.48),b=batch(k);
   for(let j=0;j<16;j++){
    function vertex(q,r){
     let a=q/16;
     emit(b,g.pt(a*1.39,8.07+r*1.02-a*.37+sin(a*8)*.047,sin(a*11)*.127),colour(white),.9+.1*sin(11*a),a,r)
    }
    vertex(j,0);vertex(j+1,0);vertex(j+1,1);vertex(j,0);vertex(j+1,1);vertex(j,1)
   }
  }
 for(let u of [.46,8.38]){lamp(face,u,5.99);face.post(u,.12,.29,.041,9.12,0xd5d0ba,.026)}
 face.box(4.42,10.21,-.13,.78,1.06,.69,white,'stone');
 face.box(4.42,10.3,.231,.41,.56,.032,black);
 face.box(4.42,10.77,-.13,1.04,.18,.91,grey);face.post(4.42,10.84,-.13,.024,1.18);
 face.box(4.42,11.63,-.13,.74,.056,.053,black);
 flush('Town Hall');
 const swan=F(-10.42,-8.97,-.038,.72);
 gable(swan,12.9,7.6,5.51,2.72);
 gable(swan.sub(-5.58,-1.46),5.61,5.95,3.83,1.99);
 gable(swan.sub(3.9,-6.4,-R),12.55,6.8,5.32,2.44);
 for(let x of [.57,8.74,12.29])chimney(swan,x,-3.75,8.04,.98,1);
 windows(swan,2.12,1.49,1.81,1.52,3,1,cream,true);
 windows(swan,2.29,4.77,1.13,.95,2,1,cream,true);
 door(swan,6.45,0x2d201a,1.19,true);
 for(let u of [5.12,7.78])lamp(swan,u,2.48);
 label(swan,6.3,3.31,.208,6.3,.75,'OLD SWAN INN',null,gold,'Georgia',false);
 const bay=swan.sub(9.19,1.06);
 gable(bay.sub(0,-4,R),4,3.62,5.34,2.02);
 for(let y of [1.65,4.54])windows(bay,1.79,y,1.94,1.72,3,1,cream,true);
 for(let i=0;i<3;i++)swan.box(8.57,.11+i*.158,.49-i*.16,1.2,.19,.98-i*.3,grey,'walk');
 plaque(swan,.83,2.65,.235);
 let end=swan.sub(0,-7.6,R);
 windows(end,4.2,1.69,1.97,1.28,3,2,black);
 label(end,3.79,4.46,.104,5.58,.62,'OLD SWAN INN',null,gold,'Georgia',false);
 const low=swan.sub(-5.59,-7.42,R);
 windows(low,2.9,1.44,1.78,1.16,3,2,black);label(low,2.95,3.36,.12,5.35,.65,'OLD SWAN INN',null,gold,'Georgia',false);
 wall([[-16,-10.48],[-19.27,-11.59],[-21.29,-13.15],[-22.78,-15.56]],.65);
 for(let p of [[-18.77,-15.01],[-20.67,-17.49],[-14.7,-19.31]])picnic(F(...p,.47));
 flush('The Old Swan');
 const tudor=F(-24.1,-5.64,3.12,-.06);
 gable(tudor,12.32,7.08,4.98,2.34,'lime',0xffebd2);
 for(let u of [2.46,6.46,10.3]){
  windows(tudor,u,3.92,1.25,1.18,4,3,0x432023);
  if(u!=6.46)windows(tudor,u,1.44,2.15,1.63,6,5,0x341e1c)
 }
 door(tudor,7.11,0x661d20);
 label(tudor,6.18,2.81,.182,6.68,.72,'TUDOR TAVERN',0x442126,gold);
 for(let u of [3.91,8.73])basket(tudor,u,2.43);
 chimney(tudor,11.96,-3.41,7.02);chimney(tudor,1.57,-3.43,7.05);
 const wing=F(-17.97,-3.47,-3.056,.29);
 gable(wing,6.1,5.61,6.55,2.57,'mason',white,0xaaa4a1,2.79);
 wing.post(3.06,9.13,-2.74,.143,.61,0x935438,.043);
 const red=0xb35d40;
 for(let f of [wing,wing.sub(0,-5.61,R)]){
  for(let y of [.67,2.68,3.48,5.53,6.35])f.box(3,y,.039,6.03,.113,.146,red);
  for(let x of [1.48,4.29])for(let y of [1.7,4.66]){
   f.box(x,y,.106,2.29,2.17,.172,red);
   let q=f.sub(x,.183);
   windows(q,0,y,1.83,1.81,3,2,cream);
   arch(q,0,y+.89,1.96,.146,.35,red,'solid',18,.19)
  }
 }
 wing.box(2.86,3.81,.69,.08,.074,1.42,iron);
 let sign=wing.sub(2.86,1.01,R);
 sign.box(0,3.07,0,.91,1.25,.105,0x223832);
 for(let f of [sign,sign.sub(0,0,P)])label(f,0,3.07,.06,.86,1.2,'✿|Tudor|Tavern',0xf2e5c8,0x32302a);
 flush('Tudor Tavern');
 // The Celtic cross and its stepped plinth
 const memorial=F(-38.87,-20.72,-.31,.72);
 memorial.block(0,0,5.66,5.66);
 for(let i=0;i<4;i++){
  let w=5.68-i*.51,y=.29+i*.249;
  memorial.box(0,y-.39,0,w,.77,w,0xc0b6a6,'mason');
  memorial.box(0,y+.017,0,w+.023,.102,w+.023,0xe4d5b9,'walk')
 }
 memorial.box(0,1.28,0,1.91,.43,1.91,cream,'walk');
 memorial.box(0,1.98,0,1.6,1.26,1.6,0xc9beab,'walk');
 memorial.box(0,2.64,0,1.75,.167,1.75,cream,'walk');
 memorial.post(0,2.68,0,.51,2.38,0xd3c6b2,.35,8,'walk');
 for(let i=0;i<4;i++){
  let f=memorial.sub(0,0,i*R);
  for(let u of [-1.99,-.81,.81,1.99])f.post(u,1.08,1.99,.03,.82);
  for(let j=0;j<21;j++){let x=-1.96+j*.196;f.post(x,1.08,1.99,.013,.68,iron,.014,5)}
  for(let y of [1.15,1.73])f.box(0,y,1.99,4.05,.039,.036,iron);
  f.box(0,2.05,.825,1.28,.982,.079,0x352e26);
  for(let j=0;j<12;j++)f.box(0,2.4-j*.062,.868,j<2?.72:.97,.012,.012,0xae9879);
  if(i%2==0){
   arch(f,0,5.29,1.035,.164,.52,0xb4a48a,'walk',28,.187);
   for(let j=0;j<28;j++){let a=P*j/28,b=P*(j+1)/28;
    let v=(a,r)=>f.pt(r*cos(a),5.29-r*sin(a),.166);
    quad('walk',0xb4a48a,v(a,.52),v(b,.52),v(b,.71),v(a,.71),.07,.19)
   }
   for(let j=0;j<18;j++)for(let s of [-1,1])f.box(s*.129*cos(j*.82),2.86+j*.116,.458-j*.007,.076,.083,.068,0x9a886d);
  }
  for(let x of [-1.44,1.44]){
   f.box(x,1.76,2,.93,.205,.226,0x412e28);
   for(let j=0;j<22;j++)f.box(x-.433+rand()*.86,1.9+rand()*.11,2+rand()*.18,.12,.112,.112,[0x49641f,0xc52327,0x9d1417][j%3])
  }
 }
 for(let radius of [.52,.71])for(let j=0;j<48;j++){
  let v=(s,d)=>memorial.pt(radius*cos(s*P/24),5.29+radius*sin(s*P/24),d);
  quad('walk',0xb4a48a,v(j,-.165),v(j+1,-.165),v(j+1,.165),v(j,.165),.09,.33)
 }
 memorial.box(0,5.33,0,.399,1.69,.38,0xd9c7a6,'walk');memorial.box(0,5.29,0,1.62,.36,.38,0xd9c7a6,'walk');
 memorial.box(0,5.29,0,.316,.32,.53,0xb8a583,'walk');
 memorial.box(0,1.42,1.28,1.1,.59,.52,white,'walk');
 for(let p of [[-42.68,-16.1,.42],[-34.33,-16.72,-.46]])bench(F(...p));
 const tel=F(-43.23,-33.47,-.31),scarlet=0xca151b;
 tel.block(0,0,.95,.95);tel.box(0,1.22,0,.888,2.45,.888,scarlet);
 tel.box(0,.184,0,.975,.266,.975,0x232525);
 for(let i=0;i<4;i++){
  let f=tel.sub(0,0,i*R);f.box(0,1.34,.457,.724,1.81,.042,0x384345,'glass');
  for(let x of [-.37,-.204,.204,.37])f.box(x,1.34,.494,.036,1.87,.05,scarlet);
  for(let j=0;j<=8;j++)f.box(0,.438+j*.224,.492,.809,.034,.059,scarlet);
  label(f,0,2.408,.491,.828,.177,'TELEPHONE',0xfff4cb,black,'Georgia',false);
  label(f,0,2.617,.486,.235,.171,'♛',null,gold,'Georgia',false)
 }
 tel.box(0,2.55,0,.959,.38,.959,scarlet);tel.box(0,2.745,0,1.026,.072,1.026,scarlet);
 for(let i=0;i<7;i++)tel.box(0,2.786+i*.021,0,1-.014*i*i,.03,1-.014*i*i,scarlet);
 flush('War memorial and telephone box');
 // Church Street and St Illtud's
 function shop(f,W,name,col,base=0){
   let g=f.sub(0,0,0,base);
   g.box(W/2,1.55,.105,W-.18,2.98,.227,col,'wood');
   windows(g.sub(0,.17),W*.34,1.43,W*.51,1.72,4,2,cream);
   door(g.sub(0,.115),W*.781,col,.98,false,.13);
   label(g,W*.5,2.77,.261,W-.45,.508,name,col,white,'Georgia',true)
 }
 const shop1=F(-36.41,-5.37,3.121,-.39);
 gable(shop1,8.22,6.53,5.1,2.29,'lime');
 for(let u of [2.18,6.09]){windows(shop1,u,4.02,1.52,1.26,4,2);windows(shop1,u,1.43,1.64,1.52,4,3)}
 door(shop1,4.15,0x284444);
 label(shop1,4.1,2.716,.23,3.75,.56,'S T W F F',0x243637,white,'Georgia',false);
 let cafe=F(-44.62,-5.2,3.115,-.69);
 gable(cafe,10.94,10.21,5.58,2.16,'lime',0xfff5eb);
 shop(cafe,5.76,'CAFÉ VELO',0x2c4242);
 for(let u of [1.48,4.57,7.43,9.79])windows(cafe,u,4.13,1.37,1.6,3,4);
 door(cafe,6.84,0x244147);windows(cafe,9.18,1.46,1.87,1.57,4,4);
 chimney(cafe,.41,-5,7.34);
 let cw=F(-55.56,-4.91,2.99,-1.09);
 gable(cw,6.61,10.11,5.91,2.44,'lime',0xffe6bf);
 door(cw,1.62,0x33424b);windows(cw,4.42,1.47,1.92,1.72);for(let x of [1.6,4.49])windows(cw,x,4.32,1.44,1.59);
 const church=F(-161.38,18.85,-.275,-6.63);
 for(let [x,z,w,d,y,top] of [[0,0,34.5,8.3,4.76,3.85],[32.4,.19,19.6,12.72,7.24,4.88],[51.8,-2.33,10.65,11.29,5.84,3.97],[32.31,4.51,21.89,6.38,4.92,2.91],[18.2,4.28,5.79,6.21,3.24,2.49]]){
  let f=church.sub(x,z);gable(f,w,d,y,top,'stone',0xe5e1d6);
  for(let u=2.1;u<w;u+=4.63){
    windows(f,u,y*.53,1.14,2.16,2,2,cream,true);arch(f,u,y*.53+1.07,1.16,.173,.64,cream,'walk',14,.15);
    f.box(u-1.88,1.52,.268,.67,4.16,.71,white,'stone')
  }
  if(x>51){
   let front=f.sub(w,0,-R);
   windows(front,5.65,3.61,2.83,3.26,4,3,cream,true);
   arch(front,5.65,5.13,2.81,.16,1.54,cream,'walk',18,.22);
   for(let u of [1.02,10.12])front.box(u,2.76,.33,.96,6.54,.97,white,'stone')
  }
 }
 const tower=church.sub(32.71,-.92);
 tower.box(0,8.12,0,7.24,18.24,7.28,0xf0ebe3,'stone');tower.block(0,0,7.24,7.28);
 for(let i=0;i<4;i++){
  let f=tower.sub(0,0,i*R);
  f.box(0,16.84,3.64,7.52,.24,.31,grey,'walk');
  for(let j=-3;j<=3;j++)f.box(1.1*j,17.66,3.39,.63,.94,.59,cream,'stone');
  for(let x of [-.514,.514]){f.box(x,14.47,3.65,.62,1.72,.097,black);arch(f,x,15.28,.68,3.76,.47,cream)}
  f.box(2.35,10.58,3.65,.21,1.08,.048,black)
 }
 wall(data.yard.slice(0,5),1.12);wall([[-100.5,-2.89],...data.yard.slice(5)],1.09);
 for(let j=0;j<65;j++){
   let x=-157+rand()*54,z=16+rand()*16;if(z<21&&x<-116||x<-152&&z>23)continue;
   let f=F(x,z,-.27+rand()*.1);f.box(0,.39,0,.54+rand()*.32,.8+rand()*.47,.149,0x9f9b91,'walk');f.block(0,0,.65,.18)
 }
 for(let p of [[[-91,1],[-86,9],[-81,18],[-76,17],[-67,15],[-52,11],[-42,8],[-30,3],[-19,-1]],[[-89,25],[-68,21],[-48,16],[-35,12]],[[-23,-16],[-26,-21],[-33,-32],[-37,-41],[-42,-49]],[[-43,-38],[-48,-43]],[[-22.7,-15.4],[-21,-22],[-10,-26]],[[3,-9],[10,-11],[16,-14],[19,-15]]])wall(p,1.27);
 flush('Church Street');
 const specials=new Set([639195507,638603813,639195510,639342965,639207138,639326551,639326553,639326554]);
 function generic([id,name,path,top]){
   if(id<0||specials.has(id))return;
   let p=path.slice(0,-1),N=p.length;if(N<3)return;
   let x=p.reduce((s,t)=>s+t[0],0)/N,z=p.reduce((s,t)=>s+t[1],0)/N,y=h(x,z);
   let near=id==639195504||id==639195505||x<65&&x>-116&&z>-63&&z<36;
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
   if(id==639195504){a=-.331;l=min(...p.map(d));r=max(...p.map(d));mid=(r+l)/2;eave=7.81;rise=3.69}
   const roofHeight=v=>eave+rise*(1-abs(d(v)-mid)/((r-l)*.5));
   let k=rand()<.39?'stone':rand()<.14?'brickwall':'lime';
   if(id==639195509)k='stone';if(id==639326555||id==639342983)k='lime';
   let tint=k=='lime'?[0xffeedf,0xf3e5d1,0xf8f5f0,0xffe4b6,0xe2e8e8,0xf4e7db][floor(rand()*6)]:k=='brickwall'?0xe59a79:white;
   if(id==639195504){k='lime';tint=0xf4e8da}
   if(keys){k='stone';tint=0xf6f3ec}
   if([639206543,639206544,639206540,639206541,639206542,639195507,639342983].includes(id)){k='lime';tint=id==639206540?0xffefc2:0xf6f3ed}
   const corners=[];
   for(let j=0;j<N;j++){
     let q=p[j],t=p[(j+1)%N],v=d(q)-mid,w=d(t)-mid;
     corners.push(q);if(v*w<0)corners.push([q[0]+(t[0]-q[0])*v/(v-w),q[1]+(t[1]-q[1])*v/(v-w)])
   }
   for(let j=0;j<corners.length;j++){
     let q=corners[j],t=corners[(j+1)%corners.length],s=hypot(q[0]-t[0],q[1]-t[1]);
     quad(k,tint,[q[0],y-2.6,q[1]],[t[0],y-2.6,t[1]],[t[0],roofHeight(t),t[1]],[q[0],roofHeight(q),q[1]],s,eave-y+2.6,.49,.96)
   }
   for(let side of [1,-1]){
    let pts=corners.filter(t=>(d(t)-mid)*side>-.00001);
    if(pts.length<3)continue;
    let faces=T.ShapeUtils.triangulateShape(pts.map(([u,v])=>new T.Vector2(u,v)),[]);
    for(let vs of faces)for(let j of vs){let t=pts[j];emit(batch('slate'),[t[0],roofHeight(t),t[1]],colour(id==639195509?0xab775f:0xbac1cd),.95,us(t)/4.6,-abs(d(t)-mid)/4.2)}
   }
   for(let j=0;j<N;j++){
     let [u,v]=p[j],[X,Z]=p[(j+1)%N],W=hypot(X-u,Z-v);if(W<3.35)continue;
     const f=F(u,v,atan2(Z-v,X-u));
     let e=eave-f.y;
     if(abs(d([u,v])-d([X,Z]))<.2)f.box(W/2,e-.025,.054,W,.138,.154,iron);
     if(!near&&hypot(x+31,z)>120)continue;
     // The former Cross Keys terrace wraps round the acute corner.
     if(keys&&X<43&&u<43&&Z>v){
      f.box(W/2,e-.21,.053,W,.22,.17,cream,'walk');
      f.box(W/2,2.86,.053,W,.146,.185,cream,'walk');
      f.box(W/2,1.43,.027,W,2.8,.066,0xba6147,'lime');
      f.post(.08,-.28,.136,.057,e+.19);
      for(let x of [W*.25,W*.75]){
       for(let y of [e-1.2,e-3.53]){
        windows(f,x,y,1.04,1.46,2,2);
        f.box(x,y+.82,.127,1.33,.17,.24,cream,'walk')
       }
       if(x>W*.5)door(f,x,0x522d27,.94);
       else windows(f,x,1.51,1.17,1.49,2,2)
      }
      continue
     }
     if(id==639206544&&u>35&&Z<v){
      f.box(W/2,.41,.026,W,.64,.08,0x464544);
      f.post(.13,0,.14,.061,e);
      for(let i=0;i<3;i++){
       let q=W*(i+.5)/3;
       windows(f,q,e-1.14,1.19,1.41,2,3);
       if(i==1&&W>8)door(f,q,0x2c4344,1.09);
       else windows(f,q,1.54,1.48,1.49,3,2)
      }
      if(W>8)label(f,W-1.8,2.77,.08,2.35,.41,'COLHUGH STREET',white,iron,'sans-serif');
      continue
     }
     if(id==639206543&&u>39&&Z<v){
      shop(f,W,'HOWELL INSURANCE',0x263f4c);
      continue
     }
     let n=max(1,floor(W/2.83)),doors=j%2==0&&n>1;
     for(let i=0;i<n;i++){
       let b=(i+.5)*W/n;
       if(near){
        if(doors&&i==floor(n/2)&&W>4.3)door(f,b,[0x294036,0x492e29,0x353942][id%3]);
        else windows(f,b,f.base(b)+1.49,1.37,1.36,3,3,id%3?white:iron);
        if(id==639195504)windows(f,b,e-3.78,1.15,1.39,2,2);
        if(e-f.base(b)>4.1)windows(f,b,e-.99,1.15,1.27,3,3)
       }else for(let m of [1.4,e-1.18])f.box(b,m,.044,1.17,1.28,.082,0x30373b)
     }
     if(near)f.post(.16,-.52,.114,.061,max(e+.5,1.2))
   }
   if(maxlen>6&&near&&!keys&&id!=639195504){
    let toppt=corners.filter(v=>abs(d(v)-mid)<.02)[0];if(toppt)chimney(F(...toppt,a),0,0,high-.38,.91,2)
   }
 }
 for(let [i,item] of data.houses.entries()){generic(item);if(i%15==0)flush('Surroundings')}
 for(let [x,z] of [[42,-19.1],[43.82,-10.44],[45.66,-1.72]])chimney(F(x,z,1.39),0,0,8.82,.83,2);
 flush('Houses');
 // Leaf clusters on crossed cut-out planes, with individual branching stems.
 const lc=document.createElement('canvas');lc.width=lc.height=512;
 const ctx=lc.getContext('2d');
 for(let i=0;i<2300;i++){
  const a=rand()*6.28,r=sqrt(rand())*(191+28*sin(8*a)),x=255+cos(a)*r,y=250+sin(a)*r;
  ctx.fillStyle=['#608632','#668440','#abbb60','#8aaf48','#567c37','#7c9a36','#bed660'][floor(rand()*7)];
  ctx.beginPath();ctx.ellipse(x,y,5+rand()*7,8+rand()*12,6.28*rand(),0,6.29);ctx.fill()
 }
 const leaves=new T.CanvasTexture(lc);leaves.colorSpace=T.SRGBColorSpace;
 mats.leaf=new T.MeshLambertMaterial({map:leaves,alphaTest:.45,vertexColors:true,side:T.DoubleSide});scales.leaf=1;
 function tree(x,z,height){
  let f=F(x,z),r=height*.295,shade=rand()>.5?0xabc195:0xeaebc8;
  f.block(0,0,.36,.36);
  f.post(0,-.18,0,height*.028,height*.73,0x77583f,.095,8,'wood');
  for(let i=0;i<31;i++){
    let a=i*2.4,d=sqrt(rand())*r,b=height*(.49+.42*rand())-.28*d,s=r*(.63+rand()*.41);
    const q=f.sub(cos(a)*d,sin(a)*d,rand()*P);
    if(i<7){let m=f.sub(0,0,a);quad('wood',0x615345,m.pt(-.16,height*.27,0),m.pt(.15,height*.27,0),m.pt(d+.046,b,0),m.pt(d-.046,b,0),.27,b*.71)}
    let v=(u,l)=>q.pt(u*s,b+l*s,l*s*(rand()-.5));
    quad('leaf',shade,v(-.64,-.58),v(.64,-.58),v(.64,.58),v(-.64,.58),1,1,.52,1.16)
  }
 }
 for(let p of data.trees)tree(...p);
 for(let p of [[-25,-28,8],[-35,-44,7],[-48,-39,5.4],[6,-22,8],[-88,12,7],[-113,19,8],[-61,15,6],[-29,19,7],[12,6,5.7],[17,4,5.4],[-19.6,48.5,10.5],[11.8,32,8.4],[15.65,42,10],[16,61.51,9.73],[-31,62,7.65],[-10,-34,9]])tree(...p);
 flush('Gardens');
 for(let [x,z] of [[-53,-12.4],[-18,-11.9],[6.5,-3.22],[18,-7.06],[-74,-3.4],[-40.2,-32.1],[-46.6,-15.2]]){
  const f=F(x,z);f.block(0,0,.17,.17);f.post(0,.03,0,.094,.91,iron,.068);f.post(0,.76,0,.082,.073,0xece4d4);f.post(0,.88,0,.079,.087,iron,.033)
 }
 for(let [x,z] of [[-36.36,-16.11],[-31.58,-14.84],[4.8,-1.7],[-86,-2.13]]){
  const f=F(x,z);f.block(0,0,.61,.61);f.post(0,0,0,.31,1.02,0x263430);f.post(0,1.02,0,.346,.11,0x1e2725,.29);
  for(let y of [.18,.76])f.post(0,y,0,.319,.03,0xb29b5f)
 }
 for(let [x,z] of [[-44,-29],[-53.2,-12],[-32.1,-6.78],[-18.29,-3.97],[-1.94,-1.63],[2.99,-9.09],[-79.7,-8.73]]){
  const f=F(x,z);f.block(0,0,.22,.22);f.post(0,0,0,.107,.83);f.post(0,.8,0,.067,3.74,iron,.043);
  f.post(0,4.48,0,.109,.53,0xfce4b5,.225,6);f.post(0,5,0,.286,.23,iron,.037,6);
  for(let s of [-1,1])f.box(s*.16,4.76,0,.034,.49,.044,iron)
 }
 function mark(f,u,w,l,d){
  let v=f.base(u,w);
  f.box(u,v+.019,w,l,.019,d,0xe9e8dd)
 }
 for(let [x,z,a] of [[-26,-14.47,-.523],[7.98,-2.41,.13],[-9.72,-2.26,.55]]){
  let f=F(x,z,a);for(let i=0;i<4;i++)for(let j=0;j<2;j++)mark(f,-1.23+i*.71,j*.265,.47,.105)
 }
  // Place road paint on the local slope, including parking bays and junction hatching.
 const chalk=0xdad9cd,yellow=0xe9c454;
 function stripe(f,x,z,u,v,width=.089,col=chalk){
  const len=hypot(u-x,v-z),n=Math.ceil(len/.66),dx=(z-v)*width/(2*len),dz=(u-x)*width/(2*len);
  function edge(i,s){
   let X=x+(u-x)*i/n+s*dx,Z=z+(v-z)*i/n+s*dz;
   return f.pt(X,f.base(X,Z)+.026,Z)
  }
  for(let i=0;i<n;i++)quad('solid',col,edge(i,1),edge(i+1,1),edge(i+1,-1),edge(i,-1),.6,width)
 }
 function hatch(f,w,d,col=chalk){
  for(let a=.15;a<w+d;a+=.54)stripe(f,max(0,a-d),min(a,d),min(w,a),max(0,a-w),.095,col)
 }
 // Split the long Old Surgery ridge from its low back wing.
 const surgery=F(25.06,6.29,2.806,1.73);
 gable(surgery,19.53,5.7,4.75,2.11,'lime',0xf8f3e5);
 for(let u of [1.59,4.56,7.62,11.13,14.04,17.82]){
  windows(surgery,u,3.66,1.16,1.31,2,3);
  if(u==4.56||u==14.04)door(surgery,u,0x304638);
  else windows(surgery,u,1.36,1.44,1.3,3,2)
 }
 for(let u of [1.11,10.22,18.33])chimney(surgery,u,-2.84,6.58,.84,2);
 const surgeryEnd=surgery.sub(19.53,0,-R);
 windows(surgeryEnd,2.85,3.5,1.25,1.28,2,3);
 const surgeryRear=surgery.sub(19.53,-5.7,P);
 for(let u of [1.87,5.83,9.62,13.91,17.52])windows(surgeryRear,u,3.57,1.15,1.27,2,3);
 let extension=surgeryRear.sub(0,5.78);
 extension.box(4.28,1.1,-2.89,8.56,3.6,5.78,white,'lime');
 extension.box(4.28,2.96,-2.89,8.8,.23,6,0x42444a);
 for(let u of [2.11,6.55])windows(extension,u,1.36,1.26,1.23,2,2);
 // The high roof to the west follows the ridge in the DSM.
 const west=F(-17.3,47.75,-.906,1.09);
 gable(west,19.76,8.26,5.73,2.39,'stone',0xe4e1da,0x90969c);
 for(let x of [1.75,4.98,8.27,11.54,14.82,18.07]){
  windows(west,x,4.12,1.35,1.4,2,2);
  if(x==8.27||x==18.07)door(west,x,0x354641);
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
 wc.box(4.86,1.24,-2.325,9.72,3.36,4.65,0xe1dbcc,'stone');
 wc.box(4.86,2.97,-2.325,10.13,.19,5.18,0x444648);
 wc.box(4.86,2.8,-2.325,10.08,.17,5.12,0xafa995,'walk');
 for(let u of [1.17,4.84,8.52]){
  door(wc,u,0x284849,1.05);
  for(let v of [2.46,2.56,2.66])wc.box(u,v,.03,1.12,.052,.095,iron);
  wc.box(u,1.55,.219,.27,.28,.035,0x25578b)
 }
 for(let u of [.14,3.02,6.62,9.58])wc.box(u,1.41,.078,.24,2.85,.28,cream,'walk');
 label(wc.sub(0,-4.65,R),2.35,2.17,.08,2.5,.82,'TOILEDAU  |  TOILETS',0x204b67,white,'sans-serif');
 wall([[6.85,16.35],[6.12,11],[7.38,7.12],[10.7,3.48],[16.67,.43],[19.58,.2],[23.21,4.4],[24.53,6.23]],1.33);
 wall([[7.87,16.9],[9.7,24.8]],1.88);
 // The spaces at the hall are separate from the 48 public bays.
 function row(x,z,a,n,spacing,depth=4.72,paint=chalk){
  let f=F(x,z,a);
  for(let i=0;i<=n;i++)stripe(f,i*spacing,0,i*spacing,depth,.091,paint);
  stripe(f,0,0,n*spacing,0,.093,paint);
  return f
 }
 let reserved=row(-16.15,13.7,-.33,6,2.64,4.52);
 // One small repeated stencil texture shared by the reserved bays.
 label(reserved,0,0,0,1.61,1.17,'TOWN|HALL|ONLY',null,chalk,'sans-serif',false);
 let stencil='sign'+(count-1);delete batches[stencil];
 for(let j=0;j<6;j++){
  let p=(a,b)=>reserved.pt(a+j*2.64,reserved.base(a+j*2.64,b)+.031,b);
  quad(stencil,white,p(.515,2.35),p(2.125,2.35),p(2.125,1.18),p(.515,1.18),1,1)
 }
 const southRow=row(19.35,61.52,2.801,16,2.48);
 const edgeRow=row(-25.03,66.93,-1.47,6,2.47);
 const longRow=row(-15.74,49.41,-.913,8,2.45);
 const eastRow=row(13.95,39.32,1.32,7,2.43);
 const accessRow=row(-4.54,32.91,3.823,3,3.12,4.61,yellow);
 hatch(accessRow.sub(2.64,0),.96,4.61,yellow);
 hatch(accessRow.sub(5.76,0),.96,4.61,yellow);
 for(let i=0;i<3;i++){
  let f=accessRow.sub(1.56+i*3.12,2.66);
  for(let k=0;k<13;k++){
   let a=-1.1+4.82*k/13,b=a+4.82/13;
   stripe(f,.44*cos(a),.44*sin(a),.44*cos(b),.44*sin(b),.1,yellow)
  }
  stripe(f,-.12,-.72,-.08,0,.12,yellow);stripe(f,-.1,0,.45,0,.11,yellow);stripe(f,.43,0,.66,.44,.11,yellow);
  stripe(f,-.14,-.88,-.14,-.67,.21,yellow)
 }
 const centreRow=row(-3.07,52.26,-.323,4,2.45);
 const innerRow=row(6.22,49.1,2.819,4,2.45);
 for(let [x,z,a] of [[-7.4,47.6,.61],[9,41,-.33],[1.3,59,1.23]]){
  let f=F(x,z,a);
  stripe(f,0,1.6,0,-1.6,.14);for(let i of [-1,1])stripe(f,0,-1.62,.36*i,-.58,.114)
 }
 for(let i of [6,7]){
  let f=longRow.sub(2.45*(i+.5),0),b=f.base(0,0);
  f.post(0,b,-.14,.099,.85,iron);f.box(0,b+1.04,-.14,.32,.6,.31,0x304044);
  f.box(0,b+1.21,.023,.26,.11,.04,0x67ac96);f.block(0,-.14,.33,.35);
  for(let u of [-1.08,1.08])stripe(f,u,.07,u,4.62,.132,0x68996b)
 }
 for(let [x,z,a] of [[-11.2,27.26,3.79],[-24.73,63,-1.47],[14.99,43.5,1.31],[2,68.48,2.8]]){
  let f=F(x,z,a);f.post(0,0,0,.092,5.43,0x4e5550,.055);f.box(0,5.4,.33,.32,.12,.82,0x444945);f.box(0,5.32,.43,.25,.054,.53,white);f.block(0,0,.2,.2)
 }
 // Retaining walls, gates and the tree line along the car park.
 for(let [x,z,a,n] of [[-26.22,77.96,-1.47,14],[19.92,61.34,2.805,21],[10.71,26.35,1.311,16]]){
  let f=F(x,z,a);
  for(let i=0;i<n;i++){
   let t=i*2.12,b=f.base(t);
   f.post(t,b+.75,0,.039,1.07,iron,.039,5);
   if(i)for(let v of [1.34,1.71])f.box(t-1.06,v+(b+f.base(t-2.12))*.5,0,2.14,.049,.052,iron)
  }
 }
 for(let [x,z,a] of [[13.83,39.74,1.31],[3.9,26.98,1.32],[-15.05,49.46,-.91],[-25.01,68.18,-1.48]]){
  const f=F(x,z,a);
  f.post(0,0,0,.26,.93,0x1e3432);f.post(0,.93,0,.29,.12,0x1c2d2b,.21);
  f.block(0,0,.49,.49)
 }
 let parking=F(1.84,16.49,2.68);
 parking.post(0,0,0,.052,2.93,grey);parking.box(0,2.44,0,.83,.94,.08,white);
 label(parking,0,2.44,.052,.76,.86,'P',0x22558b,white,'sans-serif',false);
 flush('Town Hall car park');
 // Stationary cars give the rows scale. Wheel contacts follow the local road plane.
 function parked(row,slot,pitch,col,reverse=false){
  const o=row.sub((slot+.5)*pitch,2.36,reverse?P:0),f=F(o.x,o.z,o.a);
  const ax=(f.base(1)-f.base(-1))/2,az=(f.base(0,1.4)-f.base(0,-1.4))/2.8;
  const point=(u,v,w)=>f.pt(u,v+u*ax+w*az,w);
  // Height, half-width, front and rear extents of each horizontal ring.
  let rings=[[.16,.77,1.96,-1.94],[.37,.87,2.1,-2.03],[.68,.88,2.04,-2.04],[.81,.85,1.79,-2],[.9,.82,.96,-1.94],[1.4,.68,.19,-1.45],[1.46,.61,.08,-1.29]];
  function ring([y,b,a,d]){
   return [[-b+.16,a],[b-.16,a],[b,a-.21],[b,d+.22],[b-.16,d],[-b+.16,d],[-b,d+.22],[-b,a-.21]].map(([x,z])=>point(x,y,z))
  }
  let last=ring(rings[0]);
  for(let i=1;i<rings.length;i++){
   let next=ring(rings[i]);
   for(let j=0;j<8;j++){
    let k=(j+1)%8,glass=i==5;
    quad(glass?'glass':'solid',glass?0x213239:i==1?0x292a2c:col,last[j],last[k],next[k],next[j],1,1,.68,1)
   }
   last=next
  }
  for(let j=0;j<8;j++)tri('solid',col,last[j],last[(j+1)%8],point(0,1.49,-.59),1,1);
  for(let s of [-1,1]){
   for(let z of [-1.36,1.32]){
    function tyre(a,r,b){return point(b*s,.324+r*cos(a),z+r*sin(a))}
    for(let j=0;j<12;j++){
     let a=j*P/6,b=a+P/6;
     quad('solid',0x141417,tyre(a,.322,.9),tyre(b,.322,.9),tyre(b,.322,.64),tyre(a,.322,.64),.15,.24);
     quad('solid',0x1c1d1f,tyre(a,.322,.9),tyre(b,.322,.9),tyre(b,.21,.914),tyre(a,.21,.914),.15,.11);
     tri('solid',j%2?0xabaeb1:0x4c5154,tyre(a,.21,.914),tyre(b,.21,.914),tyre(a,0,.921),.09,.21)
    }
   }
   for(let [x,y,z,w,l,d,c] of [[.58,.61,2.047,.33,.13,.094,0xd9dee1],[.56,.65,-2.025,.31,.19,.094,0xb72518],[.912,.983,.58,.21,.11,.17,col],[0,.43,2.091,.86,.22,.031,iron],[0,.43,2.115,.47,.117,.03,white],[0,.48,-2.057,.49,.122,.03,yellow]]){
    if(s==1||x)f.box(s*x,y+ax*x*s+az*z,z,w,l,d,c)
   }
   quad('solid',iron,point(s*.832,.89,-.55),point(s*.832,.89,-.44),point(s*.69,1.42,-.44),point(s*.69,1.42,-.55),.11,.6)
  }
  f.block(0,0,1.8,4.13)
 }
 parked(reserved,0,2.64,0x727e89);
 parked(southRow,3,2.48,0x923128,true);parked(southRow,8,2.48,0xd8d6ce);parked(southRow,12,2.48,0x354452,true);
 parked(centreRow,1,2.45,0x903733);parked(centreRow,3,2.45,0xced4d7,true);
 parked(innerRow,0,2.45,0x293849);parked(longRow,2,2.45,0xb2b7ba);parked(longRow,4,2.45,0xe2e2db,true);
 parked(edgeRow,1,2.47,0x496374);parked(eastRow,5,2.43,0x525153);
 flush('Parked cars');
 // The upper bend and the turn behind Island House.
 wall([[27,-8.9],[25.59,-9.74],[24.4,-8.44],[24.98,-5.22],[27.87,-2.2]],.88,.34);
 wall([[42.76,2.87],[43.5,8.72],[46.74,7.96],[47.32,6.77]],.88,.35);
 wall([[44.24,14.02],[45.41,20.2],[45.6,22.02]],.98,.29);
 wall([[44.85,25.31],[46.7,35.57],[48.94,37.4]],.83,.29);
 wall([[34.47,28.6],[37.22,31.9],[38.53,38.9],[36.04,43.22],[32.23,44.69]],1.34);
 const humpSign=F(35.59,-6.5,2.91);
 humpSign.post(0,0,0,.051,3.31,grey);humpSign.block(0,0,.14,.14);
 humpSign.box(0,2.49,0,.72,.64,.046,iron);
 label(humpSign,0,2.49,.027,.69,.6,'Twmpathau|am ½ milltir|Humps|for ½ mile',white,black,'sans-serif',false);
 for(let [r,c,z] of [[.427,0xba2520,0],[.292,white,.012]]){
  let p=(u,v)=>humpSign.pt(u,3.2+v,z);
  tri('solid',c,p(-r,-.79*r),p(r,-.79*r),p(0,.93*r),2*r,1.7*r)
 }
 humpSign.box(0,3.077,.029,.33,.103,.038,black);
 for(let [x,z,a] of [[39.19,-1.79,-.20],[40.9,30.24,-.105]]){
  const f=F(x,z,a);
  function v(u,w,offset=0){return f.pt(u,f.base(u,w)+.014+.093*max(0,1-w*w/1.96)+offset,w)}
  for(let i=-7;i<7;i++){
   let w=i/5;
   quad('road',0xc4c2bf,v(-2.11,w+.2),v(2.11,w+.2),v(2.11,w),v(-2.11,w),4.22,.2)
  }
  for(let s of [-1,1]){
   let u=s*1.03;
   tri('solid',chalk,v(u-.42,s*1.13,.021),v(u+.42,s*1.13,.021),v(u,s*.16,.021),.84,.9)
  }
 }
 for(let [x,z,a,n] of [[35.59,-15.9,-.21,5],[44.59,11.61,1.33,4],[38,22.8,-1.3,4],[15.96,-6.09,-.46,5]]){
  let f=F(x,z,a);
  for(let i=0;i<n;i++)for(let j of [0,.23])stripe(f,i*.79-n*.395,j,i*.79-n*.395+.52,j,.105)
 }
 hatch(F(14.62,-4.54,.352),4.3,2.4);

 flush('Colhugh Street');

 for(let j=0;j<30;j++){let f=F(-30-j*1.84,-10.7+j*.168,-.1);if(j%3==0)mark(f,0,0,1.18,.086)}
 // Cast-iron drain covers and flower troughs along the kerbs.
 for(let [x,z,a] of [[-12,-3.83,.24],[-19,-10.6,.4],[-38,-8.24,-.06],[-57,-8.02,-.09],[5,-7.73,-.12],[-29,-14.6,-1.91],[-32,-27.3,-2.14]]){
  let f=F(x,z,a);f.box(0,.018,0,.57,.025,.39,0x464742);
  for(let j=-4;j<=4;j++)f.box(j*.058,.034,0,.029,.014,.32,0x161918)
 }
 for(let [x,z,a] of [[-48,-6.1,0],[-16.7,-11.13,.34],[-35.6,-6.12,0],[-42.9,-6.06,0],[-7.53,-8.35,0],[-51.8,-16.2,-1.24],[-19.2,-4.39,.12]]){
  let f=F(x,z,a);f.block(0,0,1.07,.39);f.box(0,.34,0,1.07,.49,.41,0x69442b,'wood');
  for(let y of [.15,.52])f.box(0,y,0,1.1,.045,.437,iron);
  for(let j=0;j<55;j++){
   let u=rand()-.5,v=rand()*.4-.2,l=.09+rand()*.2;
   f.post(u,.54,v,.031,l,0x435d21,.061,4);
   f.post(u,.54+l,v,.062,.063,[0x7d9435,0xad2248,0xf6e8d9,0xb61935,0x628a2c][j%5],.043,5)
  }
 }
 const way=F(-46.8,-14.57,-.11);
 way.post(0,.08,0,.048,3.02);way.block(0,0,.09,.09);
 for(let [i,n] of ['Church Street','Wine Street','Town Hall'].entries()){
   let f=way.sub(0,0,[-.08,1.21,3.09][i]);f.box( .67,2.92-i*.26,0,1.34,.228,.066,0x242729);
   for(let d of [0,P])label(f.sub(.67,0,d),0,2.92-i*.26,.036,1.32,.22,n,0x232523,white,'Georgia',true)
 }
 flush('Street details');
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
 // Offline hemisphere sampling adds contact shading to static geometry.
 const meshes=scene.children.filter(m=>m.isMesh&&m.geometry.attributes.color);
 if(light&&meshes.reduce((s,m)=>s+m.geometry.attributes.color.count,0)===light.length){
  let j=0;
  for(let m of meshes){
   const c=m.geometry.attributes.color.array;
   for(let i=0;i<c.length;i+=3){let a=light[j++]/255;c[i]*=a;c[i+1]*=a;c[i+2]*=a}
  }
 }
 return {h,allowed,data}
}
