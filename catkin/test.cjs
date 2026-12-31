// Run with Node.js. Read the actual shipped game so the tests cannot drift
// towards a stale copy of its puzzle bank or logic.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const path = require('node:path')
const html = fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
const src = html.split('<script>')[1].split('</script>')[0]
const bank = JSON.parse(src.match(/^const bank=(.*)$/m)[1])

// Check uniqueness independently by searching legal column choices row by row.
assert.equal(new Set(bank).size,525)
for(let [index,data] of bank.entries()){
 const [a,p]=data.split(':'),n=p.length
 assert.equal(n,5+Math.floor(index/100));assert.equal(a.length,n*n)
 if(index>=500){
 assert.equal(n,10)
 for(let k=0;k<n;k++){
 const cells=Array.from(a,(c,i)=>+c===k?i:-1).filter(i=>i>=0)
 assert(cells.length>=2)
 const reached=new Set([cells[0]])
 for(const i of reached)for(const j of cells){
 if(Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1)reached.add(j)
 }
 assert.equal(reached.size,cells.length)
 }
 }
 let count=0
 function solve(path){
 if(path.length===n){count++;assert.equal(path.join(''),p);return}
 for(let c=0;c<n;c++)if(Math.abs(c-(path.at(-1)??-3))>1&&!path.includes(c)&&!path.some((v,r)=>a[r*n+v]===a[path.length*n+c]))solve([...path,c])
 }
 solve([]);assert.equal(count,1)
}
console.log('525 distinct, unique solutions')

// Only emulate the DOM operations needed by the game logic.
// These checks do not exercise rendering or real browser event dispatch.
const mock = `
const assert=require('node:assert/strict')
const elements={}
function element(){
 return {
  style:{},classList:{toggle(){}}, replaceChildren(){},add(){},append(){},
  focus(){},insertAdjacentHTML(){},setAttribute(){},
  showModal(){this.open=true},close(){this.open=false}
 }
}
const document={
 querySelector:s=>elements[s]??=element(),
 createElement:element,body:{dataset:{}},addEventListener(){}
}
const window={addEventListener(){}},setInterval=()=>{},localStorage={
 getItem(k){return storage[k]},setItem(k,v){storage[k]=v}
}
`

{
const storage={}
for(const n of [0,1,100,101,200,201,300,301,400,401,500,501,525]){
 const ctx={navigator:{},require,storage,performance,location:{hash:n?'#level-'+n:''},Option:class{}}
 const run=code=>vm.runInNewContext(mock+'\n'+src+'\n'+code,ctx)
 run(`assert.equal(level,${n});assert.equal(cells.length,size**2)
 const orderSeen=[...new Set(regions)]
 for(const i of indices){
  const n=orderSeen.indexOf(regions[i])+1
  assert(cells[i].innerHTML.includes('<small>'+n+'</small>'))
  const group=logic.choices([]).find(g=>g.name==='Region '+n)
  assert(group.all.includes(i))
 }
 $('#prefs').onclick()
 assert($('#content').innerHTML.includes('Region numbers'))
 $('#numbers').checked=false;$('#numbers').onchange()
 assert(!cells[0].innerHTML.includes('<small>'))
 $('#numbers').checked=true;$('#numbers').onchange();dialog.close()
 $('#levels').onclick();$('#nextPage').onclick();dialog.close()
 play(0,2);$('#back').onclick();assert.equal(values()[0],0)
 for(const i of solution)play(i,1)
 assert(state.done);assert($('textarea').value.includes(level?'Level '+level:day))
 assert($('textarea').value.endsWith('\\nhttps://catkin-daily-paws.well-isle-8075.chatgpt.site/#'+(level?'level-'+level:'daily-'+day)))
 $('#nextResult').onclick();assert(location.hash.startsWith('#level-'))`)
 vm.runInNewContext(mock+'\n'+src+'\nassert(state.done);assert.equal(level,'+n+')',{...ctx,location:{hash:n?'#level-'+n:''}})
}
console.log('daily and level boundaries, picker, undo, completion, sharing text, progression and reload passed')
}

