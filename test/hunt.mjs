// Run with node test/hunt.mjs. No WebGL context, audio or external assets.
import {strict as assert} from 'node:assert'
import {createHunt} from '../hunt.js'
import {creatures} from '../bestiary.mjs'
import {Scene,MeshBasicMaterial} from '../lib/three.js?v=4'

const W=155,mid=(W-1)/2,idx=(x,z)=>mid+Math.round(x/.4)+(mid+Math.round(z/.4))*W
const dt=.05,scene=new Scene(),material=new MeshBasicMaterial()
let random=936684
const originalRandom=Math.random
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
 function tick(){
   const t=h.tick(dt,player)
   assert(t.intensity>=0&&t.intensity<=1&&Math.abs(t.pan)<=1)
   assert.equal(typeof t.step,'boolean')
   if(body.visible)assert(free(p.x,p.z),'collision: '+theme)
   return t.caught
 }
 let count=0
 while(!body.visible&&++count*dt<18)tick()
 assert(body.visible)
 assert(Math.hypot(p.x,p.z)>10&&Math.hypot(p.x,p.z)<20)
 function play(seconds,action=()=>{}){
   for(let i=0;i<Math.round(seconds/dt);i++){
     action(i*dt)
     if(tick())return true
   }
   return false
 }
 function close(){
   h.reset();assert(!body.visible)
   h.dispose();assert.equal(scene.children.length,0)
 }
 return {player,body,p,play,close}
}
try{
 assert.equal(creatures.length,16)
 for(let theme=0;theme<16;theme++){
   const {p,player,play,close,body}=trial(theme)
   const [name,hint]=creatures[theme]
   assert(hint.split(' ').length>=8&&hint.split(' ').length<=15)
   const start=p.z
   switch(theme){
     case 0:
       assert(play(9));assert(Math.abs(p.z)>2.55)
       break
     case 1:
       assert(!play(3));assert.equal(p.z,start)
       player.run=true;play(1.6,()=>player.x+=.045);assert(p.z>start+3)
       break
     case 2:
       play(3);assert.equal(p.z,start)
       player.heading=Math.PI;assert(play(6))
       break
     case 3:
       play(3);assert(p.z>start+3)
       break
     case 4:{
       play(4.3);const stopped=p.z
       assert(!play(1.35));assert.equal(p.z,stopped)
       assert(play(4))
       break
     }
     case 5:
       play(2.3);assert.equal(p.z,start)
       player.torch=true;assert(play(6))
       break
     case 6:{
       play(3.8);const aimed=p.z
       play(.32);assert.equal(p.z,aimed)
       assert(play(2))
       break
     }
     case 7:
       player.heading=Math.PI;play(2.35);assert(p.z<start+1)
       player.heading=0;assert(play(6))
       break
     case 8:
       player.torch=true;play(2);assert(!body.visible)
       break
     case 9:
       play(2.5);assert(p.z<start+1)
       player.run=true;play(2.3,()=>player.x+=.18);assert(p.z>start+4)
       break
     case 10:
       play(2);assert.equal(p.z,start)
       player.dark=.98;assert(play(5))
       break
     case 11:{
       play(2.9);const winding=p.z
       play(.43);assert.equal(p.z,winding)
       assert(!play(3,()=>{if(player.x<6)player.x+=.245}))
       assert(Math.abs(p.x)<.05,'charge steered after committing')
       break
     }
     case 12:
       play(2.4);assert.equal(p.z,start)
       player.run=true;play(1.5,()=>player.x+=.17);assert(p.z>start+2)
       break
     case 13:{
       play(2);const hovering=p.z
       player.torch=true;play(.2);player.torch=false
       play(1.4);assert.equal(p.z,hovering)
       break
     }
     case 14:
       play(1.55);play(.68,()=>player.x+=.25)
       assert(p.x>0&&p.z>start+.4)
       break
     case 15:{
       play(4.85);const coiled=p.z
       play(.4);assert.equal(p.z,coiled)
       play(1.4);const resting=p.z;assert(resting>coiled+4.5)
       play(.85);assert.equal(p.z,resting)
       break
     }
   }
   console.log(name,'OK')
   close()
 }
 // A thin solid panel blocks tagging at point-blank range. Opening the
 // panel (as a secret passage does during play) allows contact again.
 const panel=[[1,-26,1.1,26]]
 const hidden=trial(3,panel)
 hidden.p.set(2.45,0,0)
 assert(!hidden.play(.3),'tag through a solid panel')
 panel.length=0
 assert(hidden.play(.1),'unobstructed tag')
 hidden.close()
 // Straight corridor with a 180-degree return. Even when the listener is
 // directly opposite, it must traverse the opening in the partition.
 const wall=[-1.2,-7,-1,30]
 const {player,p,play,close}=trial(0,[wall])
 player.heading=-Math.PI/2
 let rounded=false
 const caught=play(18,t=>{
   if(p.z< -7&&p.x< -1.2)rounded=true
   if(t<1.48)player.z-=.26
   else if(t<1.95)player.x-=.25
   else if(player.z<0)player.z+=.26
   player.run=true
 })
 assert(rounded&&caught,'did not route around the wall')
 close()
 console.log('All hunts passed')
}finally{
 material.dispose();Math.random=originalRandom
}
