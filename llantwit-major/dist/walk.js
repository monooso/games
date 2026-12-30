import * as T from './three.js';
import {createTown} from './world.js';
const $=s=>document.getElementById(s),view=$('view'),plan=$('plan'),routes=$('routes'),help=$('help');
const {cos,sin,abs,hypot,PI,min,max,atan2}=Math,clamp=(x,a,b)=>min(b,max(a,x));
const mobile=matchMedia('(pointer:coarse)').matches;
const points=[['The Square',-26.8,-10.88,-45,-24.75,.046],['Town Hall',14,-9,0,2,.18],['Old Swan Inn',-13.75,-5.71,-4,-10,.19],['Church Street',-63,-8,-93,-6.5,.05],['St Illtud’s',-110,14,-128,6,.24],['Town Hall car park',1,30,-2,54,.01],['Colhugh Street',34.9,-18.55,39.6,2,.083],['St Illtyd’s Court',14,115,0,99,.185],
 ['East Street',57.5,-36.96,80,-47,.115],['Boverton Road',231,-27,259,-33,.09],
 ['Library',408,19.2,416,29,.016],['Rugby club',390,82.5,406,75,.12]];
const shortcuts=new Map([['#court',7],['#east',8],['#boverton',9],['#library',10],['#rugby',11]]);
const shortcut=()=>shortcuts.get(window.location.hash.toLowerCase());
let x,z,yaw,pitch,town,y=0,drag=null,joy=null,ax=0,ay=0,move=0,step=0,edgeTimer,dirty=true;
let renderer,clock=performance.now(),scene,cam;
const keys=new Set();
const active=()=>help.open||routes.open;
function clear(){keys.clear();drag=joy=null;ax=ay=0;$('stick').style.transform=''}
function jump(i){
 let [n,X,Z,t,u,p]=points[i];x=X;z=Z;yaw=atan2(t-x,z-u);pitch=p;y=town.h(x,z)+1.71;step=0;dirty=true;clear();routes.close();view.focus({preventScroll:true})
}
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?77:65;cam.updateProjectionMatrix();
 renderer.setPixelRatio(min(1,Math.sqrt(2700000/innerWidth/innerHeight)));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true
}
function location(){
 const name=x>374&&z>58?'Rugby club':x>406&&z>17?'Library':x>382&&z>13?'Health centre':
 x>380&&x<411&&z<-5?'Le Pouliguen Way':x>283&&x<299&&z>-12?'Baron’s Close':
 x>136.66?'Boverton Road':x>92&&x<111&&z<-56?'Durell Street':x>58&&z<5?'East Street':
 x>43&&x<57&&z<-40?'Stag Lane':z>Math.max(60,69.87-.34*x)&&x>-29&&x<40?points[7][0]:x>32&&z>-19.4?'Colhugh Street':z>17&&x<22&&x>-32&&z>13-.85*x&&x>Math.max(-26,-5-(z-19)*.83)?'Town Hall car park':
 x>14&&z<-5?'East Street':x<-99&&z>-6?'St Illtud’s':x<-94&&z<-8?'College Street':x<-87&&z>0&&z<18?'Churchyard':z>17&&x<-10||z>-.32*x-4.4&&x<-11&&x>-88?'Burial Lane':x<-53?'Church Street':z<-32&&x<0?'Wine Street':z>6?'Town Hall':x>9&&x<14.6&&z<6?'Town Hall':x>14?'East Street':'The Square';
 if($('here').textContent!=name)$('here').textContent=name;
 let c=$('compass').getContext('2d');c.clearRect(0,0,480,96);c.font='bold 25px monospace';c.textAlign='center';c.fillStyle='white';
 const deg=(yaw*180/PI%360+360)%360;
 for(let i=-8;i<45;i++){
  let d=i*10-deg;c.globalAlpha=clamp((60-abs(d))/26,0,.94);
  if(i%9==0)c.fillText(['N','E','S','W'][((i/9)%4+4)%4],240+d*4,28);
  if(i%9==4||i%9==-5)c.fillText(['NE','SE','SW','NW'][((i-4)/9+4)%4],260+d*4,28);
  c.fillRect(239+d*4,41,2,i%9==0?19:10)
 }
 c.globalAlpha=1;c.fillStyle='#ffbc56';c.beginPath();c.moveTo(240,54);c.lineTo(232,69);c.lineTo(248,69);c.fill()
}
const areas=[[-166,-56,6.65,1260],[22,-82,5.1,746],[265,-56,6.65,1260]];
let left,topZ,scale;
const mapX=x=>(x-left)*scale,mapY=z=>(z-topZ)*scale;
function showMap(){
 if(routes.open){routes.close();return}
 clear();help.close();drawMap(x<53||x<60&&z>5?0:x<290?1:2);routes.showModal();routes.scrollTop=0
}
function drawMap(index){
 [left,topZ,scale,plan.height]=areas[index];
 for(let [i,b] of [...$('areas').children].entries())b.setAttribute('aria-pressed',i===index);
 let c=plan.getContext('2d');c.fillStyle='#000000';c.fillRect(0,0,plan.width,plan.height);
 let X=mapX,Y=mapY;
 function path(p,fill,stroke,w){c.beginPath();for(let [x,z] of p)c.lineTo(X(x),Y(z));if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
 c.lineJoin=c.lineCap='round';path(town.data.yard,'#071620');
 for(let area of ['car','apron','island','court'])path(town.data[area],'#1c2a32');
 for(let p of town.data.eastPaving)path(p,'#1c2a32');
 for(let p of town.data.lines)path(p[1],null,'#1c2a32',p[2]*scale*2);
 for(let p of town.data.kerb)path(p,null,'#739bb2',2);
 for(let b of town.data.houses)path(b[2],'#000','#aebfce',1.8);
 c.textAlign='center';c.font='bold 26px monospace';c.fillStyle='white';c.lineWidth=8;c.strokeStyle='black';
 const names=[[['Church Street',-73,-15],['Burial Lane',-51,25],['Town Hall',-7,15],['The Square',-30,-24],['Wine Street',-50,-44],['St Illtud’s',-128,26],['East Street',16,-27],['Colhugh Street',40,33],['Car park',-6,54],['St Illtyd’s Court',-14,99]],
 [['East Street',85,-27],['Durell Street',110,-69],['Boverton Road',182,-16],['Shops',249,-53],['Baron’s Close',274,3]],
 [['Boverton Road',331,-24],['Post Office',360,-35],['Library',435,31],['Clinic',396,44],['Rugby club',432,68],['Car park',388,102]]];
 for(let [n,u,v] of names[index]){c.strokeText(n,X(u),Y(v));c.fillText(n,X(u),Y(v))}
 for(let [i,[n,u,v]] of points.entries()){
  c.beginPath();c.arc(X(u),Y(v),25,0,PI*2);c.fillStyle='#ffbc56';c.fill();c.fillStyle='#162626';c.font='bold 31px monospace';c.fillText(i+1,X(u),Y(v)+10)
 }
 c.save();c.translate(X(x),Y(z));c.rotate(yaw);c.strokeStyle='black';c.lineWidth=6;c.fillStyle='#80e6ff';c.beginPath();c.moveTo(0,-24);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();c.stroke();c.fill();c.restore()
}
function interact(){$('tips').classList.add('gone');$('touch').style.opacity=0;dirty=true}
function inputs(){
 $('mapButton').onclick=showMap;
 for(let [i,b] of [...$('areas').children].entries())b.onclick=()=>drawMap(i);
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
 window.onhashchange=()=>{if(shortcut()!==undefined){help.close();jump(shortcut())}};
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
  if(x==x0&&z==z0&&(x<-161.8||x>462.7||z<-67.7||z<-51.6&&x<36||z>78.8&&x>42&&x<62||z>125.8||z>25.8&&z<56&&x<-34||
    x>430&&z<21||x>380&&z<-28.7||x>197&&x<208&&z<-49||x>286&&x<299&&z>-.4||x>56&&x<60&&z>35)){
   $('edge').style.opacity=1;clearTimeout(edgeTimer);edgeTimer=setTimeout(()=>$('edge').style.opacity=0,1400)
  }
 }
 let target=town.h(x,z)+1.71;
 if(abs(y-target)>.002)dirty=true;
 if(!dirty)return;
 y+=(target-y)*min(1,dt*15);
 cam.position.set(x,y+.012*sin(step),z);cam.rotation.set(pitch,-yaw,0,'YXZ');location();
 renderer.render(scene,cam);dirty=false
}
async function boot(){
 renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'});
 scene=new T.Scene();cam=new T.PerspectiveCamera(65,1,.059,275);
 resize();
 renderer.setClearColor(0x000000);
 town=await createTown(scene);
 jump(shortcut()??0);inputs();frame(performance.now());$('load').style.opacity='0';$('load').style.pointerEvents='none';setTimeout(()=>$('load').remove(),650)
}
boot().catch(e=>{console.error(e);$('status').textContent=e.message.includes('WebGL')?'3D rendering needs WebGL 2. Enable hardware acceleration and reload.':'Unable to load the walk. '+e.message})
