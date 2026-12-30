import {createFrights} from './frights.js?v=6'
import {startle} from './sound.js?v=6'
import {stage} from './stage.js?v=6'
import {order,floors,themeFor} from './floors.mjs?v=6'
import {createHunt} from './hunt.js?v=6'
import {setAmbience,pursuit} from './sound.js?v=6'
import {building,mirrorMap,passMirror,waterline,resolution,wake,oldWake} from './surfaces.js?v=6'
import {startSound,pauseSound,silenceEvents,foot,cue,updateSound} from './sound.js?v=6'
import {dx,dz} from './dress.mjs?v=6'
import {build,parts} from './architecture.js?v=6'
import {surface,clock,torch,green,weak,dip,palette} from './surfaces.js?v=6'
import {darkness,applyLighting} from './light.js?v=6'
import {creatures} from './bestiary.mjs?v=6'
import {loadFinishes,castResident,outage} from './surfaces.js?v=6'
import * as T from './lib/three.js?v=6'
import {dirs,N,H,S,hub,id,X,Z,gates} from './layout.mjs?v=6'
const $=s=>document.getElementById(s),menu=$('menu'),canvas=$('view'),map=$('map'),hud=$('hud'),tip=$('tip')
const renderer=new T.WebGLRenderer({canvas,antialias:false}),cam=new T.PerspectiveCamera(76,1,.035,65)
cam.rotation.order='YXZ'
const mirror=new T.PerspectiveCamera(76,1,.035,65),targetMap=new T.WebGLRenderTarget(1,1)
let gameReady=false,quality=1,totalTime=0,frames=0
function resize(){
 const s=Math.min(1.5,devicePixelRatio,quality*Math.sqrt(1130000/(innerWidth*innerHeight)))
 renderer.setSize(innerWidth*s,innerHeight*s,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 mirror.aspect=cam.aspect;mirror.updateProjectionMatrix()
 resolution.value.set(canvas.width,canvas.height)
 targetMap.setSize(Math.ceil(canvas.width*.52),Math.ceil(canvas.height*.52))
 if(gameReady&&!active)render()
}
resize();onresize=resize
const startLevel=Number(new URLSearchParams(location.search).get('floor'))
let theme=0,home=[],hunt,frights,material,transfer=null
let scene,world,seed,level=Number.isInteger(startLevel)&&floors[startLevel]?startLevel:0,x,z,heading,pitch,steps,travel,active=false,help=false,keys={},blocks=[],walls=[],meshes=[],maps,authored=[],segments=[]
// Read the supplied GLB's static mesh accessors and baked texture atlases.
async function model(){
 const res=await fetch('./original_backrooms%20(1).glb')
 if(!res.ok)throw Error('Model download failed')
 const b=await res.arrayBuffer(),l=new DataView(b).getUint32(12,true)
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,l)))
 function bytes(i){const v=g.bufferViews[i];return new Uint8Array(b,l+28+(v.byteOffset||0),v.byteLength)}
 maps=await Promise.all(g.images.map(async im=>{
   const t=new T.Texture(await createImageBitmap(new Blob([bytes(im.bufferView)],{type:im.mimeType})))
   t.flipY=false;t.needsUpdate=true;return t
 }))
 function attr(i,size){
   const a=g.accessors[i],buf=bytes(a.bufferView),Ty=a.componentType===5126?Float32Array:Uint32Array
   return new T.BufferAttribute(new Ty(b,buf.byteOffset+(a.byteOffset||0),a.count*size),size)
 }
 function visit(i,m){
   const n=g.nodes[i];m=m.clone()
   if(n.matrix)m.multiply(new T.Matrix4().fromArray(n.matrix))
   for(const j of n.children||[])visit(j,m)
   if(n.mesh===undefined)return
   const p=g.meshes[n.mesh].primitives[0],geo=new T.BufferGeometry(),mat=g.materials[p.material]
   geo.setAttribute('position',attr(p.attributes.POSITION,3)).setIndex(attr(p.indices,1))
   if(p.attributes.TEXCOORD_0!=null)geo.setAttribute('uv',attr(p.attributes.TEXCOORD_0,2))
   geo.applyMatrix4(m)
   const mode=mat.name==='Ceiling_Lights'?2:mat.name==='Ceiling_Grid'?1:0
   authored.push(new T.Mesh(geo,surface(mode,maps[mat.pbrMetallicRoughness.baseColorTexture?.index||0])))
   // Slice actual wall triangles at waist height, subtracting the four doorways.
   const point=j=>new T.Vector3().fromBufferAttribute(geo.attributes.position,geo.index.getX(j))
   for(let j=0;j<geo.index.count;j+=3){
     const t=[point(j),point(j+1),point(j+2)],hits=[]
     t.forEach((a,k)=>{const d=t[(k+1)%3];if((a.y<1)!=(d.y<1))hits.push(a.clone().lerp(d,(1-a.y)/(d.y-a.y)))})
     if(hits.length!==2)continue
     const [a,b]=hits,vert=Math.abs(a.x-b.x)<Math.abs(a.z-b.z)
     const u=vert?'z':'x',v=vert?'x':'z',mid=(a[v]+b[v])/2
     // Match the same exterior cut as the material, including the long
     // south wall that originally extended into the generated hall.
     if(Math.abs(mid)>12.82)continue
     let lo=Math.max(-12.82,Math.min(a[u],b[u])),hi=Math.min(12.82,Math.max(a[u],b[u]))
     const part=(s,e)=>{if(e>s)segments.push(vert?[mid,s,mid,e]:[s,mid,e,mid])}
     if(Math.abs(mid)>12.05){
       const center=vert?0:S;part(lo,Math.min(hi,center-1.05));part(Math.max(lo,center+1.05),hi)
     }else part(lo,hi)
   }
 }
 visit(0,new T.Matrix4());home=segments
}
// Capsule footprint tested against generated wall bounds and authored wall slices.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
// Adjacent cells share a short list of expanded obstacle bounds.
const nearby=new Map(),slices=new Map(),empty=[]
function indexBlocks(){
 nearby.clear();slices.clear()
 for(const [source,index] of [[blocks,nearby],[segments,slices]])for(const block of source){
   const [a,b,c,d]=block
   for(let i=Math.round((a-.55)/S);i<=Math.round((c+.55)/S);i++)
   for(let j=Math.round((b-.55)/S);j<=Math.round((d+.55)/S);j++){
     const k=id(i,j)
     if(!index.has(k))index.set(k,[])
     index.get(k).push(block)
   }
 }
}
const wallFree=(x,z,r)=>free(x,z,r,true)
function free(x,z,r=.245,tallOnly=false){
 for(const t of world.secrets){
   const [a,b,c,d]=t.bounds
   if(t.rise<2&&x>a-r&&x<c+r&&z>b-r&&z<d+r)return false
 }
 const cell=id(Math.round(x/S),Math.round(z/S))
 for(const [a,b,c,d,soft] of nearby.get(cell)||empty)if(!(tallOnly&&soft)&&x>a-r&&x<c+r&&z>b-r&&z<d+r)return false
 for(const [a,b,c,d] of slices.get(cell)||empty){
   const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1)
   if((x-a-t*u)**2+(z-b-t*v)**2<r*r)return false
 }
 return true
}
// Rasterize obstacles at 40 cm for a route that also respects the GLB partitions.
const W=N*7,mid=(W-1)/2,idx=(x,z)=>Math.round(x/.4)+mid+(Math.round(z/.4)+mid)*W
let next,marks
function routes(){
 next=new Int32Array(W*W).fill(-1)
 for(const [a,b,c,d] of [...blocks,...world.secrets.filter(t=>t.rise<2).map(t=>t.bounds)]){
   for(let u=Math.ceil((a-.32)/.4);u<=(c+.32)/.4;u++)
   for(let v=Math.ceil((b-.32)/.4);v<=(d+.32)/.4;v++)
     if(Math.max(Math.abs(u),Math.abs(v))<=mid)next[u+mid+(v+mid)*W]=-2
 }
 for(const [a,b,c,d] of segments){
   const dx=c-a,dz=d-b
   for(let u=Math.floor(Math.min(a,c)/.4)-1;u<=Math.ceil(Math.max(a,c)/.4)+1;u++)
   for(let v=Math.floor(Math.min(b,d)/.4)-1;v<=Math.ceil(Math.max(b,d)/.4)+1;v++){
    if(Math.max(Math.abs(u),Math.abs(v))>mid)continue
    const f=clamp(((u*.4-a)*dx+(v*.4-b)*dz)/(dx*dx+dz*dz||1),0,1)
    if(Math.hypot(u*.4-a-f*dx,v*.4-b-f*dz)<.32)next[u+mid+(v+mid)*W]=-2
   }
 }
 const root=idx(green.value.x,green.value.z),q=[root];next[root]=root
 for(const i of q)for(const j of [i-1,i+1,i-W,i+W])
 if(next[j]===-1&&Math.abs(i%W-j%W)<=1){next[j]=i;q.push(j)}
 if([idx(0,2.6),...gates.map(i=>idx(X(i)*S,Z(i)*S))].some(i=>next[i]<0))throw Error('Blocked passage')
}
function drawMap(){
 const c=map.getContext('2d'),k=4.25
 c.clearRect(0,0,780,814);c.save();c.translate(390,390);c.scale(k,k)
 c.strokeStyle='#aeaa80';c.lineWidth=.29;c.beginPath()
 for(const [a,b,h] of walls){
  c.moveTo(a-(h?1.4:0),b-(h?0:1.4));c.lineTo(a+(h?1.4:0),b+(h?0:1.4))
 }
 for(const [a,b,d,e] of segments){c.moveTo(a,b);c.lineTo(d,e)}
 for(const t of world.secrets)if(t.rise<2){
   const u=dz[t.dir]*1.4,v=dx[t.dir]*1.4;c.moveTo(t.x-u,t.z-v);c.lineTo(t.x+u,t.z+v)
 }
 c.stroke();c.fillStyle='#77775b'
 for(const i of world.pillars)c.fillRect((X(i)-.5)*S-.34,(Z(i)-.5)*S-.34,.68,.68)
 c.fillStyle='#5d5b48'
 for(const [x,z,r,b,solid] of blocks)if(solid)c.fillRect(x,z,r-x,b-z)
 c.fillStyle='#ffb05a'
 for(const t of world.secrets)if(t.opening)c.fillRect(X(t.end)*S-1,Z(t.end)*S-1,2,2)
 c.beginPath();for(const p of marks)c.lineTo(...p)
 c.lineWidth=.56;c.strokeStyle='#d8934a';c.stroke()
 if(help){
  let i=idx(x,z)
  if(next[i]<0)for(let j of [1,-1,W,-W,W+1,W-1,1-W,-1-W])if(next[i+j]>=0){i+=j;break}
  c.beginPath();c.moveTo(x,z)
  while(next[i]>=0&&next[i]!==i){i=next[i];c.lineTo((i%W-mid)*.4,(Math.floor(i/W)-mid)*.4)}
  c.strokeStyle='#6bffbc';c.lineWidth=.81;c.stroke()
 }
 c.fillStyle='#63ffaa';c.fillRect(green.value.x-1.4,green.value.z-1.4,2.8,2.8)
 c.translate(x,z);c.rotate(-heading);c.fillStyle='#fff482';c.beginPath();c.moveTo(0,-2.4);c.lineTo(1.7,1.6);c.lineTo(0,.9);c.lineTo(-1.7,1.6);c.fill();c.restore()
 c.fillStyle='#f7e7b8';c.font='bold 17px monospace';c.fillText('▲ YOU    ━ TRACK    ■ EXIT     H  '+(help?'HIDE':'SHOW')+' ROUTE     M  CLOSE',30,790)
}
const sign=document.createElement('canvas');sign.width=256;sign.height=512
const pen=sign.getContext('2d');pen.fillStyle='#182720';pen.fillRect(0,0,256,512)
pen.fillStyle='#375546';pen.fillRect(12,90,232,422);pen.fillStyle='#8dffbd';pen.fillRect(24,13,208,61)
pen.fillStyle='#112318';pen.font='bold 45px monospace';pen.fillText('EXIT ↓',46,59)
pen.fillStyle='#131e1b';pen.fillRect(22,102,212,55);pen.fillStyle='#baffd4';pen.fillRect(36,118,184,25);pen.fillRect(23,275,210,15)
const texture=new T.CanvasTexture(sign);texture.colorSpace=T.SRGBColorSpace
const door=new T.Mesh(new T.PlaneGeometry(1.22,2.44),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}))
let number,dispose,blinkIn,blinkAge,target,sink=0,formerView=false,quietFor=0,complete=false
const destination=n=>n>=order.length?'THE SURFACE':floors[themeFor(n)][0].toUpperCase()
for(const [k,t] of order.entries()){
 const o=document.createElement('option');o.value=k;o.textContent=String(k).padStart(2,'0')+'   '+floors[t][0];$('floor').append(o)
}
let sound=true,scares=true,flicker=true
$('scares').onclick=()=>{$('scares').textContent=(scares=!scares)?'Scares on':'Scares off';hunt?.reset();frights?.reset();dip.value=1;if(!scares)silenceEvents()}
$('flicker').onclick=()=>{$('flicker').textContent=(flicker=!flicker)?'Flicker on':'Flicker off';weak.value=1;dip.value=1}