{
const storage={}
const ctx={navigator:{},require,storage,performance,location:{hash:''},Option:class{}}
vm.runInNewContext(mock+'\n'+src+`
$('#levels').onclick()
const btn=$('#continue')
$('#master').onclick()
assert.equal(btn.textContent,'Play level 501')
assert($('#nextPage').disabled)
assert(!$('#challenge').hidden)
assert.equal(difficulty(500),'Expert')
assert.equal(difficulty(501),'Master')
assert.equal(difficulty(525),'Master')
assert.equal(sizeOf(525),10)
for(let i=0;i<21;i++){
 $('#pages').value=String(i);$('#pages').onchange()
 assert.equal(btn.textContent,'Play level '+(25*i+1))
 btn.onclick();assert.equal(location.hash,'#level-'+(25*i+1))
}
completed.push(101,103);visited.push(102)
$('#pages').value='4';$('#pages').onchange()
assert.equal(btn.textContent,'Play level 104')
btn.onclick();assert.equal(location.hash,'#level-104')
$('#nextPage').onclick();assert.equal(btn.textContent,'Play level 126')
$('#prevPage').onclick();assert.equal(btn.textContent,'Play level 104')
for(let i=104;i<=125;i++)completed.push(i)
$('#pages').onchange();assert.equal(btn.textContent,'Resume level 102')
completed.push(102);$('#pages').onchange();assert(btn.disabled);assert.equal(btn.textContent,'Batch complete')
$('#nextPage').onclick();assert(!btn.disabled)
`,ctx)
console.log('Picker tests passed')
}

{
const storage={}
storage['catkin-options']=JSON.stringify({theme:'grey',letters:false,clock:true,shade:true})
for(let i=0;i<2;i++)vm.runInNewContext(mock+'\n'+src+`
$('#prefs').onclick()
assert.equal(document.body.dataset.theme,'grey')
assert.equal(document.body.dataset.nap,expected)
assert.equal($('#numbers').checked,false)
assert(!cells[0].innerHTML.includes('<small>'))
$('#animateCat').checked=false
$('#animateCat').onchange()
assert.equal(document.body.dataset.nap,'off')
`,{require,storage,performance,location:{hash:''},expected:i?'off':'on'})
console.log('Motion preference and persistence passed')
}

{
const storage={}
for(const n of [0,1,71,100,200,300,400,500,501,525]){
 const ctx={navigator:{},require,storage:{},performance,location:{hash:n?'#level-'+n:''},Option:class{}}
 vm.runInNewContext(mock+'\n'+src+`
 const tap=i=>cells[i].onclick()
 assert($('#clear').disabled)
 const bad=indices.find(i=>!solution.includes(i))
 tap(bad);tap(bad)
 for(const i of indices.filter(i=>i!==bad)){
 for(const v of [2,1,0]){
 tap(i);assert.equal(values()[i],v);assert.equal(statusLine.textContent,'')
 }
 state.moves=state.moves.slice(0,2)
 }
 const good=solution[row(bad)]
 cells[good].onkeydown({key:'c',preventDefault(){}})
 assert.equal(values()[good],1)
 $('#clue').onclick();$('#reveal').onclick()
 assert.equal(values()[bad],0);assert.equal(values()[good],1)
 assert($('#reason').innerHTML.includes('same row'))
 const mark=indices.find(i=>i!==good&&i!==bad)
 tap(mark)
 const beforeClear=values().slice(),hintCount=state.hints,elapsed=state.ms
 assert(!$('#clear').disabled)
 $('#clear').onclick()
 assert(values().every(x=>x===0))
 assert($('#clear').disabled)
 assert.equal(state.hints,hintCount)
 assert(state.ms>=elapsed && state.started)
 $('#clear').onclick()
 $('#back').onclick()
 assert.deepStrictEqual(values(),beforeClear)
 $('#back').onclick()
 assert.equal(values()[mark],0)
 $('#back').onclick();assert.equal(values()[bad],1)
 for(const i of solution)if(i!==good){tap(i);tap(i)}
 assert(!state.done)
 tap(bad);assert(state.done)
 `,ctx)
}
console.log('Mark-first taps, unrestricted placement, extra cats, undo and hints passed')
}

