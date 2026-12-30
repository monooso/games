import * as T from './three.js';

// Surfaces only write depth. Each visible stroke is explicitly chosen by
// the model, so triangulation diagonals can never appear on the screen.
export function plotter(scene){
 const faces=[],points=[],tones=[];
 function triangle(a,b,c){faces.push(...a,...b,...c)}
 function panel(a,b,c,d){triangle(a,b,c);triangle(a,c,d)}
 function line(a,b,tone=1){
  points.push(...a,...b);
  tones.push(tone,tone)
 }
 function path(p,tone=1,closed=false){
  for(let i=1;i<p.length;i++)line(p[i-1],p[i],tone);
  if(closed)line(p.at(-1),p[0],tone)
 }
 function circle(f,x,y,z,r,tone=1,n=24){
  path(Array.from({length:n},(_,j)=>f.pt(x+r*Math.cos(j*2*Math.PI/n),y+r*Math.sin(j*2*Math.PI/n),z)),tone,true)
 }
 function finish(){
  const depth=new T.BufferGeometry(),strokes=new T.BufferGeometry();
  depth.setAttribute('position',new T.Float32BufferAttribute(faces,3));
  strokes.setAttribute('position',new T.Float32BufferAttribute(points,3));
  strokes.setAttribute('tone',new T.Float32BufferAttribute(tones,1));
  const mask=new T.Mesh(depth,new T.MeshBasicMaterial({
   colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2
  }));
  mask.renderOrder=-1;
  const ink=new T.ShaderMaterial({
   depthWrite:false,
   vertexShader:`
    attribute float tone;
    varying float intensity;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     float d=length(p.xyz);
     float detail=smoothstep(.55,.91,tone);
     intensity=tone*(1.-smoothstep(8.+detail*18.,47.+detail*75.,d));
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
    varying float intensity;
    void main(){
     if(intensity<.055) discard;
     gl_FragColor=vec4(vec3(intensity),1.);
    }`
  });
  const lines=new T.LineSegments(strokes,ink);
  mask.name='Hidden surfaces';lines.name='Town outlines';
  scene.add(mask,lines);
  faces.length=points.length=tones.length=0
 }
 return {triangle,panel,line,path,circle,finish}
}

// Single-stroke lettering for landmark names. Each digit is a point on a
// three-column, four-row grid. A space lifts the pen.
const alphabet={
 A:'93125b 35',B:'90253 35b9',C:'210369ab',D:'90158a9',E:'209b 34',F:'902 34',G:'2109b87',
 H:'90 35 2b',I:'02 1a 9b',J:'02 28a6',K:'09 62 4b',L:'09b',M:'9042b',N:'90b2',O:'02b90',
 P:'90253',Q:'02b90 7b',R:'90253 4b',S:'2035b9',T:'02 1a',U:'09b2',V:'0a2',W:'097b2',X:'0b 29',Y:'042 4a',Z:'029b'
};
export function lettering(path,f,x,y,z,width,height,title){
 const rows=title.toUpperCase().normalize('NFD').replace(/[^A-Z |]/g,'').split('|').map(t=>t.trim()).filter(Boolean);
 for(const [j,row] of rows.entries()){
  const step=Math.min(width*.94/row.length,height/rows.length*.78);
  const baseline=y+height*(.5-(j+.5)/rows.length)-step*.49;
  for(const [i,ch] of [...row].entries()){
   const left=x+step*(i-row.length/2+.17);
   if(!alphabet[ch])continue;
   for(const stroke of alphabet[ch].split(' '))path([...stroke].map(c=>{
    const k=parseInt(c,12);
    return f.pt(left+k%3*step*.33,baseline+(3-Math.floor(k/3))*step*.33,z)
   }),.93)
  }
 }
}
