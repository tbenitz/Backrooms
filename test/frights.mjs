import {strict as assert} from 'node:assert'
import {Scene,MeshBasicMaterial} from '../lib/three.js?v=6'
import {stageFright,createFrights} from '../frights.js?v=6'
import {findCorner,peekPose,timedCorner} from '../cover.js?v=6'
const scene=new Scene(),material=new MeshBasicMaterial()
const player={x:0,z:0,heading:0,pitch:0,dark:0,aspect:1.6}
const box=(x,z,r)=>Math.max(Math.abs(x),Math.abs(z))<17-r
const blind=(x,z,r)=>z>r-2
const passage=(x,z,r)=>Math.abs(x)<1.42-r&&z>r-14
const corner=(x,z,r)=>box(x,z,r)&&!(x>1-r&&z<r-7.8&&z>-8-r)
let seed=95237
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const modes=['cross','stare','rush','blink','double','peek']
for(const mode of modes){
  assert(!stageFright(player,blind,mode))
  const a=stageFright(player,passage,mode)
  if(['cross','double','peek'].includes(mode)){assert(!a);continue}
  assert(a)
  for(let t=0;t<a.length;t+=.05)assert(passage(a.x+t*a.sx,a.z+t*a.sz,.4))
}
const plan=timedCorner(findCorner(player,corner))
const occluded=(x,z)=>x*7.8/-z>1
const pose=new Scene()
assert(occluded(plan.x,plan.z))
peekPose(plan,plan.reveal,player,pose,()=>{},1)
assert(!occluded(pose.position.x,pose.position.z))
assert(Math.abs(pose.rotation.z)>.1)
assert(peekPose(plan,7,player,pose,()=>{},7))
assert(occluded(pose.position.x,pose.position.z))
for(let theme=0;theme<16;theme++){
 const sounds=[],seen=new Set()
 const f=createFrights({scene,material,theme,free:corner,sound:(s,p)=>{
    sounds.push(s);assert(Math.abs(p)<=1)
 }})
 for(let i=0;i<220;i++)f.tick(.05,player,true)
 assert(!f.body.visible&&!sounds.length)
 for(let i=0;i<27000;i++){
    f.tick(.05,player,false)
    assert(f.blackout>=0&&f.blackout<=1)
    if(f.body.visible){
      seen.add(f.mode)
      const {x,z}=f.body.position
      assert(corner(x,z,.4)&&Math.hypot(x,z)>=8)
    }
    if(seen.size===6&&new Set(sounds).size>=5)break
 }
 assert.equal(seen.size,6)
 assert(new Set(sounds).size>=5)
 if(f.body.visible){
   const {x,z}=f.body.position
   f.tick(.05,{...player,x,z},false)
   assert(!f.body.visible)
 }
 f.reset();assert(!f.body.visible&&f.blackout===0)
 f.dispose();assert.equal(scene.children.length,0)
}
console.log('Six visual scares, full cover, distance, directional sound and resets verified')