{
const storage={}
for(const n of [0,1,71,100,200,300,400,500,501,525]){
 const ctx={navigator:{},require,storage:{},performance,location:{hash:n?'#level-'+n:''},Option:class{}}
 vm.runInNewContext(mock+'\n'+src+`
 cells.forEach((b,i)=>{
 b.setPointerCapture=()=>{}
 b.getBoundingClientRect=()=>({left:col(i)*40,top:row(i)*40,right:col(i)*40+40,bottom:row(i)*40+40})
 })
 const ev=i=>({clientX:col(i)*40+20,clientY:row(i)*40+20,pointerId:3,isPrimary:true,button:0})
 const down=i=>cells[i].onpointerdown(ev(i))
 function up(i,j){board.onpointerup(ev(j));board.onlostpointercapture(ev(j));cells[i].onclick({detail:1})}
 const finalCell=size*size-1
 for(const start of [1,2]){
 play(0,start);play(2,3-start);play(size-1,start);play(finalCell,1)
 const before=values().slice(),count=state.moves.length
 down(0);board.onpointermove(ev(size-1));board.onpointercancel(ev(size-1))
 assert.deepEqual(values(),before)
 down(0);board.onpointermove(ev(size-1));up(0,0)
 assert.equal(state.moves.length,count+1)
 assert(values().slice(0,size).every(x=>x===0))
 assert.equal(values()[finalCell],1)
 $('#back').onclick();assert.deepEqual(values(),before)
 state.moves=[];render()
 }
 down(0);board.onpointermove(ev(size-1));assert.equal(state.moves.length,0)
 assert(cells[2].innerHTML.includes('class="dot"'))
 board.onpointermove(ev(finalCell));up(0,finalCell)
 assert.equal(state.moves.length,1)
 for(const i of indices)assert.equal(values()[i],!row(i)||col(i)===size-1?2:0)
 $('#back').onclick();assert.equal(state.moves.length,0)
 down(finalCell);up(finalCell,0)
 for(const i of indices)assert.equal(values()[i],row(i)===col(i)?2:0)
 $('#back').onclick()
 for(const v of [2,1]){down(1);up(1,1);assert.equal(values()[1],v)}
 play(2,2);down(0);board.onpointermove(ev(size-1));up(0,0)
 assert.equal(values()[1],1);assert.equal(values()[2],2);assert.equal(values()[0],2)
 $('#back').onclick();assert.equal(values()[0],0);assert.equal(values()[1],1)
 down(0);board.onpointermove(ev(finalCell));board.onpointercancel(ev(finalCell))
 assert.equal(values()[finalCell],0);assert(!cells[finalCell].innerHTML.includes('class="dot"'))
 down(1);up(1,1);assert.equal(values()[1],0)
 `,ctx)
}
console.log('Drag, fast swipes, single taps, retracing, cancel and Undo passed')
}

for(const n of [0,1,500,525]){
 const storage={}
 const run=code=>vm.runInNewContext(mock+'\n'+src+'\n'+code,{require,storage,performance,navigator:{},location:{hash:n?'#level-'+n:''}})
 run(`
 const dot=i=>cells[i].innerHTML.includes('class="dot"')
 const [a,b]=solution
 const overlap=row(a)*size+col(b)
 const manual=row(b)*size+col(a)
 play(manual,2);play(a,1)
 assert(!dot(overlap))
 $('#prefs').onclick()
 const toggle=$('#autoMark')
 assert.equal(toggle.checked,false)
 toggle.checked=true;toggle.onchange();dialog.close()
 for(const i of indices){
 const dr=Math.abs(row(i)-row(a)),dc=Math.abs(col(i)-col(a))
 const blocked=!dr||!dc||regions[i]===regions[a]||(dr===1&&dc===1)
 assert.equal(dot(i),i!==a&&blocked)
 }
 assert.equal(values()[overlap],0)
 play(b,1);play(a,1)
 assert(dot(overlap))
 play(b,1)
 assert(!dot(overlap)&&dot(manual))
 $('#back').onclick()
 assert(dot(overlap))
 $('#clear').onclick()
 assert(!indices.some(dot))
 $('#back').onclick()
 assert(dot(overlap))
 play(overlap)
 assert.equal(values()[overlap],1)
 play(overlap)
 assert(dot(overlap))
 assert.equal(state.hints,0)
 `)
 run(`
 const [a,b]=solution
 const overlap=row(a)*size+col(b),manual=row(b)*size+col(a)
 const dot=i=>cells[i].innerHTML.includes('class="dot"')
 assert(prefs.autoMark&&dot(overlap))
 $('#prefs').onclick()
 $('#autoMark').checked=false;$('#autoMark').onchange()
 assert(!dot(overlap)&&dot(manual))
 $('#autoMark').checked=true;$('#autoMark').onchange();dialog.close()
 cells.forEach((cell,i)=>{
 cell.setPointerCapture=()=>{}
 cell.getBoundingClientRect=()=>({left:col(i)*40,top:row(i)*40,right:col(i)*40+40,bottom:row(i)*40+40})
 })
 const ev=i=>({clientX:col(i)*40+20,clientY:row(i)*40+20,pointerId:3,isPrimary:true,button:0})
 beginStroke(ev(overlap),overlap)
 extendStroke(ev(b))
 assert(!dot(overlap))
 finishStroke(ev(b))
 assert.equal(values()[b],0)
 $('#back').onclick()
 assert(dot(overlap))
 for(const i of solution)if(i!==b)play(i,1)
 assert(state.done)
 if(level)assert.equal(best(level),2)
 `)
}
console.log('Auto-mark, manual dots, overlapping cats, undo, drag, reload and stars passed')