let worker,scheduled=null,prepared=null,canPrepare=true
const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
function cancelStage(){
 worker?.terminate();worker=null;scheduled=null;prepared=null
}
function prefetch(n){
 if(!canPrepare||scheduled===n||n>=order.length)return
 cancelStage()
 try{
   const job=worker=new Worker(new URL('./stage.js?v=6',import.meta.url),{type:'module'})
   scheduled=n
   job.onmessage=({data})=>{
     if(job!==worker)return
     prepared=data;job.terminate();worker=null
   }
   job.onerror=()=>{if(job===worker){canPrepare=false;cancelStage()}}
   job.postMessage({level:n,seed:randomSeed()})
 }catch{canPrepare=false;cancelStage()}
}
function generate(){
 const cached=prepared?.level===level?prepared:null
 cancelStage()
 seed=cached?.seed??randomSeed()
 theme=themeFor(level)
 building.value=theme;waterline.value=theme===1?.24:0
 segments=theme?[]:home
 cam.fov=76;cam.updateProjectionMatrix()
 setAmbience(theme)
 const room=cached?.room??stage(seed,level)
 world=room.world
 if(cached)applyLighting(theme,cached.low,cached.reflected)
 hunt?.dispose();frights?.dispose()
 dispose?.()
 ;({scene,blocks,walls,meshes,dispose}=build(room,authored))
 indexBlocks()
 lastCell=-1;target=null;sink=0;formerView=false;quietFor=4
 blinkIn=3;blinkAge=5
 palette.value=0;weak.value=dip.value=1
 const i=world.exit,j=dirs.findIndex((d,k)=>world.links[i]>>k&1)
 green.value.set(S*X(i),1.5,S*Z(i))
 door.rotation.y=(1-j)*Math.PI/2
 door.position.set(green.value.x-1.30*Math.sin(door.rotation.y),1.22,green.value.z-1.30*Math.cos(door.rotation.y))
 scene.add(door)
 resetPosition()
 frights=createFrights({scene,material,theme,free,wallFree,sound:startle})
 hunt=createHunt({scene,theme,material,free,wallFree,grid:()=>next,W,mid,idx})
 routes()
 number=String(level).padStart(2,'0')
 $('label').textContent='LEVEL '+number+'   /   '+floors[theme][0]
 complete=false;$('title').textContent='BACKROOMS'
 $('floor').value=level
 $('resident').textContent=creatures[theme][0]
 $('advice').textContent=creatures[theme][1]
 $('intro').textContent=floors[theme][1]
 $('play').textContent='Enter floor →'
 map.hidden=true;tip.textContent='';render()
 if(active)prefetch(level+1)
}
function resetPosition(){
 x=0;z=theme?9.28:2.6;heading=theme?.094:.25;pitch=theme===1?-.11:-.045
 steps=travel=sink=0;marks=[[x,z]]
 wake.value.set(0,0,50);oldWake.value.copy(wake.value)
}
const oldFrame=$('old'),notice=$('notice')
let overlay=null,card=null
function announce(text){
 notice.textContent=text
 card?.cancel()
 card=notice.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none',offset:.2},{opacity:1,offset:.68},{opacity:0}],{duration:2850})
}
// Carry the old view across the threshold. Animate the captured frame on
// the compositor while the next room's mesh batches and light map are attached.
function descend(n){
 if(transfer||!(n>0))return
 transfer={age:0,n}
 map.hidden=true;tip.textContent=''
 pursuit(0,0,false)
 cue('level')
}
function cross(dt){
 const tr=transfer
 tr.age+=dt
 if(tr.age<.34){
   const k=Math.min(1,tr.age/.34)
   cam.fov=76+6*k*k;cam.updateProjectionMatrix()
   sink+=dt*.35
   render();return
 }
 if(!tr.switched){
   tr.switched=true
   render()
   oldFrame.width=canvas.width;oldFrame.height=canvas.height
   oldFrame.getContext('2d').drawImage(canvas,0,0)
   overlay?.cancel();oldFrame.hidden=false
   overlay=oldFrame.animate([{transform:'scale(1)',filter:'blur(0px)',opacity:1},{transform:'scale(1.13)',filter:'blur(4px)',opacity:.97,offset:.34},{transform:'scale(1.28)',filter:'blur(10px)',opacity:0}],{duration:1100,fill:'forwards'})
   overlay.onfinish=()=>oldFrame.hidden=true
   if(level+tr.n>=order.length){
     // The last landing has a real ending. The selector remains available.
     transfer=null;pause();cancelStage();hunt.reset()
     complete=true
     $('title').textContent='DAYLIGHT'
     $('play').textContent='Start at 00 →'
     $('label').textContent='SURFACE    /    EXIT FOUND'
     $('intro').textContent='The last door opens. For the first time, the fluorescent hum is gone.'
     $('resident').textContent='You made it out'
     $('advice').textContent='Choose any floor to explore another layout.'
   }else{
     level+=tr.n;generate()
     announce('LEVEL '+number+'   /   '+floors[theme][0])
   }
   cam.fov=76;cam.updateProjectionMatrix()
   render()
 }
 if(tr.age>=.71)transfer=null
}
function selectFloor(n){
 if(!gameReady)return
 transfer=null;level=n;card?.cancel();overlay?.cancel();oldFrame.hidden=true;generate()
}
$('floor').onchange=()=>selectFloor(Number($('floor').value))
function passage(t){
 const along=(x-t.x)*dx[t.dir]+(z-t.z)*dz[t.dir]
 const cross=(x-t.x)*dz[t.dir]-(z-t.z)*dx[t.dir]
 const facing=-Math.sin(heading)*dx[t.dir]-Math.cos(heading)*dz[t.dir]
 return along<=0&&along>-.94&&Math.abs(cross)<.58&&facing>.84&&Math.abs(pitch)<1.04
}
function events(dt){
 const cell=id(Math.round(x/S),Math.round(z/S)),t=world.steps.get(cell)
 let hint=0,pan=0
 target=null
 for(const s of world.secrets){
   if(s.opening){
     if(s.rise<s.height){
       const prev=s.rise
       s.rise=Math.min(s.height,s.rise+dt*1.98)
       s.panel.position.y=s.rise
       if(s.rise>=s.height)s.panel.visible=false
       if(prev<2&&s.rise>=2)routes()
     }
   }else{
     if(passage(s))target=s
     const u=s.x-x,v=s.z-z,d=Math.hypot(u,v)
     const strength=cell===s.entry?1-d/1.75:0
     if(strength>hint){
       hint=strength
       pan=clamp((Math.cos(heading)*u-Math.sin(heading)*v)/Math.max(d,1),-.92,.92)
     }
   }
 }
 sink=0
 if(t&&t.opening){
   const u=(x-X(cell)*S)*dx[t.face]+(z-Z(cell)*S)*dz[t.face]
   sink=clamp((1.4+u)*.56,0,1.4)
   if(u>.81){descend(t.skip);return}
 }
 const dark=darkness(x,z)
 updateSound(dt,dark,hint,scares,pan)
 if(flicker){
   blinkIn-=dt;blinkAge+=dt
   if(blinkIn<=0){
     blinkAge=0;blinkIn=3.7+Math.random()*6.5
     if(dark<.7)cue('flicker')
   }
   weak.value=1-.62*Math.max(0,1-Math.abs(blinkAge-.14)/.14,1-Math.abs(blinkAge-.54)/.21)
 }
 dip.value=1
 for(const p of world.props){
   const dist=Math.hypot(p.x-x,p.z-z)
   if(scares&&!p.rang&&p.type===0&&dist<12.5&&dist>6.2){
     p.rang=true;cue('phone')
   }
 }
 if(scares){
   const run=!!(keys.ShiftLeft||keys.ShiftRight)
   const h=hunt.tick(dt,{x,z,heading,pitch,run,torch:torch.value,dark,aspect:cam.aspect,occupied:!!frights.mode||!map.hidden})
   pursuit(h.intensity,h.pan,h.step)
   // Never stage a second figure across the line of a real pursuit.
   quietFor-=dt
   const body=hunt.body
   const u=body.position.x-x,v=body.position.z-z,d=Math.hypot(u,v)
   let seen=body.visible&&d<31&&(-Math.sin(heading)*u-Math.cos(heading)*v)>.32*d
   if(seen)for(let i=.16;i<d;i+=.15)if(!free(x+u*i/d,z+v*i/d,.07)){seen=false;break}
   if(seen&&!formerView&&quietFor<=0&&d<21&&map.hidden){
     if(Math.random()<.5)startle(Math.random()<.45?'breath':'rustle',h.pan)
     else if(Math.random()<.55)cue('glimpse')
     quietFor=10+Math.random()*12
   }
   formerView=seen
   frights.tick(dt,{x,z,heading,pitch,aspect:cam.aspect,dark},seen||h.peek||h.intensity>.48||!map.hidden||!!t)
   if(flicker)dip.value=1-.23*frights.dim
 }
 tip.textContent=near()?'E   ENTER '+destination(level+1):target?'E   PUSH THE CRACK':t?'STAIRS   /   '+destination(level+t.skip):''
}
function pause(){
 active=false;keys={};menu.hidden=false;map.hidden=hud.hidden=true;tip.textContent=''
 $('play').textContent='Resume →';pauseSound()
 if(document.pointerLockElement)document.exitPointerLock()
}
function start(){
 if(complete)selectFloor(0)
 active=true;menu.hidden=true;hud.hidden=false;startSound(sound)
 if(!scheduled)prefetch(level+1)
 canvas.requestPointerLock?.()?.catch(()=>{})
}
$('play').onclick=start
$('new').onclick=()=>{selectFloor(level);start()}
$('previous').onclick=()=>selectFloor((level+order.length-1)%order.length)
$('following').onclick=()=>selectFloor((level+1)%order.length)
$('audio').onclick=()=>{$('audio').textContent=(sound=!sound)?'Sound on':'Sound off'}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&active)pause()}
onblur=()=>{if(active)pause()}
canvas.onclick=()=>{if(active&&!document.pointerLockElement)canvas.requestPointerLock?.()?.catch(()=>{})}
onmousemove=e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>250)return;if(active&&!transfer&&(document.pointerLockElement||e.buttons)){heading-=e.movementX*.0022;pitch=clamp(pitch-e.movementY*.0022,-1.48,1.48)}}
const near=()=>Math.hypot(x-green.value.x,z-green.value.z)<1.35
onkeydown=e=>{
 if(!active)return
 if(e.code==='Escape'){pause();return}
 if(transfer)return
 const k=e.code;keys[k]=1;if(e.repeat)return
 if(k==='KeyF')torch.value=1-torch.value
 if(k==='KeyM')map.hidden=!map.hidden
 if(k==='KeyH'){help=!help;map.hidden=false}
 if(k==='KeyE'){
   if(near())descend(1)
   else if(target&&!target.opening&&passage(target)){target.opening=true;cue('secret');prefetch(level+target.skip)}
 }
}
onkeyup=e=>keys[e.code]=0
// Any straight sightline through a grid crosses cells monotonically.
// Keep the chunks touched by those cells, including their shared walls.
let lastCell=-1
function visibility(){
 const start=id(Math.round(x/S),Math.round(z/S))
 if(lastCell===start)return
 lastCell=start
 const q=[start],seen=new Set(q),visible=new Set()
 const radius=i=>Math.abs(X(i)-X(start))+Math.abs(Z(i)-Z(start))
 for(const i of q){
   for(const a of [-.65,.65])for(const b of [-.65,.65])
     visible.add(Math.floor((X(i)+a)/4)+','+Math.floor((Z(i)+b)/4))
   if(radius(i)>24)continue
   dirs.forEach((d,j)=>{
     const to=i+d
     if((world.links[i]>>j&1)&&!seen.has(to)&&radius(to)>radius(i)){seen.add(to);q.push(to)}
   })
 }
 for(const m of meshes)m.visible=visible.has(m.name)
 const show=!theme&&q.some(hub)
 for(const m of authored)m.visible=show
 door.visible=seen.has(world.exit)
}
function render(){
 visibility()
 const spot=frights.body.position
 outage.value[0]=spot.x;outage.value[1]=spot.z;outage.value[2]=5.6
 outage.value[3]=scares&&flicker&&!transfer?frights.blackout:0
 cam.position.set(x,1.58-sink+.024*Math.sin(steps*7),z)
 cam.rotation.set(pitch,heading,scares&&flicker?frights.roll:0,'YXZ')
 cam.updateMatrixWorld()
 const actor=frights.body.visible?frights.body:hunt.body.visible?hunt.body:null
 castResident(renderer,actor,cam,material)
 // Planar reflection across the actual surface, clipped at the waterline.
 if((theme===1||theme===3)&&cam.position.y>waterline.value+.03){
   mirror.fov=cam.fov;mirror.updateProjectionMatrix()
   mirror.position.set(x,2*waterline.value-cam.position.y,z)
   mirror.rotation.set(-pitch,heading,0,'YXZ')
   passMirror.value=1;mirrorMap.value=null
   renderer.setRenderTarget(targetMap);renderer.render(scene,mirror)
   renderer.setRenderTarget(null)
   mirrorMap.value=targetMap.texture;passMirror.value=0
 }else mirrorMap.value=null
 renderer.render(scene,cam)
}
let prev=0
function tick(time){
 requestAnimationFrame(tick)
 const elapsed=(time-prev)/1000,dt=Math.min(.07,elapsed);prev=time
 // Reduce pixel work on sustained slow frames. Ignore tabs waking up and
 // level loads. Ease back toward native resolution when the GPU catches up.
 if(active&&!transfer&&elapsed>0&&elapsed<.32){
   totalTime+=elapsed;frames++
   if(totalTime>2.5&&frames>=20){
     const rate=frames/totalTime,was=quality
     if(rate<28)quality=Math.max(.62,quality-.12)
     if(rate>53)quality=Math.min(1,quality+.06)
     frames=totalTime=0
     if(was!==quality)resize()
   }
 }
 if(!active)return
 clock.value+=dt
 wake.value.z+=dt;oldWake.value.z+=dt
 if(transfer){cross(dt);return}
 const key=k=>keys[k]||0
 heading+=(key('ArrowLeft')-key('ArrowRight'))*dt*2
 pitch=clamp(pitch+(key('ArrowUp')-key('ArrowDown'))*dt*1.4,-1.48,1.48)
 const a=key('KeyW')-key('KeyS'),b=key('KeyD')-key('KeyA')
 if(a||b){
  const speed=dt*(theme===1?.88:1)*(key('ShiftLeft')||key('ShiftRight')?5.9:3.25)/Math.hypot(a,b)
  const dx=(b*Math.cos(heading)-a*Math.sin(heading))*speed/3,dz=(-a*Math.cos(heading)-b*Math.sin(heading))*speed/3
  const oldX=x,oldZ=z
  for(let i=0;i<3;i++){if(free(x+dx,z))x+=dx;if(free(x,z+dz))z+=dz}
  const len=Math.hypot(x-oldX,z-oldZ);steps+=len;travel+=len
  const run=key("ShiftLeft")||key("ShiftRight")
  const stride=run?1.48:1.26
  if(travel>=stride){
    travel-=stride;foot(run)
    if(theme===1){oldWake.value.copy(wake.value);wake.value.set(x,z,0)}
    marks.push([x,z]);if(marks.length>5000)marks.shift()
  }
 }
 const status='LEVEL '+number+'   '+floors[theme][0]+'  /  '+Math.floor(steps)+' M   ·   M MAP'+(torch.value?'   ·   LIGHT ON':'')
 if(hud.textContent!==status)hud.textContent=status
 events(dt)
 if(!map.hidden)drawMap()
 render()
}
Promise.all([model(),loadFinishes()]).then(()=>{parts(maps,authored);material=surface(6,maps[1]);generate();gameReady=true;$('floor').disabled=$('previous').disabled=$('following').disabled=false;$('play').disabled=$('new').disabled=false;requestAnimationFrame(tick)}).catch(e=>{$('label').textContent='Load failed · '+e.message;console.error(e)})
