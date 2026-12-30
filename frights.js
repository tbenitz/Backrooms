import {makeStalker} from './apparition.js?v=6'
import {between,buffer,ease,findCorner,timedCorner,peekPose} from './cover.js?v=6'

const cap=n=>Math.max(0,Math.min(1,n))
const sign=()=>Math.random()<.5?-1:1
const pick=a=>a[Math.floor(Math.random()*a.length)]

// Keep the motion fixed to a clear stretch of the actual floor. A
// crossing is staged perpendicular to the sightline, never on the lens.
export function stageFright(player,free,mode,wallFree=free){
 if(mode==='peek')return findCorner(player,free,wallFree)
 const {x,z,heading,aspect=1.6}=player
 const side=sign(),width=Math.min(.74,Math.atan(.65*aspect))
 let best,score=-1
 for(const k of [.48,-.48,.83,-.83,.23,-.23,0,1,-1]){
   const a=heading+side*k*width,u=-Math.sin(a),v=-Math.cos(a)
   let reach=0
   for(let d=.15;d<18.6;d+=.15){
     if(!free(x+d*u,z+d*v,.09))break
     reach=d
   }
   if(reach<10.1)continue
   const cross=mode==='cross'||mode==='double'
   const sx=cross?-v*side:-u,sz=cross?u*side:-v
   for(let d=Math.min(16.8,reach-.54);d>=9.55;d-=1.34){
     const X=x+d*u,Z=z+d*v
     if(!free(X,Z,.46))continue
     function room(direction,limit){
       let n=0
       while(n+.1<=limit&&free(X+(n+.1)*direction*sx,Z+(n+.1)*direction*sz,.41))n+=.1
       return n
     }
     const before=cross?room(-1,4.6):0
     const after=room(1,cross?4.6:d-9.3)
     if(cross&&(before<.72||after<.72||before+after<3.2))continue
     if(mode==='rush'&&after<2.15)continue
     const rank=(cross?before+after:after)+Math.random()*2.35+Math.abs(k)*(mode==='blink'?3:-1.3)
     if(rank<=score)continue
     score=rank
     best={mode,x:X-before*sx,z:Z-before*sz,sx,sz,side,length:before+after}
   }
 }
 return best
}