{
const storage={}
for(const n of [0,1,101,201,301,401,500,501,525]){
 const ctx={navigator:{},require,storage:{},performance,location:{hash:n?'#level-'+n:''},Option:class{}}
 vm.runInNewContext(mock+'\n'+src+`
 function hint(){$('#clue').onclick();$('#reveal').onclick()}
 const bad=indices.find(i=>!solution.includes(i))
 play(bad,1);hint()
 assert.equal(values()[bad],0);assert.equal(hinted,bad);assert(cells[bad].innerHTML.includes('bulb'))
 $('#back').onclick();assert.equal(values()[bad],1);assert.equal(hinted,-1)
 $('#back').onclick();const first=explanation().i;play(first,2);hint()
 assert.equal(values()[first],1);assert.equal(state.hints,2)
 $('#back').onclick();assert.equal(values()[first],2)
 for(let t=0;t<size;t++){const i=explanation().i;hint();assert.equal(hinted,i);assert.equal(values()[i],1)}
 assert(state.done);assert(!dialog.open);assert(statusLine.textContent.includes('complete'))
 $('#result').onclick();assert($('textarea').value.includes((size+2)+' hints'))
 `,ctx)
}
console.log('Hint tests passed')
}

{
const storage={}
function openBoard(n,code){
 const ctx={navigator:{},require,storage,performance,location:{hash:n?'#level-'+n:'',reload(){}},Option:class{}}
 vm.runInNewContext(mock+'\n'+src+'\n'+code,ctx)
}
storage['catkin-solved']='[1,38]'
storage['catkin-level-1']=JSON.stringify({done:true,hints:0,moves:[],ms:4000})
storage['catkin-level-38']=JSON.stringify({done:true,hints:2,moves:[],ms:5000})
openBoard(1,`
assert.equal(best(428),2);assert.equal(best(1),1);assert.equal(total(),3)
$('#progress').onclick()
assert($('#content').innerHTML.includes('1 / 71'))
assert($('#content').innerHTML.includes('1 / 96'))
$('#retry').onclick()
`)
openBoard(1,`
assert(!state.done);assert.equal(state.hints,0);assert.equal(total(),3)
for(const i of solution)play(i,1)
assert.equal(best(1),2);assert.equal(total(),4);assert.equal(completed.length,2)
assert($('textarea').value.includes('★★'))
$('#again').onclick()
`)
openBoard(1,`
assert(!state.done);assert.equal(total(),4)
$('#clue').onclick();$('#reveal').onclick()
for(const i of solution)if(values()[i]!==1)play(i,1)
assert.equal(total(),4);assert.equal(best(1),2)
assert($('textarea').value.includes('★☆'))
`)
openBoard(0,`
assert.equal(total(),4)
for(const i of solution)play(i,1)
assert.equal(total(),4);assert(!$('textarea').value.includes('★'))
`)
for(let i=1;i<=500;i++)storage['catkin-stars-'+i]='2'
openBoard(2,`
assert.equal(total(),1000);assert.equal(completed.length,500)
assert(breakdown().includes('378 / 378'))
assert.equal(nextLevel(500),501)
for(let i=501;i<=525;i++)award(i,2)
assert.equal(nextLevel(525),0)
assert.equal(total(),1050)
assert(breakdown().includes('25 / 25'))
$('#progress').onclick();assert(!$('#content').innerHTML.includes('Try for two'))
`)
console.log('Migration, replay, upgrade, best retained, daily exclusion and 1050 stars passed')
}

