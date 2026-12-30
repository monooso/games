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
 const rx=860,rz=320,a=new Uint8Array(rx*rz)
 for(let j=0;j<rz;j++)for(let i=0;i<rx;i++)a[j*rx+i]=allowed(i/4-165,j/4-53)?255:0
 fs.writeFileSync('map.pgm',Buffer.concat([Buffer.from('P5\n860 320\n255\n'),a]))
}
let f=fs.openSync("mesh.bin","w");
for(let m of scene.children){
 const a=m.geometry.attributes;
 fs.writeSync(f,Buffer.from(new Int32Array([a.position.count]).buffer));
 fs.writeSync(f,Buffer.from(new Float32Array([m.material.color.r]).buffer));
 fs.writeSync(f,m.name.split(" ").pop().padEnd(20));
 for(let attr of [a.position,a.color,a.uv])fs.writeSync(f,new Uint8Array(attr.array.buffer))
}
fs.closeSync(f);
const points=[[-26.8,-10.88],[14,-9],[-13.75,-5.71],[-63,-8],[-110,14]]
for(let p of points)console.log("Spawn",p,allowed(...p),h(...p));
if(points.some(p=>!allowed(...p)))throw Error("A start point is obstructed")
for(const m of scene.children){
 for(const a of Object.values(m.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error(m.name)
}
let loop=[[-26.8,-10.88],[-30.74,-10.7],[-49.75,-9.38],[-76.2,-6.6],[-83.59,-5.34],[-88.99,-5.47],[-93.38,-6.56],[-93.56,-4.24],[-93.81,-.69],[-92.97,1.89],[-87.65,11.38],[-84.83,17.81],[-84.27,21.46],[-79.04,21.25],[-74.18,20.29],[-65.26,17.92],[-45.57,12.66],[-10.72,-.29],[-8.36,-5.1],[-14.54,-6.64],[-20.02,-8.8],[-26.8,-10.88]];
let length=0,blocked=0;
for(let i=1;i<loop.length;i++){
 const [x,z]=loop[i-1],[u,v]=loop[i],d=Math.hypot(u-x,v-z);length+=d;
 for(let k=0;k<d;k+=.1)if(!allowed(x+(u-x)*k/d,z+(v-z)*k/d))blocked++;
}
console.log("Route check",Math.round(length),'metres. Blocked samples',blocked);
if(blocked)throw Error('Check road centreline')