export function createFrights({scene,material,theme,free,wallFree,sound}){
 const {body,animate}=makeStalker(material,theme)
 scene.add(body)
 const p=body.position,recent=[]
 let wait,active,time=0,roll,falloff,failed,blackout,previousHeading
 function reset(){
   active=null;body.visible=false;wait=between(4.3,10.8)
   roll=falloff=failed=blackout=0;previousHeading=undefined
 }
 reset()
 function end(){
   active=null;body.visible=false
   wait=Math.random()<.17?between(3.3,6.5):between(10,29)
 }
 function hit(kind,pan){
   sound(kind,pan)
   if(kind==='slam'||kind==='snarl'){
     roll=(pan>=0?1:-1)*between(.003,.009)
     falloff=between(.5,1)
   }
 }
 function panOf(x,z,h){
   return Math.max(-1,Math.min(1,1.7*((p.x-x)*Math.cos(h)-(p.z-z)*Math.sin(h))/Math.max(.1,Math.hypot(p.x-x,p.z-z))))
 }
 function remember(mode){
   recent.unshift(mode)
   if(recent.length>2)recent.pop()
 }
 function falseAlarm(){
   const kind=pick(['echo','scrape','slam','breath'].filter(k=>!recent.includes(k)))
   remember(kind);hit(kind,sign()*between(.46,.93));failed=0
   wait=between(4.6,12.8)
 }
 function tick(dt,player,blocked){
   time+=dt
   roll*=Math.exp(-dt*11)
   blackout=Math.max(0,blackout-dt*3.9)
   falloff=Math.max(0,falloff-dt*3.15)
   const {x,z,heading,pitch,dark}=player
   const turned=Math.abs(Math.sin(heading-(previousHeading??heading)))>dt*1.3
   previousHeading=heading
   if(blocked){
     if(active)end()
     wait=Math.max(wait,1.6)
     return
   }
   if(!active){
     wait-=dt*(1+dark*.35+(turned?.95:0))
     if(wait>0||Math.abs(pitch)>.49)return
     if(Math.random()<.17){falseAlarm();return}
     const modes=['peek','peek','peek','cross','rush','stare','blink','double'].filter(m=>!recent.includes(m))
     let plan
     for(let i=0;i<3&&modes.length&&!plan;i++){
       const mode=pick(modes)
       plan=stageFright(player,free,mode,wallFree)
       for(let j=modes.length-1;j>=0;j--)if(modes[j]===mode)modes.splice(j,1)
     }
     if(!plan){
       if(++failed>=3)falseAlarm()
       else wait=between(.63,1.1)
       return
     }
     failed=0;remember(plan.mode)
     const peek=plan.mode==='peek'
     if(peek)timedCorner(plan)
     const fast=plan.mode==='rush'||plan.mode==='cross'
     active={...plan,age:0,distance:0,fired:false,
       lead:peek?0:between(.04,.64),holdStill:between(.54,2.74),
       darken:!peek&&Math.random()<.46,pace:fast?between(5.7,9.2):between(2.2,4.7),
       cue:pick(fast?['slam','step','snarl','echo']:['breath','gasp','scrape',null,null])}
     p.set(plan.x,0,plan.z)
     if(Math.random()<.31)sound('rustle',panOf(x,z,heading))
   }
   const a=active
   a.age+=dt
   const t=a.age-a.lead
   if(t<0){
     if(a.darken)blackout=.91*ease(a.age/a.lead)
     return
   }
   if(a.darken&&t<.22)blackout=.91*(1-ease(t/.22))
   const peek=a.mode==='peek',cross=a.mode==='cross',back=a.mode==='double',blink=a.mode==='blink',rush=a.mode==='rush'
   let done=false
   if(peek)done=peekPose(a,t,player,body,animate,time)
   else{
     const delay=rush?a.holdStill*.25:0
     const span=blink?.19+a.holdStill*.08:a.mode==='stare'?a.holdStill:a.length/a.pace
     let progress=cap((t-delay)/span)
     if(back)progress=ease(t/span)-ease((t-span-a.holdStill*.36)/(.58*span))
     const dist=a.length*(cross||back?progress:rush?progress**1.54:0)
     p.set(a.x+a.sx*dist,0,a.z+a.sz*dist)
     const velocity=Math.abs(dist-a.distance)/Math.max(dt,.001)
     const turn=1-ease((t-span*.39)*8)
     let yaw=Math.atan2(a.sx,a.sz)
     if(back)yaw+=a.side*Math.PI*ease((t-span)/(a.holdStill*.31))
     if(a.mode==='stare')yaw+=a.side*turn*1.42
     body.rotation.set(0,yaw,blink?a.side*.17:0,'YXZ')
     animate(time,dist*2.86,velocity,cross||back?-.66*a.side:-a.side*turn*.56,velocity>4.9)
     if(Math.floor(a.distance)!==Math.floor(dist)&&Math.hypot(p.x-x,p.z-z)>=buffer)sound('step',panOf(x,z,heading))
     a.distance=dist
     done=t>delay+span+(back?a.holdStill*.36+span*.58:0)
   }
   if(Math.hypot(p.x-x,p.z-z)<buffer||done){
     if(body.visible&&a.darken)blackout=.81
     end();return
   }
   body.visible=true
   if(!a.fired&&t>=(peek?a.reveal*.78:rush?a.holdStill*.25:blink?0:a.lead)){
     a.fired=true
     if(a.cue)hit(a.cue,panOf(x,z,heading))
   }
 }
 function dispose(){
   scene.remove(body);body.traverse(node=>node.geometry?.dispose())
 }
 return {tick,dispose,reset,body,get roll(){return roll},get dim(){return falloff*falloff},
   get blackout(){return blackout},get mode(){return active?.mode}}
}
