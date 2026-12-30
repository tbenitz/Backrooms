import {strict as assert} from 'node:assert'
import {Scene,MeshBasicMaterial} from '../lib/three.js?v=5'
import {stageFright,createFrights} from '../frights.js?v=5'

const scene=new Scene(),material=new MeshBasicMaterial()
const player={x:0,z:0,heading:0,pitch:0,dark:0,aspect:1.6}
const box=(x,z,r)=>Math.max(Math.abs(x),Math.abs(z))<17-r
const blind=(x,z,r)=>z>r-2
const passage=(x,z,r)=>Math.abs(x)<1.42-r&&z>r-12
let seed=95237
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const mode of ['cross','stare','rush']){
  assert(!stageFright(player,blind,mode))
  const a=stageFright(player,passage,mode)
  if(mode==='cross'){assert(!a);continue}
  assert(a)
  for(let t=0;t<a.length;t+=.05)assert(passage(a.x+t*a.sx,a.z+t*a.sz,.4))
}
for(let theme=0;theme<16;theme++){
  const sounds=[],seen=new Set()
  const f=createFrights({scene,material,theme,free:box,sound:(s,p)=>{
    sounds.push(s);assert(Math.abs(p)<=1)
  }})
  for(let i=0;i<220;i++)f.tick(.05,player,true)
  assert(!f.body.visible&&!sounds.length)
  for(let i=0;i<6500;i++){
    f.tick(.05,player,false)
    assert(f.blackout>=0&&f.blackout<=1)
    if(f.body.visible){
      seen.add(f.mode)
      const {x,z}=f.body.position
      assert(box(x,z,.4)&&Math.hypot(x,z)>=4.18)
    }
    if(seen.size===3&&sounds.includes('gasp')&&sounds.includes('slam')&&sounds.includes('snarl'))break
  }
  assert.equal(seen.size,3)
  assert(sounds.includes('gasp')&&sounds.includes('slam')&&sounds.includes('snarl'))
  f.reset();assert(!f.body.visible&&f.blackout===0)
  f.dispose();assert.equal(scene.children.length,0)
}
console.log('Scare paths, sound events and resets passed on 16 floors')
