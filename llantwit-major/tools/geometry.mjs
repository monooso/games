import fs from 'node:fs'
import * as T from '../dist/three.js'
import {createTown} from '../dist/world.js'
globalThis.fetch=async n=>new Response(fs.readFileSync('dist/'+n))
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
T.TextureLoader.prototype.load=()=>new T.Texture()
let scene=new T.Scene()
let {allowed,h,data}=await createTown(scene,true)
console.log(scene.children.length,scene.children.reduce((a,b)=>a+b.geometry.attributes.position.count/3,0))
if(process.argv[2]){
 const rx=910,rz=550,a=new Uint8Array(rx*rz)
 for(let j=0;j<rz;j++)for(let i=0;i<rx;i++)a[j*rx+i]=allowed(i/4-165,j/4-53)?255:0
 fs.writeFileSync('map.pgm',Buffer.concat([Buffer.from('P5\n910 550\n255\n'),a]))
}
let f=fs.openSync("mesh.bin","w");
const terrainVertices=scene.children.filter(m=>m.name.startsWith('Terrain ')).reduce((a,m)=>a+m.geometry.attributes.position.count,0);
fs.writeSync(f,Buffer.from(new Int32Array([terrainVertices/3]).buffer));
for(let m of scene.children){
 const a=m.geometry.attributes;
 fs.writeSync(f,Buffer.from(new Int32Array([a.position.count]).buffer));
 fs.writeSync(f,Buffer.from(new Float32Array([m.material.color.r]).buffer));
 fs.writeSync(f,m.name.split(" ").pop().padEnd(20));
 for(let attr of [a.position,a.color,a.uv])fs.writeSync(f,new Uint8Array(attr.array.buffer))
}
fs.closeSync(f);
const points=[[-26.8,-10.88],[14,-9],[-13.75,-5.71],[-63,-8],[-110,14],[1,30],[34.9,-18.55]]
for(let p of points)console.log("Spawn",p,allowed(...p),h(...p));
if(points.some(p=>!allowed(...p)))throw Error("A start point is obstructed")
for(const m of scene.children){
 for(const a of Object.values(m.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error(m.name)
}
let loop=[[-26.8,-10.88],[-30.74,-10.7],[-49.75,-9.38],[-76.2,-6.6],[-83.59,-5.34],[-88.99,-5.47],[-93.38,-6.56],[-93.56,-4.24],[-93.81,-.69],[-92.97,1.89],[-87.65,11.38],[-84.83,17.81],[-84.27,21.46],[-79.04,21.25],[-74.18,20.29],[-65.26,17.92],[-45.57,12.66],[-10.72,-.29],[-8.36,-5.1],[-14.54,-6.64],[-20.02,-8.8],[-26.8,-10.88]];
function checkRoute(loop){
let length=0,blocked=0;
for(let i=1;i<loop.length;i++){
 const [x,z]=loop[i-1],[u,v]=loop[i],d=Math.hypot(u-x,v-z);length+=d;
 for(let k=0;k<d;k+=.1)if(!allowed(x+(u-x)*k/d,z+(v-z)*k/d)){if(!blocked)console.log("Obstruction",x+(u-x)*k/d,z+(v-z)*k/d);blocked++}
}
console.log("Route check",Math.round(length),'metres. Blocked samples',blocked);
if(blocked)process.exitCode=1
}
checkRoute(loop)
const east=[[-26.8,-10.88],[-14.54,-6.64],[-8.36,-5.1],[3.15,-5.76],[8.54,-7]]
checkRoute([...east,[8.09,-2.83],[6.14,4.57],[2.65,9.71],[-4.33,16.55],[-2,22],[1,30],[4.22,39.62],[10.57,53.16],[6.6,56.92],[-5.3,60.46],[-17.16,65.36],[-10.38,62.56],[-12.48,54.84],[-10.15,50.04],[4.22,39.62]])
checkRoute([...east,[15.16,-8.51],[24.7,-13.53],[30.86,-16.93],[34.9,-18.55],[35.34,-15.91],[39.19,-1.79],[40.85,7.92],[41.99,12.26],[41.89,17.79],[40.76,23.65],[40.62,26.72],[40.9,30.24],[42.8,40]])
checkRoute([[40.76,23.65],[38.33,23.09],[36.23,21.73],[30.37,12.27],[26.6,5.33],[17.38,-4.83],[15.16,-8.51],[8.54,-7]])