{
const storage={}
const run=new Function('require','storage','location','navigator','Option','setInterval',mock.replace('setInterval=()=>{},','')+'\n'+src+`
assert.equal(level,numberOf(order[level-1]))
if(level===428){
 assert.equal(key,'catkin-level-1')
 assert.equal(state.ms,1456)
 assert(visited.includes(428))
}
if(level>500){
 assert(cells.some(cell=>cell.innerHTML.includes('<small>10</small>')))
 assert(logic.step([],solution).cost>38)
}
let reps=0
while(!state.done){
 const h=explanation()
 assert(solution.includes(h.i))
 assert(!h.why.includes('undefined'))
 if(level===1||level===428)console.log(h.title,h.why)
 if(level<=71)assert(logic.choices(indices.filter(i=>values()[i]===1))[0].options.length===1)
 play(h.i,1,true)
 showReason(h)
 assert(++reps<=size)
}
assert.equal(reps,size)
assert(JSON.parse(storage['catkin-solved']).includes(order[level-1]))
`)
for(let n=1;n<=525;n++)run(require,n===428?{'catkin-level-1':'{"ms":1456,"moves":[],"hints":0,"done":false}','catkin-visited':'[1]'}:{},{hash:'#level-'+n},{},class{},()=>{})
console.log('All 525 hint paths passed')
}

