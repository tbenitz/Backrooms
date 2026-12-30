import {makeStalker} from './apparition.js?v=5'

const cap=n=>Math.max(0,Math.min(1,n))
const sign=()=>Math.random()<.5?-1:1
const smooth=n=>cap(n)**2*(3-2*cap(n))

// Search a fan inside the current view. Check sight to a centre point
// and sweep the actor's footprint over its entire proposed path.
export function stageFright({x,z,heading,aspect=1.6},free,mode){
 const side=sign(), width=Math.min(.61,Math.atan(.63*aspect))
 let best,score=-1
 for(const k of [.48,-.48,.83,-.83,.23,-.23,0,1,-1]){
   const a=heading+side*k*width,u=-Math.sin(a),v=-Math.cos(a)
   let reach=0
   for(let d=.15;d<14;d+=.15){
     if(!free(x+d*u,z+d*v,.09))break
     reach=d
   }
   if(reach<6.8)continue
   const cross=mode==='cross'
   const sx=cross?-v*side:-u,sz=cross?u*side:-v
   for(let d=Math.min(12.7,reach-.5);d>=6.3;d-=1.34){
     const X=x+d*u,Z=z+d*v
     if(!free(X,Z,.46))continue
     function room(direction,limit){
       let n=0
       while(n+.1<=limit&&free(X+(n+.1)*direction*sx,Z+(n+.1)*direction*sz,.41))n+=.1
       return n
     }
     const before=cross?room(-1,4.6):0
     const after=room(1,cross?4.6:d-4.55)
     if(cross?(before<.72||after<.72||before+after<3.2):after<1.4)continue
     const rank=(cross?before+after:after)+Math.random()*1.8-Math.abs(k)*1.4
     if(rank<=score)continue
     score=rank
     best={mode,x:X-before*sx,z:Z-before*sz,sx,sz,side,length:before+after}
   }
 }
 return best
}

export function createFrights({scene,material,theme,free,sound}){
 const {body,animate}=makeStalker(material,theme)
 scene.add(body)
 const p=body.position
 let wait,last,active,time=0,knock,roll,falloff,failed,blackout
 function reset(){
   active=null;body.visible=false;wait=4.2+Math.random()*2.4
   roll=falloff=failed=blackout=0;knock=6+Math.random()*5
 }
 reset()
 function end(){
   active=null;body.visible=false;wait=13+Math.random()*13
 }
 function hit(kind,pan){
   sound(kind,pan)
   roll=(pan>=0?1:-1)*(kind==='slam'?.014:.009)
   falloff=1
 }
 function tick(dt,player,blocked){
   time+=dt
   roll*=Math.exp(-dt*11)
   blackout=Math.max(0,blackout-dt*3.9)
   falloff=Math.max(0,falloff-dt*3.15)
   if(blocked){
     if(active)end()
     wait=Math.max(wait,2.1)
     return
   }
   const {x,z,heading,pitch,dark}=player
   if(!active){
     wait-=dt*(1+dark*.35)
     knock-=dt
     if(wait>0||Math.abs(pitch)>.49)return
     const modes=['cross','rush','stare'].filter(m=>m!==last)
     const mode=modes[Math.floor(Math.random()*modes.length)]
     let plan=stageFright(player,free,mode)
     if(!plan&&mode==='cross')plan=stageFright(player,free,last==='rush'?'stare':'rush')
     if(!plan){
       // A blind turn has no place to stage a figure. Let the wall
       // take an impact behind the player and try again farther on.
       failed++
       if(failed>=3&&knock<=0){
         hit('slam',sign()*.89);knock=20;wait=3.2
       }else wait=.44
       return
     }
     failed=0;last=plan.mode
     active={...plan,age:0,distance:0,fired:false}
     p.set(plan.x,0,plan.z)
     const pan=panOf(x,z,heading)
     sound('rustle',pan)
   }
   const a=active
   a.age+=dt
   // The warning scrape gives the player time to turn. These locations
   // stay fixed in the building, including after looking away.
   const t=a.age-.24
   if(t<0){
     blackout=.95*smooth(a.age/.21)
     return
   }
   if(t<.2)blackout=.95*(1-smooth(t/.2))
   const cross=a.mode==='cross',stare=a.mode==='stare'
   const delay=stare?.84:cross?0:.14
   const span=cross?a.length/7.45:stare?.34:a.length/7.8
   const progress=cap((t-delay)/span)
   const dist=a.length*(stare?.33:1)*(cross?progress:progress**1.45)
   p.set(a.x+a.sx*dist,0,a.z+a.sz*dist)
   const d=Math.hypot(p.x-x,p.z-z)
   if(d<4.18||t>delay+span+.085){
     if(body.visible)blackout=.94
     end();return
   }
   blackout=Math.max(blackout,.95*smooth((t-delay-span+.04)/.125))
   body.visible=true
   const pan=panOf(x,z,heading)
   const velocity=(dist-a.distance)/Math.max(dt,.001)
   if(!a.fired&&t>=delay){
     a.fired=true;hit(cross?'slam':stare?'gasp':'snarl',pan)
   }
   if(Math.floor(a.distance)!==Math.floor(dist))sound('step',pan)
   a.distance=dist
   const turn=stare?1-smooth((t-.45)*9):0
   body.rotation.set(0,Math.atan2(a.sx,a.sz)+a.side*turn*1.16,stare?-.13*a.side*smooth((t-.57)*5):0,'YXZ')
   animate(time,dist*2.74,velocity,cross?-.7*a.side:-a.side*turn*.62,progress>0)
 }
 function panOf(x,z,h){
   return Math.max(-1,Math.min(1,1.7*((p.x-x)*Math.cos(h)-(p.z-z)*Math.sin(h))/Math.max(.1,Math.hypot(p.x-x,p.z-z))))
 }
 function dispose(){
   scene.remove(body)
   body.traverse(node=>node.geometry?.dispose())
 }
 return {tick,dispose,reset,body,get roll(){return roll},get dim(){return falloff*falloff},
   get blackout(){return blackout},get mode(){return active?.mode}}
}
