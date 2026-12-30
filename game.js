import * as T from './lib/three.js'
import {layout,dirs,N,H,S,hub,id,X,Z,gates} from './layout.mjs'
const $=s=>document.getElementById(s),menu=$('menu'),canvas=$('view'),map=$('map'),hud=$('hud'),tip=$('tip')
const renderer=new T.WebGLRenderer({canvas,antialias:false}),cam=new T.PerspectiveCamera(76,1,.035,65)
cam.rotation.order='YXZ'
function resize(){
 const s=Math.min(1.5,devicePixelRatio,Math.sqrt(1400000/(innerWidth*innerHeight)))
 renderer.setSize(innerWidth*s,innerHeight*s,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
resize();onresize=resize
let scene,world,seed,level=0,x,z,heading,pitch,steps,travel,active=false,help=false,keys={},blocks=[],walls=[],meshes=[],maps,authored=[],segments=[]
const clock={value:0},torch={value:0},green={value:new T.Vector3()}
const vertex=`
varying vec3 v; varying vec2 st;
void main(){
 v=position;st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`
function surface(mode,tex){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock,torch,green,atlas:{value:tex}},vertexShader:vertex,fragmentShader:`
 uniform float clock,torch;
 uniform vec3 green;
 uniform sampler2D atlas;
 varying vec3 v; varying vec2 st;
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 void main(){
 vec2 a=abs(v.xz);
 vec3 eye=(viewMatrix*vec4(v,1.)).xyz;
 float d=length(eye);
 vec3 c;
 #define MODE ${mode}
 #if MODE == 0
 if(max(a.x,a.y)>12.82)discard;
 if(v.y>.015&&v.y<2.55&&((a.x>12.1&&a.y<1.05)||(a.y>12.05&&abs(v.x-2.8)<1.05)))discard;
 c=texture2D(atlas,st).rgb*1.21+vec3(.048,.038,.019);
 #elif MODE == 1
 if(max(a.x,a.y)>12.82)discard;
 c=vec3(.39,.34,.13);
 #elif MODE == 2
 c=vec3(1.,1.,.87);
 #else
 vec2 tile=floor(v.xz/5.6+.5);
 vec2 f=v.xz-tile*5.6;
 float r=hash(tile);
 float power=.64+.36*r;
 float pool=exp(-dot(f,f)*.185);
 float light=.55+.53*pool*power;
 if(r<.115)light=.55-.135*pool;
 float grain=hash(floor(v.xz*185.));
 if(st.x<.5){
   c=vec3(.51,.424,.202)*(.92+.16*grain);
   c+=.04*sin(v.x*.78+sin(v.z*2.))*sin(v.z*.7);
 }else if(st.x<1.5){
   vec2 g=abs(fract(v.xz/.7+.5)-.5);
   float grid=smoothstep(.47,.5,max(g.x,g.y));
   c=vec3(.455,.399,.207)*(.93+.14*grain-.52*grid);
   if(abs(f.x)<.324&&abs(f.y)<.324&&r>=.115)c=vec3(1.15,1.13,.92)/light;
   else c+=vec3(.23,.21,.16)*pool;
 }else{
   float u=v.x+v.z;
   vec2 uv=vec2(.02+abs(fract(u/3.44)-.5)*.26,.45-.205*v.y/2.7);
   c=texture2D(atlas,uv).rgb*vec3(1.32,1.35,1.5);
   c*=.97+.03*cos(3.74*u);
   vec2 pattern=vec2(u*8.,v.y*11.);
   pattern.x+=.5*mod(floor(pattern.y),2.);
   c*=1.-.105*(1.-smoothstep(.04,.19,length(fract(pattern)-.5)));
   c*=.74+.26*smoothstep(0.,.54,v.y);
   if(v.y<.16)c=vec3(.33,.30,.155)+.05*step(.135,v.y);
   if(v.y>2.63)c*=.7;
 }
 vec2 sector=floor((v.xz+8.)/24.);
 float tint=hash(sector);
 if(tint<.22)c*=vec3(.94,.97,1.09);
 if(tint>.79)c*=vec3(1.,.885,.77);
 c*=light;
 #endif
 float beam=1.-smoothstep(.08,.42,length(normalize(eye).xy));
 c+=torch*beam*vec3(.53,.50,.39)/(1.+.052*d*d);
 c+=vec3(.04,.48,.25)*exp(-1.1*distance(v,green));
 c*=.995+.005*sin(clock*92.);
 c=mix(c,vec3(.115,.097,.046),smoothstep(6.,42.,d));
 gl_FragColor=vec4(c,1.);
 }`})
}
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
     let lo=Math.min(a[u],b[u]),hi=Math.max(a[u],b[u])
     const part=(s,e)=>{if(e>s)segments.push(vert?[mid,s,mid,e]:[s,mid,e,mid])}
     if(Math.abs(mid)>12.05){
       const center=vert?0:S;part(lo,Math.min(hi,center-1.05));part(Math.max(lo,center+1.05),hi)
     }else segments.push([a.x,a.z,b.x,b.z])
   }
 }
 visit(0,new T.Matrix4())
}
let material
function build(){
 lastCell=-1;scene=new T.Scene();scene.background=new T.Color(0x211c0f)
 for(const m of meshes)m.geometry.dispose()
 meshes=[];blocks=[];walls=[]
 for(const m of authored)scene.add(m)
 const chunks=new Map()
 function box(x,z,w,h,y=0,top=2.7,kind=2){
   const key=Math.floor(x/11.2)+','+Math.floor(z/11.2)
   if(!chunks.has(key))chunks.set(key,{p:[],uv:[]})
   const {p,uv}=chunks.get(key)
   const a=x-w/2,b=x+w/2,c=z-h/2,d=z+h/2
   function face(A,B,C,D){p.push(...A,...B,...C,...C,...D,...A);for(let k=0;k<6;k++)uv.push(kind,0)}
   if(kind<2){face([a,y,c],[a,y,d],[b,y,d],[b,y,c]);return}
   if(y<2)blocks.push([a,c,b,d])
   face([a,y,c],[a,y,d],[a,top,d],[a,top,c]);face([b,y,c],[b,y,d],[b,top,d],[b,top,c])
   face([a,y,c],[b,y,c],[b,top,c],[a,top,c]);face([a,y,d],[b,y,d],[b,top,d],[a,top,d])
 }
 for(let i=0;i<N*N;i++){
   if(hub(i))continue
   const a=X(i)*S,b=Z(i)*S
   box(a,b,S,S,0,0,0);box(a,b,S,S,2.71,2.71,1)
   dirs.forEach((d,j)=>{
     if(world.links[i]>>j&1)return
     if(j===2&&X(i)>-H&&!hub(i+d)||j===3&&Z(i)>-H&&!hub(i+d))return
     const x=a+[1,0,-1,0][j]*S/2,z=b+[0,1,0,-1][j]*S/2
     box(x,z,j%2?S+.16:.16,j%2?.16:S+.16,0,2.72)
     walls.push([x,z,j%2])
   })
   if(world.zones[i]===3&&i%2===0)box(a,b,.29,S,2.29,2.72,3)
 }
 // Cover the baked (unlit) outside of the original perimeter.
 for(const sign of [-1,1]){
   for(const [lo,hi] of [[-12.96,-1.04],[1.04,12.96]])box(sign*12.92,(lo+hi)/2,.16,hi-lo,0,2.72)
   for(const [lo,hi] of [[-12.96,S-1.04],[S+1.04,12.96]])box((lo+hi)/2,sign*12.92,hi-lo,.16,0,2.72)
 }
 // Trim around the four cuts in the baked outer walls.
 for(const sign of [-1,1])for(const edge of [-1,1]){
   box(sign*12.49,edge*1.1,.76,.13,0,2.71)
   box(S+edge*1.1,sign*12.49,.13,.76,0,2.71)
 }
 for(const i of world.pillars)box((X(i)-.5)*S,(Z(i)-.5)*S,.68,.68,0,2.72)
 for(const [key,{p,uv}] of chunks){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3))
   geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
   const mesh=new T.Mesh(geo,material);mesh.name=key;scene.add(mesh);meshes.push(mesh)
 }
}
// Capsule footprint tested against generated wall bounds and authored wall slices.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function free(x,z,r=.245){
 for(const [a,b,c,d] of blocks)if(x>a-r&&x<c+r&&z>b-r&&z<d+r)return false
 if(Math.max(Math.abs(x),Math.abs(z))<14)for(const [a,b,c,d] of segments){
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
 for(const [a,b,c,d] of blocks){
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
 if([idx(x,z),...gates.map(i=>idx(X(i)*S,Z(i)*S))].some(i=>next[i]<0))throw Error('Blocked passage')
}
function drawMap(){
 const c=map.getContext('2d'),k=4.25
 c.clearRect(0,0,780,814);c.save();c.translate(390,390);c.scale(k,k)
 c.strokeStyle='#aeaa80';c.lineWidth=.29;c.beginPath()
 for(const [a,b,h] of walls){
  c.moveTo(a-(h?1.4:0),b-(h?0:1.4));c.lineTo(a+(h?1.4:0),b+(h?0:1.4))
 }
 for(const [a,b,d,e] of segments){c.moveTo(a,b);c.lineTo(d,e)}
 c.stroke();c.fillStyle='#77775b'
 for(const i of world.pillars)c.fillRect((X(i)-.5)*S-.34,(Z(i)-.5)*S-.34,.68,.68)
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
let number
function generate(){
 seed=crypto.getRandomValues(new Uint32Array(1))[0];world=layout(seed)
 material??=surface(3,maps[1]);build()
 const i=world.exit,j=dirs.findIndex((d,k)=>world.links[i]>>k&1)
 green.value.set(S*X(i),1.5,S*Z(i))
 door.rotation.y=(1-j)*Math.PI/2
 door.position.set(green.value.x-1.30*Math.sin(door.rotation.y),1.22,green.value.z-1.30*Math.cos(door.rotation.y))
 scene.add(door)
 x=0;z=2.6;heading=.25;pitch=-.045;steps=travel=0;marks=[[x,z]]
 routes()
 number=String(level).padStart(2,'0')
 $('label').textContent='LEVEL '+number+'   /   '+seed.toString(16).padStart(8,'0')
 map.hidden=true;tip.textContent='';render()
}
let audio,bus,sound=true
function hum(){
 if(!audio){
   audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination)
   for(const hz of [59.9,120,120.45,241]){
     const wave=audio.createOscillator(),g=audio.createGain()
     wave.frequency.value=hz;g.gain.value=hz===241?.006:.023;wave.connect(g).connect(bus);wave.start()
   }
 }
 audio.resume();bus.gain.value=sound?1:0
}
function foot(){
 const wave=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 wave.type='triangle';wave.frequency.setValueAtTime(104,t);wave.frequency.exponentialRampToValueAtTime(34,t+.14)
 g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.0001,t+.15)
 wave.connect(g).connect(bus);wave.start();wave.stop(t+.16)
}
function pause(){
 active=false;keys={};menu.hidden=false;map.hidden=hud.hidden=true;tip.textContent=''
 $('play').textContent='Resume →';if(audio)audio.suspend()
 if(document.pointerLockElement)document.exitPointerLock()
}
function start(){
 active=true;menu.hidden=true;hud.hidden=false;hum()
 canvas.requestPointerLock?.()?.catch(()=>{})
}
$('play').onclick=start
$('new').onclick=()=>{level=0;generate();start()}
$('audio').onclick=()=>{$('audio').textContent=(sound=!sound)?'Sound on':'Sound off'}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&active)pause()}
onblur=pause
canvas.onclick=()=>{if(active&&!document.pointerLockElement)canvas.requestPointerLock?.()?.catch(()=>{})}
onmousemove=e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>250)return;if(active&&(document.pointerLockElement||e.buttons)){heading-=e.movementX*.0022;pitch=clamp(pitch-e.movementY*.0022,-1.48,1.48)}}
const near=()=>Math.hypot(x-green.value.x,z-green.value.z)<1.35
onkeydown=e=>{
 if(!active)return
 const k=e.code;keys[k]=1;if(e.repeat)return
 if(k==='Escape')pause()
 if(k==='KeyF')torch.value=1-torch.value
 if(k==='KeyM')map.hidden=!map.hidden
 if(k==='KeyH'){help=!help;map.hidden=false}
 if(k==='KeyE'&&near()){level++;generate()}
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
 const show=q.some(hub)
 for(const m of authored)m.visible=show
 door.visible=seen.has(world.exit)
}
function render(){
 visibility()
 cam.position.set(x,1.58+.024*Math.sin(steps*7),z)
 cam.rotation.set(pitch,heading,0,'YXZ')
 renderer.render(scene,cam)
}
let prev=0
function tick(time){
 requestAnimationFrame(tick)
 const dt=Math.min(.07,(time-prev)/1000);prev=time
 if(!active)return
 clock.value=time*.001
 const key=k=>keys[k]||0
 heading+=(key('ArrowLeft')-key('ArrowRight'))*dt*2
 pitch=clamp(pitch+(key('ArrowUp')-key('ArrowDown'))*dt*1.4,-1.48,1.48)
 const a=key('KeyW')-key('KeyS'),b=key('KeyD')-key('KeyA')
 if(a||b){
  const speed=dt*(key('ShiftLeft')||key('ShiftRight')?5.9:3.25)/Math.hypot(a,b)
  const dx=(b*Math.cos(heading)-a*Math.sin(heading))*speed/3,dz=(-a*Math.cos(heading)-b*Math.sin(heading))*speed/3
  const oldX=x,oldZ=z
  for(let i=0;i<3;i++){if(free(x+dx,z))x+=dx;if(free(x,z+dz))z+=dz}
  const len=Math.hypot(x-oldX,z-oldZ);steps+=len;travel+=len
  if(travel>.86){travel=0;foot();marks.push([x,z]);if(marks.length>5000)marks.shift()}
 }
 hud.textContent='LEVEL '+number+'  /  '+Math.floor(steps)+' M   ·   M MAP'+(torch.value?'   ·   LIGHT ON':'')
 tip.textContent=near()?'E   DESCEND TO NEXT FLOOR':''
 if(!map.hidden)drawMap()
 render()
}
model().then(()=>{generate();$('play').disabled=$('new').disabled=false;requestAnimationFrame(tick)}).catch(e=>{$('label').textContent='Load failed · '+e.message;console.error(e)})