{

{
const storage={}
const run=code=>vm.runInNewContext(mock+'\n'+src+'\n'+code,{require,storage,performance,location:{hash:'#level-500'}})
run(`
 assert.equal(prefs.theme,'pastel')
 const tones=new Set()
 for(const i of indices){
 cells[i].setAttribute=(key,val)=>{if(key==='data-shade')tones.add(val)}
 }
 cells[0].onclick()
 assert(tones.size===new Set(regions).size)
 assert([...tones].every(t=>'ABCDEFGHIJ'.includes(t)))
 assert(cells[0].innerHTML.includes('class="dot"'))
 $('#prefs').onclick()
 assert(!$('#content').innerHTML.includes('crosses'))
 assert.equal(values()[0],2)
`)
storage['catkin-options']=JSON.stringify({theme:'dark',crosses:true})
run(`
 assert.equal(prefs.theme,'paper')
 assert.equal(prefs.appearance,'dark')
 assert.equal(document.body.dataset.mode,'dark')
 assert(!('crosses' in prefs))
 assert(cells[0].innerHTML.includes('class="dot"'))
 prefs.shade=false
 cells[0].setAttribute=(key,val)=>{if(key==='data-shade')assert.equal(val,0)}
 render()
 assert(cells[0].innerHTML.includes('class="dot"'))
 cells[0].onclick()
 assert.equal(values()[0],1)
`)
console.log('Pastel regions, unshaded dots, saved marks and legacy preferences passed')
}

// Festive decorations are independent of the palette, appearance and game state.
{
 const storage={}
 const run=code=>vm.runInNewContext(mock+'\n'+src+'\n'+code,{require,storage,performance,location:{hash:'#level-385'}})
 run(`
 assert.equal(document.body.dataset.festive,'off')
 play(0,2)
 const before=JSON.stringify(values())
 $('#prefs').onclick()
 assert($('#content').innerHTML.includes('Festive theme'))
 $('#festive').checked=true;$('#festive').onchange()
 assert.equal(document.body.dataset.festive,'on')
 for(const theme of ['pastel','paper','grey']){
  $('#theme').value=theme;$('#theme').onchange()
  for(const mode of ['light','dark']){
   $('#appearance').value=mode;$('#appearance').onchange()
   assert.equal(document.body.dataset.theme,theme)
   assert.equal(document.body.dataset.mode,mode)
   assert.equal(document.body.dataset.festive,'on')
   assert.equal(JSON.stringify(values()),before)
  }
 }
 `)
 run(`
 $('#prefs').onclick()
 assert($('#festive').checked)
 assert.equal(document.body.dataset.festive,'on')
 $('#festive').checked=false;$('#festive').onchange()
 assert.equal(document.body.dataset.festive,'off')
 assert.equal(document.body.dataset.theme,'grey')
 assert.equal(document.body.dataset.mode,'dark')
 assert.equal(values()[0],2)
 `)
 run("assert.equal(document.body.dataset.festive,'off')")
 console.log('Festive theme, persistence and palette independence passed')
}

// Device changes must not redraw a move, disturb an active board or override a manual selection.
{
 const storage={}
 const run=(dark,code)=>vm.runInNewContext(mock+`
 const media={matches:dark,addEventListener(event,fn){assert.equal(event,'change');this.change=fn}}
 window.matchMedia=q=>q==='(prefers-color-scheme: dark)'?media:{matches:false}
 `+src+'\n'+code,{require,storage,performance,location:{hash:''},dark})
 run(true,`
 assert.equal(document.body.dataset.mode,'dark')
 assert.equal(document.body.dataset.theme,'pastel')
 cells[0].onclick()
 const before=JSON.stringify(state)
 media.matches=false;media.change()
 assert.equal(document.body.dataset.mode,'light')
 assert.equal(JSON.stringify(state),before)
 $('#prefs').onclick()
 assert.equal($('#appearance').value,'system')
 $('#appearance').value='dark';$('#appearance').onchange()
 assert.equal(document.body.dataset.mode,'dark')
 `)
 run(false,`
 assert.equal(document.body.dataset.mode,'dark')
 $('#prefs').onclick()
 $('#theme').value='grey';$('#theme').onchange()
 $('#appearance').value='light';$('#appearance').onchange()
 media.matches=true;media.change()
 assert.equal(document.body.dataset.mode,'light')
 `)
 run(true,`
 assert.equal(document.body.dataset.mode,'light')
 $('#prefs').onclick()
 $('#appearance').value='system';$('#appearance').onchange()
 assert.equal(document.body.dataset.mode,'dark')
 assert.equal(document.body.dataset.theme,'grey')
 assert.equal(values()[0],2)
 `)
 console.log('Device appearance, manual overrides, persistence and palette independence passed')
}

// Check adjacent regions on every numbered board and a year of daily puzzles.
const {generate,assignShades,pastelGaps} = vm.runInNewContext(mock+'\n'+src+'\n;({generate,assignShades,pastelGaps})',
 {require,storage:{},location:{hash:''},performance})
// Recalculate the table from the shipped colours. Machado et al. (2009)
// full-severity matrices operate on linear sRGB, before conversion to OKLab.
const visions=[
 [[1,0,0],[0,1,0],[0,0,1]],
 [[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],
 [[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]]
]
function multiply(matrix,rgb){
 return matrix.map(row=>row.reduce((v,x,i)=>v+x*rgb[i],0))
}
function sample(hex,dark,marked,vision){
 const rgb=hex.match(/../g).map(h=>{
  const v=parseInt(h,16),x=(marked?Math.round(.93*v+(dark?255*.07:0)):v)/255
  return x<=.04045?x/12.92:((x+.055)/1.055)**2.4
 })
 const simulated=multiply(vision,rgb).map(x=>Math.max(0,Math.min(1,x)))
 const lms=multiply([[.41222147,.53633254,.05144599],[.2119035,.68069955,.10739696],[.08830246,.28171884,.6299787]],simulated)
 return multiply([[.210454,.793618,-.004072],[1.977998,-2.428592,.450594],[.025904,.782772,-.808676]],lms.map(Math.cbrt))
}
const measured=pastelGaps.map(row=>row.map(()=>Infinity))
for(const dark of [false,true]){
 const tiles=Array.from(html.matchAll(/^(body\[data-mode=dark\] )?\.cell\[data-shade="([A-J])"\]\{--tile:#(\w{6})/gm))
  .filter(m=>!!m[1]===dark)
 assert.equal(tiles.map(m=>m[2]).join(''),'ABCDEFGHIJ')
 assert.equal(new Set(tiles.map(m=>m[3])).size,10)
 for(const vision of visions){
  const labs=tiles.map(m=>[false,true].map(mark=>sample(m[3],dark,mark,vision)))
  for(const [i,left] of labs.entries())for(const [j,right] of labs.entries()){
   for(const a of left)for(const b of right){
    const distance=Math.hypot(...a.map((x,k)=>x-b[k]))
    measured[i][j]=Math.min(measured[i][j],Math.round(distance*1000))
   }
  }
 }
}
assert.equal(JSON.stringify(measured),JSON.stringify(pastelGaps))
// A pair can take the strongest contrast. A triangle needs the best three-way split.
assert.equal(assignShades([0,1,0,1],2,pastelGaps).sort().join(''),'2299')
assert.equal(assignShades([0,0,1,2],2,pastelGaps).slice(1).sort().join(''),'379')
// Level 385: E and F meet diagonally, C and F have a one-cell gap.
const displayOrder=JSON.parse(src.match(/^const order=(.*)$/m)[1])
const level385=[...bank[displayOrder[384]-1].split(':')[0]]
const colours385=assignShades(level385,6,pastelGaps)
const [c,e,f]=[2,18,20].map(i=>colours385[i])
assert.equal(new Set([c,e,f]).size,3)
let weakest=Infinity,edges=0,corners=0,repeats=0
function check(map,n){
 const tones=assignShades(map,n),colours=assignShades(map,n,pastelGaps)
 assert.equal(new Set(colours).size,new Set(map).size)
 assert(colours.every(c=>Number.isInteger(c)&&c>=0&&c<10))
 for(let i=0;i<map.length;i++){
 assert(tones[i]>=0&&tones[i]<4)
 for(let j=0;j<i;j++){
 if(map[i]===map[j]){
 assert.equal(tones[i],tones[j])
 assert.equal(colours[i],colours[j])
 }else if(Math.abs(i%n-j%n)===1&&Math.abs(Math.floor(i/n)-Math.floor(j/n))===1){
 corners++
 if(colours[i]===colours[j])repeats++
 }
 else if(Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1){
 assert.notEqual(tones[i],tones[j])
 weakest=Math.min(weakest,pastelGaps[colours[i]][colours[j]]);edges++
 }
 }
 }
}
for(const b of bank){const [map,sol]=b.split(':');check([...map],sol.length)}
for(let i=0;i<365;i++)check(generate(Date.parse('2026-12-24')/86400000+i).regions,7)
assert(weakest>=84)
assert.equal(repeats,0)
console.log(corners,'diagonal contacts,',repeats,'same colour')
console.log(bank.length,'levels + 365 daily,',edges,'borders passed')
}

// A fake vibration motor records requests without relying on physical hardware.
{
 const storage={},pulses=[]
 function runOn(nav,checks){
  const context={navigator:nav,storage,performance:{now:()=>100},location:{hash:'#level-1'},require,pulses}
  vm.runInNewContext(mock+'\n'+src+'\n'+checks,context)
 }
 const android={userAgent:'Android',vibrate:value=>pulses.push(value)}
 for(const phone of [{userAgent:'Android'},{...android,userAgent:'iPhone'},{...android,userAgent:'Linux'}]){
  runOn(phone,'assert(!supportsHaptics);play(0);assert.equal(pulses.length,0)')
 }
 runOn(android,`
  assert(supportsHaptics)
  play(0);play(0);play(0)
  assert.deepEqual(Array.from(pulses),[10,10,10])
  cells.forEach((b,i)=>{
   b.setPointerCapture=()=>{}
   b.getBoundingClientRect=()=>({left:col(i)*40,top:row(i)*40,right:col(i)*40+40,bottom:row(i)*40+40})
  })
  const pointer=x=>({pointerId:1,button:0,isPrimary:true,clientX:x,clientY:15})
  beginStroke(pointer(10),0)
  finishStroke(pointer(155))
  assert.equal(pulses.length,4)
  for(const i of solution)play(i,1)
  assert.deepEqual(Array.from(pulses.at(-1)),[30,45,50])
  $('#prefs').onclick()
  $('#haptics').checked=false
  $('#haptics').onchange()
 `)
 pulses.length=0
 runOn(android,"assert(!prefs.haptics);vibrateForMove('solved');assert.equal(pulses.length,0)")
 runOn({userAgentData:{platform:'Android'},vibrate(){throw Error('disabled')}},
  "assert(supportsHaptics);prefs.haptics=true;vibrateForMove('tap')")
 console.log('Android haptics, drag throttle, completion, opt-out and unsupported devices passed')
}

// Simulate separate browser and installed-app storage.
{
 const storage={}
 const api=vm.runInNewContext(mock+'\n'+src+`
 Object.defineProperty(localStorage,'length',{get:()=>Object.keys(storage).length})
 localStorage.key=i=>Object.keys(storage)[i]
 play(0,2)
 award(1,1)
 ;({backup,restore,key})
 `,{require,storage,performance,navigator:{},location:{hash:'#level-1'}})
 const file=JSON.parse(JSON.stringify(api.backup()))
 const original=storage[api.key]
 for(const k in storage)delete storage[k]
 storage['catkin-stars-38']='2'
 api.restore(file)
 assert.equal(storage[api.key],original)
 assert.equal(storage['catkin-stars-38'],'2')
 storage[api.key]=JSON.stringify({started:true,hints:3})
 api.restore(file)
 assert.equal(JSON.parse(storage[api.key]).hints,3)
 assert.throws(()=>api.restore({...file,games:{other:{}}}))
 console.log('Backup round trip, star merge and save protection passed')
}

async function testOffline(){
 const root='https://example.org/catkin/'
 const listeners={},cached=new Map()
 const cache={
  async addAll(requests){
   for(const request of requests){
    const file=request.url.slice(root.length)||'index.html'
    cached.set(request.url,new Response(fs.readFileSync(path.join(__dirname,file))))
   }
  },
  async put(key,value){cached.set(key,value)},
  async match(key){return cached.get(key)?.clone()}
 }
 let online=false
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'sw.js'),'utf8'),{
  URL,Request,Response,
  self:{registration:{scope:root},addEventListener:(name,fn)=>listeners[name]=fn,skipWaiting(){},clients:{claim(){}}},
  caches:{open:async()=>cache,keys:async()=>[]},
  fetch:async()=>{if(!online)throw Error('Offline');return new Response('new release',{headers:{'Content-Type':'text/html'}})}
 })
 for(const name of ['install','activate']){
  await new Promise(resolve=>listeners[name]({waitUntil:resolve}))
 }
 const load=async url=>(await new Promise(resolve=>listeners.fetch({request:new Request(url),respondWith:resolve}))).text()
 assert.equal(await load(root+'#level-26'),html)
 const manifest=JSON.parse(await load(root+'manifest.webmanifest'))
 for(const icon of manifest.icons){
  const png=fs.readFileSync(path.join(__dirname,icon.src))
  assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)
  assert(cached.has(root+icon.src))
 }
 online=true
 assert.equal(await load(root),'new release')
 online=false
 assert.equal(await load(root+'index.html'),'new release')
 console.log('Manifest, icons, simulated offline launch and cache update passed')
}
testOffline().catch(error=>{console.error(error);process.exitCode=1})

