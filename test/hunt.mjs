import {strict as assert} from 'node:assert'
import {createHunt} from '../hunt.js'
import {creatures} from '../bestiary.mjs'
import {Scene,MeshBasicMaterial} from '../lib/three.js?v=6'

const W=155,mid=(W-1)/2,idx=(x,z)=>mid+Math.round(x/.4)+(mid+Math.round(z/.4))*W
const scene=new Scene(),material=new MeshBasicMaterial()
let random=936684
Math.random=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296)
function trial(theme,walls=[]){
 const free=(x,z,r=.245)=>Math.max(Math.abs(x),Math.abs(z))<30-r&&
   !walls.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r)
 const mask=new Int32Array(W*W)
 for(let i=0;i<mask.length;i++){
   if(!free((i%W-mid)*.4,(Math.floor(i/W)-mid)*.4,.32))mask[i]=-2
 }
 const h=createHunt({scene,material,theme,free,grid:()=>mask,W,mid,idx})
 const body=h.body,p=body.position
 const player={x:0,z:0,dark:.1,heading:0,torch:false,run:false}
 let frames=0,steps=0,peeks=0,hides=0
 function tick(dt=.05){
   const visible=body.visible
   const t=h.tick(dt,player)
   assert(t.intensity>=0&&t.intensity<=1&&Math.abs(t.pan)<=1)
   assert.equal(typeof t.step,'boolean')
   assert(!('caught' in t))
   if(body.visible){
     frames++
     if(t.step)steps++
     if(t.peek)peeks++
     assert(free(p.x,p.z),'collision: '+theme)
     assert(Math.hypot(player.x-p.x,player.z-p.z)>=8,'breach '+theme)
     assert(Number.isFinite(body.rotation.y))
   }else if(visible)hides++
 }
 // A player who waits, backs up and then runs directly at a resident.
 for(let j=0;j<400;j++){player.occupied=true;tick();assert(!body.visible)}
 player.occupied=false
 for(let j=0;j<1900;j++){
   player.dark=j%157<106?.78:.11
   player.torch=j%113<53
   player.heading=j%155<98?0:Math.PI
   player.run=j%173>93
   player.x=Math.sin(j*.03)*.88
   player.z=Math.sin(j*.018)*1.65
   tick()
 }
 assert(frames>40&&hides>0)
 for(let j=0;j<450&&!body.visible;j++)tick()
 assert(body.visible)
 for(let j=0;j<75&&body.visible;j++){
   const a=Math.atan2(p.x-player.x,p.z-player.z)
   player.x+=.41*Math.sin(a);player.z+=.41*Math.cos(a);player.run=true;tick(.07)
 }
 assert(!body.visible,'must safely yield to player')
 h.reset();assert(!body.visible)
 h.dispose();assert.equal(scene.children.length,0)
 return {steps,peeks}
}
assert.equal(creatures.length,16)
let total=0,peeks=0
for(let theme=0;theme<16;theme++){
 const open=trial(theme)
 const w=trial(theme,[[1,-8,15,-7.8],[-14,-12,-2.5,-11.8]])
 total+=w.steps+open.steps
 peeks+=w.peeks
 console.log(creatures[theme][0],open.steps,w.steps,w.peeks)
}
assert(total>200&&peeks>30)
material.dispose()
console.log('16 residents stayed outside the 8 m boundary in open rooms and at corners')
