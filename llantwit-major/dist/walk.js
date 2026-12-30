import * as T from './three.js';
import {createTown} from './world.js';
const $=s=>document.getElementById(s),view=$('view'),plan=$('plan'),routes=$('routes'),help=$('help');
const {cos,sin,abs,hypot,PI,min,max,atan2}=Math,clamp=(x,a,b)=>min(b,max(a,x));
const mobile=matchMedia('(pointer:coarse)').matches;
const points=[['The Square',-26.8,-10.88,-45,-24.75,.046],['Town Hall',14,-9,0,2,.18],['Old Swan Inn',-13.75,-5.71,-4,-10,.19],['Church Street',-63,-8,-93,-6.5,.05],['St Illtud’s',-110,14,-128,6,.24],['Town Hall car park',1,30,-2,54,.01],['Colhugh Street',34.9,-18.55,39.6,2,.083]];
let x,z,yaw,pitch,town,y=0,drag=null,joy=null,ax=0,ay=0,move=0,step=0,edgeTimer,dirty=true;
let renderer,clock=performance.now(),sun,scene,cam,shadowX=-33,shadowZ=-7;
const keys=new Set();
const active=()=>help.open||routes.open;
function clear(){keys.clear();drag=joy=null;ax=ay=0;$('stick').style.transform=''}
function jump(i){
 let [n,X,Z,t,u,p]=points[i];x=X;z=Z;yaw=atan2(t-x,z-u);pitch=p;y=town.h(x,z)+1.71;step=0;dirty=true;clear();routes.close();view.focus({preventScroll:true})
}
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?77:65;cam.updateProjectionMatrix();
 renderer.setPixelRatio(min(devicePixelRatio,mobile?1.35:1.6,Math.sqrt(2350000/innerWidth/innerHeight)));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true
}
function location(){
 const name=x>32&&z>-19.4?'Colhugh Street':z>17&&x<22&&x>-32&&z>13-.85*x&&x>Math.max(-26,-5-(z-19)*.83)?'Town Hall car park':
 x>14&&z<-5?'East Street':x<-99&&z>-6?'St Illtud’s':x<-94&&z<-8?'College Street':x<-87&&z>0&&z<18?'Churchyard':z>17&&x<-10||z>-.32*x-4.4&&x<-11&&x>-88?'Burial Lane':x<-53?'Church Street':z<-32&&x<0?'Wine Street':z>6?'Town Hall':x>9&&x<14.6&&z<6?'Town Hall':x>14?'East Street':'The Square';
 if($('here').textContent!=name)$('here').textContent=name;
 let c=$('compass').getContext('2d');c.clearRect(0,0,480,96);c.font='600 23px system-ui';c.textAlign='center';c.fillStyle='white';
 const deg=(yaw*180/PI%360+360)%360;
 for(let i=-10;i<46;i++){
  let d=i*10-deg;c.globalAlpha=clamp((60-abs(d))/26,0,.94);
  if(i%9==0)c.fillText(['N','E','S','W'][((i/9)%4+4)%4],240+d*4,28);
  c.fillRect(239+d*4,41,2,i%9==0?19:10)
 }
 c.globalAlpha=1;c.fillStyle='#ffda93';c.beginPath();c.moveTo(240,54);c.lineTo(232,69);c.lineTo(248,69);c.fill()
}
const mapX=x=>(x+166)*6.65,mapY=z=>(z+56)*6.65;
function showMap(){
 if(routes.open){routes.close();return}
 clear();help.close();routes.showModal();
 let c=plan.getContext('2d');c.fillStyle='#273d3c';c.fillRect(0,0,plan.width,plan.height);
 let X=mapX,Y=mapY;
 function path(p,fill,stroke,w){c.beginPath();for(let [x,z] of p)c.lineTo(X(x),Y(z));if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
 c.lineJoin=c.lineCap='round';path(town.data.yard,'#375649');
 for(let area of ['car','apron','island'])path(town.data[area],'#849690');
 for(let p of town.data.lines)path(p[1],null,'#99a7a0',p[2]*13);
 for(let b of town.data.houses)path(b[2],'#506966','#738884',1.5);
 c.textAlign='center';c.font='25px system-ui';c.fillStyle='#f0eee5';
 for(let [n,u,v] of [['Church Street',-73,-15],['Burial Lane',-51,25],['Town Hall',-7,15],['The Square',-30,-24],['Wine Street',-50,-44],['St Illtud’s',-128,26],['East Street',16,-27],['Colhugh Street',40,33],['Car park',-6,54]]){c.fillText(n,X(u),Y(v))}
 for(let [i,[n,u,v]] of points.entries()){
  c.beginPath();c.arc(X(u),Y(v),20,0,PI*2);c.fillStyle='#f8cd8a';c.fill();c.fillStyle='#162626';c.font='bold 24px system-ui';c.fillText(i+1,X(u),Y(v)+8)
 }
 c.save();c.translate(X(x),Y(z));c.rotate(yaw);c.strokeStyle='#123d48';c.lineWidth=5;c.fillStyle='white';c.beginPath();c.moveTo(0,-24);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();c.stroke();c.fill();c.restore()
}
function interact(){$('tips').classList.add('gone');$('touch').style.opacity=0;dirty=true}
function inputs(){
 $('mapButton').onclick=showMap;
 $('info').onclick=()=>{clear();routes.close();help.showModal()};
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
 if(!document.fullscreenEnabled)$('full').style.display='none';
 for(let d of [routes,help]){d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{let r=d.getBoundingClientRect();if(e.target==d&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))d.close()};d.onclose=()=>{clear();dirty=true}}
 for(let [i,p] of points.entries()){
   let b=document.createElement('button');b.className='chip';b.innerHTML='<b>'+(i+1)+'</b> '+p[0];b.onclick=()=>jump(i);$('dest').append(b)
 }
 plan.onclick=e=>{let r=plan.getBoundingClientRect();for(let [i,[n,u,v]] of points.entries())if(hypot(mapX(u)-(e.clientX-r.x)*plan.width/r.width,mapY(v)-(e.clientY-r.y)*plan.height/r.height)<47)jump(i)};
 window.onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  let k=e.key.toLowerCase();
  if(k=='m'&&!e.repeat){showMap();return}
  if(active())return;
  if(!e.repeat){
   if(k=='r')jump(0);
   if(k=='h')$('hud').classList.toggle('off');
   if(k=='?')$('info').click();
   if(k=='f')$('full').click();
  }
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){e.preventDefault();keys.add(k);interact()}
 };
 window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=clear;
 view.onpointerdown=e=>{if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};view.setPointerCapture(e.pointerId);interact()};
 view.onpointermove=e=>{
  if(e.pointerId!=drag?.id)return;
  let b=e.pointerType=='touch'?.005:.004;
  yaw-=(e.clientX-drag.x)*b;pitch=clamp(pitch-(e.clientY-drag.y)*b,-1.27,1.36);
  drag.x=e.clientX;drag.y=e.clientY;dirty=true
 };
 view.onlostpointercapture=()=>drag=null;
 const pad=$('joy');
 function steer(e){
  let r=pad.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5,l=max(.31,hypot(a,b));
  ax=a/l;ay=-b/l;$('stick').style.transform='translate('+ax*34+'px,'+(-ay*34)+'px)';interact()
 }
 pad.onpointerdown=e=>{joy=e.pointerId;pad.setPointerCapture(joy);steer(e)};
 pad.onpointermove=e=>{if(e.pointerId===joy)steer(e)};
 pad.onlostpointercapture=()=>{ax=ay=0;joy=null;$('stick').style.transform=''};
 window.onresize=resize
}
function frame(t){
 requestAnimationFrame(frame);
 let dt=clamp((t-clock)*.001,0,.099);clock=t;
 if(active()||document.hidden)return;
 let k=s=>+keys.has(s),turn=k('arrowright')-k('arrowleft');
 if(turn){yaw+=turn*dt*1.62;dirty=true}
 let u=k('w')-k('s')+k('arrowup')-k('arrowdown')+ay,v=k('d')-k('a')+ax;
 if(u||v){
  let speed=dt*(k('shift')?3.65:3.0)/max(1,hypot(u,v)),dx=(sin(yaw)*u+cos(yaw)*v)*speed,dz=(sin(yaw)*v-cos(yaw)*u)*speed;
  let n=Math.ceil(hypot(dx,dz)/.095),x0=x,z0=z;
  for(let i=0;i<n;i++){if(town.allowed(x+dx/n,z))x+=dx/n;if(town.allowed(x,z+dz/n))z+=dz/n}
  step+=hypot(x0-x,z0-z)*5.1;dirty=true;
  if(x==x0&&z==z0&&(x<-161.8||x>52.6||z<-51.6||z>40.8&&x>33||z>79.6||z>25.8&&x<-34||x>42&&z<-38.6)){
   $('edge').style.opacity=1;clearTimeout(edgeTimer);edgeTimer=setTimeout(()=>$('edge').style.opacity=0,1400)
  }
 }
 let target=town.h(x,z)+1.71;
 if(abs(y-target)>.002)dirty=true;
 if(!dirty)return;
 y+=(target-y)*min(1,dt*15);
 cam.position.set(x,y+.012*sin(step),z);cam.rotation.set(pitch,-yaw,0,'YXZ');location();
 if(hypot(x-shadowX,z-shadowZ)>22){shadowX=x;shadowZ=z;placeSun()}
 renderer.render(scene,cam);dirty=false
}
function placeSun(){
 sun.position.set(shadowX+41,70,shadowZ+26);sun.target.position.set(shadowX,0,shadowZ);renderer.shadowMap.needsUpdate=true
}
async function boot(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'});
 scene=new T.Scene();cam=new T.PerspectiveCamera(65,1,.059,275);
 resize();scene.fog=new T.FogExp2(0xd5e0e4,.0074);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 scene.add(new T.HemisphereLight(0xe4edff,0xe6ceba,1.59));
 sun=new T.DirectionalLight(0xffecd2,2.56);sun.castShadow=true;
 let s=mobile?2048:4096;sun.shadow.mapSize.set(s,s);
 Object.assign(sun.shadow.camera,{left:-54,right:54,top:54,bottom:-54,near:2,far:175});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00012;sun.shadow.normalBias=.037;
 scene.add(sun,sun.target);placeSun();
 let ready;const loaded=new Promise(r=>ready=r);
 T.DefaultLoadingManager.onLoad=()=>{dirty=true;renderer.shadowMap.needsUpdate=true;ready()};
 T.DefaultLoadingManager.onProgress=(url,m,n)=>$('status').textContent='Preparing the walk  ·  '+Math.round(m/n*100)+'%';
 town=await createTown(scene);
 await loaded;
 jump(0);inputs();frame(performance.now());$('load').style.opacity='0';$('load').style.pointerEvents='none';setTimeout(()=>$('load').remove(),650)
}
boot().catch(e=>{console.error(e);$('status').textContent=e.message.includes('WebGL')?'3D rendering needs WebGL 2. Enable hardware acceleration and reload.':'Unable to load the walk. '+e.message})