{
 const base='https://catkin-daily-paws.well-isle-8075.chatgpt.site/'
 for(const hash of ['#level-501','#daily-2024-02-29','#daily-2025-02-29','#daily-2025-13-01']){
  const location={hash,protocol:'file:'}
  let shared,copied
  const navigator={share:data=>{shared=data.text},clipboard:{writeText:text=>{copied=text}}}
  const ctx={location,require,performance,storage:{},navigator}
  const {day,key,regions,today}=vm.runInNewContext(mock+'\n'+src+`
   for(const i of solution)play(i,1)
   $('#share').onclick();$('#copy').onclick()
   ;({day,key,regions,today:todayUTC()})`,ctx)
  assert.equal(copied,shared)
  const valid=hash==='#daily-2024-02-29'||hash==='#level-501'
  const link=shared.split('\n').at(-1)
  assert.equal(link,base+(valid?hash:'#daily-'+today))
  const fresh=vm.runInNewContext(mock+'\n'+src+'\n;({key,regions,done:state.done})',
   {...ctx,storage:{},location:{hash:new URL(link).hash}})
  assert.equal(fresh.key,key);assert.equal(fresh.done,false)
  assert.deepEqual([...fresh.regions],[...regions])
  if(hash==='#daily-2024-02-29'){
   assert.equal(day,'2024-02-29')
   assert.equal(key,'catkin1-2024-02-29')
   vm.runInNewContext("$('#daily').onclick()",ctx)
   assert.equal(location.hash,'#daily')
  }
 }
 console.log('Shared and copied puzzle links, dated daily boards and invalid dates passed')
}
