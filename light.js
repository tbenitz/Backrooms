import * as T from './lib/three.js?v=4'
import {N,S,X,Z,gates} from './layout.mjs?v=4'

// One small CPU light bake per floor. Each working troffer casts rays on the
// footprint of the walls. Store separate low and high irradiance, the weak
// circuit's share, and contact occlusion. No per-lamp draw calls.
const B=10, W=N*B, R=B/S
export const field=new T.DataTexture(new Uint8Array(W*W*4),W,W)
field.magFilter=field.minFilter=T.LinearFilter
export const spill=new T.DataTexture(new Uint8Array(W*W*4),W,W)
spill.magFilter=spill.minFilter=T.LinearFilter
let activeTheme=0
export function applyLighting(theme,low,reflected){
 activeTheme=theme
 field.image.data=low;spill.image.data=reflected
 field.needsUpdate=spill.needsUpdate=true
}
export function bake(world,blocks){
 activeTheme=world.theme
 const occupied=new Uint8Array(W*W),ao=new Float32Array(W*W)
 const rgb=new Float32Array(W*W*3),out=field.image.data
 for(let [a,b,c,d,soft] of blocks){
  a=a*R+W/2-.5;b=b*R+W/2-.5;c=c*R+W/2-.5;d=d*R+W/2-.5
  for(let u=Math.max(0,Math.floor(a-6));u<=Math.min(W-1,c+6);u++)
  for(let v=Math.max(0,Math.floor(b-6));v<=Math.min(W-1,d+6);v++){
   const i=u+v*W,du=Math.max(0,a-u,u-c),dv=Math.max(0,b-v,v-d),r2=du*du+dv*dv
   if(r2<.27&&!soft)occupied[i]=1
   ao[i]=Math.max(ao[i],(soft?.82:1)/(1+r2*.34))
  }
 }
 function light(i,faulty,strength){
  const x=(X(i)+N/2)*B-.5,z=(Z(i)+N/2)*B-.5
  const scale=world.heights[i]/2.7
  for(let v=Math.max(0,z-22.5);v<Math.min(W,z+22.5);v++)
  for(let u=Math.max(0,x-22.5);u<Math.min(W,x+22.5);u++){
   const j=u+v*W,dx=x-u,dz=z-v,r=(dx*dx+dz*dz)/(R*R)
   if(r>39||occupied[j])continue
   const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz)))
   let hit=false
   for(let k=1;k<n;k++){
    if(occupied[Math.round(u+dx*k/n)+W*Math.round(v+dz*k/n)]){hit=true;break}
   }
   if(hit)continue
   const p=strength*(1-r/39)
   const base=p/(1+r/(7*scale))
   rgb[3*j]+=base
   rgb[3*j+1]+=p/(1+r/2.9)
   if(faulty)rgb[3*j+2]+=base
  }
 }
 world.lamps.forEach((n,i)=>{if(n)light(i,n===2,1)})
 for(const i of gates)light(i,false,.5)
 // Filter indirect light with a separable kernel.
 const tmp=new Float32Array(rgb.length)
 for(let axis of [3,3*W])for(let j=2*axis;j<rgb.length-2*axis;j++){
   const src=axis===3?rgb:tmp,dst=axis===3?tmp:rgb
   dst[j]=(src[j-2*axis]+src[j+2*axis]+4*(src[j-axis]+src[j+axis])+6*src[j])/16
 }
 for(let j=0;j<W*W;j++){
   const f=rgb[j*3],h=rgb[j*3+1]
   out[4*j]=Math.min(255,255*(1-Math.exp(-1.26*f)))
   out[4*j+1]=Math.min(255,255*(1-Math.exp(-2*h)))
   out[4*j+2]=Math.min(255,255*rgb[j*3+2]/(.02+f))
   out[4*j+3]=255*ao[j]
 }
 // Cool phosphor reflected on the carpet and paper. Store the height
 // and distance in a small texture, reusing it as the screens animate.
 const bounce=spill.image.data
 bounce.fill(0)
 for(const p of world.props){
  if(p.type!==1&&p.type!==7)continue
  const a=(X(p.i)+N/2)*B-.5,b=(Z(p.i)+N/2)*B-.5
  for(let u=Math.max(0,a-9.5);u<=Math.min(W-1,a+9.5);u++)
  for(let v=Math.max(0,b-9.5);v<=Math.min(W-1,b+9.5);v++){
    const j=u+v*W,du=(u-a)/R,dv=(v-b)/R
    const across=du*(p.x-X(p.i)*S)+dv*(p.z-Z(p.i)*S)
    if(across>1.1||occupied[j])continue
    const intensity=Math.max(0,1-(du*du+dv*dv)/6)**2
    bounce[j*4]=Math.round(255*intensity*(p.type===1?1:.48))
    bounce[j*4+1]=p.type===1?79:143
  }
 }
 spill.needsUpdate=field.needsUpdate=true
}
export function darkness(x,z){
 if(!activeTheme&&Math.max(Math.abs(x),Math.abs(z))<12.6)return .07
 const i=Math.floor(x*R+W/2)+W*Math.floor(z*R+W/2)
 return 1-(field.image.data[i*4]||0)/255
}
