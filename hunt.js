import {buffer,between,findCorner,timedCorner,peekPose} from './cover.js?v=6'
import {makeStalker} from './apparition.js?v=6'

const silent={intensity:0,pan:0,step:false}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))

// The actor knows the last *sensed* place, never the player's live path.
// A small breadth-first search on the actual collision raster also models
// how far a footfall would travel through connected passages.
export function createHunt({scene,material,theme,free,wallFree,grid,W,mid,idx}){
 const {body,animate}=makeStalker(material,theme)
 // Params for footsteps and sprinting in metres along walkable routes.
 const [walkEar,runEar]=[[6,18],[14,26],[4,13],[7,23],[4,14],[0,0],[2,9],[5,12],
   [8,20],[5,16],[4,16],[6,20],[3.8,29],[3,9],[5,16],[4,12]][theme]
 scene.add(body)
 const p=body.position,cellX=i=>(i%W-mid)*.4,cellZ=i=>(Math.floor(i/W)-mid)*.4
 const queue=new Int32Array(W*W),via=new Int32Array(W*W).fill(-1)
 const dirs=[-1,1,-W,W]
 let count=0
 function anchor(x,z){
   const k=idx(x,z),g=grid()
   if(g[k]>=0)return k
   let best=-1,cost=Infinity
   for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
     const i=k+a+W*b
     if(g[i]>=0){
       const d=(cellX(i)-x)**2+(cellZ(i)-z)**2
       if(d<cost){best=i;cost=d}
     }
   }
   return best
 }
 function flood(start,limit,goal=-1){
   const g=grid()
   for(let i=0;i<count;i++)via[queue[i]]=-1
   count=0
   if(start<0)return
   via[start]=start;queue[count++]=start
   let head=0
   for(let n=0;n<limit&&head<count;n++){
     const end=count
     while(head<end){
       const i=queue[head++]
       for(const d of dirs){
         const k=i+d
         if(via[k]!==-1||g[k]<0||Math.abs(i%W-k%W)>1)continue
         via[k]=i;queue[count++]=k
         if(k===goal)return
       }
     }
   }
 }
 function clear(x,z,X,Z,r=.075){
   const dx=X-x,dz=Z-z,n=Math.ceil(Math.hypot(dx,dz)/(r>.15?.15:.12))
   for(let i=1;i<=n;i++)if(!free(x+i*dx/n,z+i*dz/n,r))return false
   return true
 }
 let path=[],phase,wait,scan,lastSense,pursuit,age,nextSearch,prevX,prevZ,speed,stride,look,known,intensity
 let state,corner,standOff,stay,retreat
 function reset(){
   state={still:0,attention:0,blind:0,lit:0,torch:false,trail:[],echo:[],
     attack:null,recovery:0,lastFlash:-10,visible:false,heard:false,watched:false,
     beam:false,sampledSpeed:0,until:0,sprint:0,repelled:0}
   body.visible=false;body.rotation.set(0,0,0,'YXZ')
   corner=null;standOff=between(10.35,13.35);stay=between(4.1,9.4);retreat=null
   path=[];phase='waiting';wait=between(8,16.5)
   age=scan=speed=stride=pursuit=intensity=0;look=0;lastSense=-1;known=-1;nextSearch=0
   prevX=prevZ=undefined
 }
 reset()
 function trace(start,end){
   if(start<0||end<0||via[end]<0)return
   const list=[]
   for(let i=end;i!==start;i=via[i])list.push(i)
   list.push(start)
   // Smooth only when the entire swept footprint is clear.
   path=list
 }
 function appear(x,z,heading,pitch,aspect){
   if(Math.abs(pitch)<.54&&Math.random()<.72){
     const plan=findCorner({x,z,heading,aspect},free,wallFree)
     if(plan&&anchor(plan.x,plan.z)>=0){
       corner=timedCorner(plan);phase='peek';age=0
       p.set(plan.x,0,plan.z);body.visible=true
       return true
     }
   }
   const start=anchor(x,z)
   flood(start,72)
   let best=-1,score=-Infinity
   for(let i=0;i<count;i++){
     const k=queue[i],dx=cellX(k)-x,dz=cellZ(k)-z,d=Math.hypot(dx,dz)
     if(d<13.6||d>19.8)continue
     const facing=(-Math.sin(heading)*dx-Math.cos(heading)*dz)/d
     const s=facing*5+Math.random()*2-Math.abs(d-16)*.25
     if(s>score&&free(cellX(k),cellZ(k),.31)){best=k;score=s}
   }
   if(best<0)return false
   // Prefer a distant silhouette framed in the viewer's line of sight.
   if(Math.abs(pitch)<.65)for(const off of (Math.random()<.5?[.43,-.43,.24,-.24,0]:[-.24,.24,-.43,.43,0])){
     const depth=between(14.4,18.2),end=anchor(x-Math.sin(heading+off)*depth,z-Math.cos(heading+off)*depth)
     if(end>=0&&via[end]>=0&&clear(x,z,cellX(end),cellZ(end),.12)){best=end;break}
   }
   p.set(cellX(best),0,cellZ(best));body.rotation.y=Math.atan2(x-p.x,z-p.z)
   body.visible=true;phase='watch';lastSense=age=0
   // A passive listener, moth, or lurking ambusher starts at rest. It must
   // encounter a real stimulus before targeting the player.
   if(![1,5,7,10,12].includes(theme)){
     flood(best,80,start);trace(best,start);known=start
   }
   return true
 }
 function sense(x,z,torch,dark,d){
   const s=state,start=anchor(p.x,p.z),moving=s.still<.18
   const facing=Math.cos(Math.atan2(x-p.x,z-p.z)-body.rotation.y)
   const visible=d<(torch?25:20-9*dark)&&(facing>-.22||d<5)&&clear(p.x,p.z,x,z)
   let goal=anchor(x,z),sight=visible
   // Vision, motion, light and noise are separate senses. Predicted
   // intercepts and old tracks must still be reached on the walkable grid.
   if(theme===0)sight=visible&&(torch||d<16-dark*10)
   if(theme===1)sight=visible&&s.still<.58
   if(theme===5)sight=torch&&visible
   if(theme===7)sight=(visible||s.watched&&d<21)&&s.attention>.15
   if(theme===10)sight=dark>.35&&d<24&&clear(p.x,p.z,x,z)
   if(theme===12)sight=false
   if(theme===14&&sight&&moving&&d>5){
     // Commit to cutting across the aisle. A feint buys a head start.
     if(s.until>age)return
     for(let t=1.4;t>=.2;t-=.2){
       const a=x+t*s.vx,b=z+t*s.vz
       if(clear(x,z,a,b,.28)){goal=anchor(a,b);break}
     }
     s.until=age+.81
   }
   const ear=age<s.sprint?runEar:walkEar
   let heard=false
   if(!sight&&moving&&d<ear&&start>=0&&goal>=0){
     flood(start,Math.ceil(ear/.4),goal)
     heard=via[goal]>=0
   }
   s.visible=sight;s.heard=heard
   if(theme===3&&moving&&age<s.sprint){
     // Smell a chain of recent prints, not the player's position through
     // walls. Only follow fresh tracks once the dog physically reaches them.
     s.trail.push({x,z,t:age})
     if(s.trail.length>52)s.trail.shift()
   }
   if(theme===3&&!sight&&!heard){
     while(s.trail.length&&age-s.trail[0].t>8)s.trail.shift()
     for(let j=s.trail.length-1;j>=0;j--){
       const a=s.trail[j]
       if(Math.hypot(p.x-a.x,p.z-a.z)<2.5&&clear(p.x,p.z,a.x,a.z)){
         const b=s.trail[Math.min(j+2,s.trail.length-1)]
         goal=anchor(b.x,b.z);sight=true;s.trail.splice(0,j+1);break
       }
     }
   }
   if(theme===9){
     // The Fold replays locations and speeds sampled a second ago.
     s.echo.push({goal,t:age,detected:sight||heard,speed:moving?Math.hypot(s.vx,s.vz):0})
     if(age-s.echo[0].t<1)return
     while(s.echo.length>1&&age-s.echo[1].t>=1)s.echo.shift()
     const copy=s.echo.shift()
     goal=copy.goal;sight=copy.detected;heard=false;s.sampledSpeed=copy.speed
   }
   if(sight||heard){
     lastSense=age
     if(sight||theme===12||theme===1)pursuit=2.65
     if(age>1.5)phase=pursuit>0?'chase':'stalk'
     if(goal!==known||!path.length){
       if(!heard)flood(start,108,goal)
       trace(start,goal);known=goal
     }
   }else if(age-lastSense>2.65&&phase!=='search'){
     phase='search';nextSearch=age
   }
   if(phase==='watch'&&age>1.5)phase='stalk'
   if(phase==='search'&&age>nextSearch&&!path.length){
     flood(start,21)
     if(count>1){
       trace(start,queue[Math.floor(count*(.54+.46*Math.random()))])
       known=-1
     }
     nextSearch=age+4+Math.random()*2
   }
   // Retire an unseen searcher, never moving a visible model closer.
   if(age-lastSense>14&&!sight&&(!clear(p.x,p.z,x,z)||d>34)){
     reset();wait=13+Math.random()*13
   }
 }
 function intent(dt,x,z,d,dark){
   const s=state,chase=phase==='chase',tracking=chase||phase==='stalk'
   let speed=chase?4.02:tracking?2.35:1.55
   if(phase==='watch'||s.recovery>0)return 0
   switch(theme){
     case 0: // The Usher loses much of its reach in unlit rooms.
       return speed
     case 1: // Each splash drives a short swimming burst, then a glide.
       if(s.still>.58)return 0
       return age<s.sprint?5.38:1.72+1.15*Math.sin(age*5)**2
     case 2: // Keep her in the centre third of the screen.
       return s.watched?0:tracking?4.68:2.35
     case 3:
       return chase?4.85:s.trail.length?3.86:1.85
     case 4: // Boiler pressure rises, then vents for nearly two seconds.
       return (age-1.5)%4.55<2.60?speed*1.18:0
     case 5:
       return s.visible?4.92:age-lastSense<2.3?2.05:.64
     case 6:
       // The mantis stops while aiming. Any break in sight cancels the spring.
       if(s.visible&&d<15.8&&clear(p.x,p.z,x,z)){
         s.attention+=dt
         if(s.attention>=1.1){s.attention=0;strike(x,z,0,8.6,7.8,1.7)}
         return 0
       }
       s.attention=0
       return speed*.8
     case 7:
       return s.attention>.8?5.35:s.attention>.15?3.18:1.05
     case 8:
       if(s.lit>1.12){reset();wait=14+Math.random()*10;return 0}
       return s.beam?0:speed*1.15
     case 9:
       return .8+.91*s.sampledSpeed
     case 10:
       return dark<.35?0:1.25+dark*3.5
     case 11:
       if(s.visible&&d<16&&d>11&&clear(p.x,p.z,x,z)){
         strike(x,z,.98,8.05,13,2.55)
         return 0
       }
       return 2.45
     case 12:
       return s.heard?5.08:age-lastSense<2.5?3.3:1.16
     case 13:
       if(s.blind>0)return 0
       return s.lit>.84?5.64:speed*.82
     case 14:
       return s.visible?5.3:2.14
     case 15:
       if(s.visible&&d<15.2&&clear(p.x,p.z,x,z)){
         strike(x,z,1.16,8.95,4.85,2.1)
         return 0
       }
       return 2.57
   }
 }
 // A committed strike cannot steer. Cover can absorb the entire charge.
 function strike(x,z,windup,velocity,length,recovery){
   const a=Math.atan2(x-p.x,z-p.z)
   body.rotation.y=a
   state.attack={windup,velocity,length,recovery,dx:Math.sin(a),dz:Math.cos(a)}
   path=[];known=-1;speed=0
 }
 function attack(dt){
   const a=state.attack
   if((a.windup-=dt)>0)return 0
   let moved=0
   while(moved<dt*a.velocity&&a.length>0){
     const m=Math.min(.09,dt*a.velocity-moved,a.length)
     const x=p.x+m*a.dx,z=p.z+m*a.dz
     if(!free(x,z,.245)){a.length=0;break}
     p.x=x;p.z=z;moved+=m;a.length-=m
   }
   if(a.length<=0){
     state.attack=null;state.recovery=a.recovery;scan=0
   }
   return moved
 }

 function advance(dt,desired){
   if(!path.length||phase==='watch')desired=0
   speed+=clamp(desired-speed,-dt*9,dt*4.1)
   let moved=0,remaining=speed*dt
   while(path.length&&remaining>.0001){
     // Prune local turns, never rounding through a wall or prop.
     const first=Math.max(0,path.length-8)
     for(let j=first;j<path.length-1;j++){
       const k=path[j]
       if(clear(p.x,p.z,cellX(k),cellZ(k),.26)){path.length=j+1;break}
     }
     const k=path[path.length-1],dx=cellX(k)-p.x,dz=cellZ(k)-p.z
     const distance=Math.hypot(dx,dz)
     if(distance<.0001){path.pop();continue}
     const m=Math.min(distance,remaining,.115)
     const a=p.x+m*dx/distance,b=p.z+m*dz/distance
     if(!free(a,b,.245)){path=[];known=-1;scan=0;break}
     const turn=angle(Math.atan2(dx,dz)-body.rotation.y)
     body.rotation.y+=clamp(turn,-9*dt,9*dt)
     p.x=a;p.z=b;moved+=m;remaining-=m
     if(distance<=m+.0001)path.pop()
   }
   if(!path.length&&phase==='search')body.rotation.y+=dt*1.8
   return moved
 }
 // Withdraw along an open lane. Prefer cover or a sideways departure
 // over turning around in place. A dead end is never a trap for the player.
 function withdraw(x,z){
   const a=Math.atan2(p.x-x,p.z-z)
   let best=-1
   for(const offset of [.97,-.97,.48,-.48,0,1.47,-1.47]){
     const u=Math.sin(a+offset),v=Math.cos(a+offset)
     let r=0
     while(r<4.2&&free(p.x+(r+.12)*u,p.z+(r+.12)*v,.32))r+=.12
     if(r<.48)continue
     const score=r+(!clear(x,z,p.x+r*u,p.z+r*v)?4:0)+Math.random()*.54
     if(score>best){best=score;retreat={u,v,left:r}}
   }
   if(!retreat)reset()
 }
 function tick(dt,{x,z,heading,pitch=0,run,torch,dark=0,aspect,occupied=false}){
   const s=state
   s.vx=clamp((x-(prevX??x))/Math.max(dt,.001),-6,6)
   s.vz=clamp((z-(prevZ??z))/Math.max(dt,.001),-6,6)
   prevX=x;prevZ=z
   if(phase==='waiting'){
     wait-=dt
     if(wait>0||occupied)return silent
     if(!appear(x,z,heading,pitch,aspect)){wait=.9;return silent}
   }
   const d=Math.hypot(x-p.x,z-p.z)
   age+=dt;scan-=dt;pursuit-=dt;s.recovery-=dt;s.blind-=dt
   if(d<buffer+.25){reset();return silent}
   const pan=clamp(((p.x-x)*Math.cos(heading)-(p.z-z)*Math.sin(heading))/d,-1,1)
   if(corner){
     const done=peekPose(corner,age,{x,z,heading,pitch},body,animate,age)
     if(Math.hypot(p.x-x,p.z-z)<buffer){reset();return silent}
     if(done){
       corner=null;body.rotation.z=0;phase='stalk';lastSense=age;scan=0
       if(![1,5,7,10,12].includes(theme)){
         const start=anchor(p.x,p.z),goal=anchor(x,z)
         flood(start,96,goal);trace(start,goal);known=goal
       }
     }
     return {intensity:.08,pan,step:false,peek:true}
   }
   const moving=Math.hypot(s.vx,s.vz)>.12
   s.still=moving?0:s.still+dt
   if(run&&moving)s.sprint=age+.22
   if(theme===2||theme===7||theme===8||theme===13){
     const alignment=((x-p.x)*Math.sin(heading)+(z-p.z)*Math.cos(heading))/(d||1)
     s.watched=alignment>.895&&Math.abs(pitch)<.62&&clear(p.x,p.z,x,z)
     s.beam=s.watched&&torch&&alignment>.945&&Math.abs(pitch)<.39
     s.lit=s.beam?s.lit+dt:0
     if(theme===7)s.attention=clamp(s.attention+(s.watched?dt:-dt*.8),0,2)
     if(theme===13&&s.beam&&!s.torch&&age-s.lastFlash>3.6){
       s.blind=1.94;s.lastFlash=age
     }
     if(theme===13&&s.lit>.84)s.blind=0
     s.torch=torch
   }
   if(scan<=0&&!s.attack&&!retreat){
     scan=.16
     sense(x,z,torch,dark,d)
     if(!body.visible)return silent
     look=age-lastSense<.2?clamp(angle(Math.atan2(x-p.x,z-p.z)-body.rotation.y),-.72,.72):0
   }
   const alignment=((x-p.x)*Math.sin(heading)+(z-p.z)*Math.cos(heading))/d
   const following=phase==='chase'||phase==='stalk'
   const watching=d<=standOff+.05&&following
   if(watching||d<20&&alignment>.91)stay-=dt*(alignment>.96?1.48:1)
   // Give ground early when approached. Once a figure has held the
   // player's attention long enough it takes a side passage.
   if(!retreat&&(stay<=0||d<9.8||age>32))withdraw(x,z)
   if(!body.visible)return silent
   const cycle=stride
   let distance=0
   if(retreat){
     const r=retreat
     distance=Math.min(dt*4.6,r.left)
     const a=p.x+distance*r.u,b=p.z+distance*r.v
     if(!free(a,b,.27)||r.left<.01){reset();return silent}
     p.x=a;p.z=b;r.left-=distance
     body.rotation.y+=clamp(angle(Math.atan2(r.u,r.v)-body.rotation.y),-dt*6,dt*6)
     look=clamp(angle(Math.atan2(x-p.x,z-p.z)-body.rotation.y),-.85,.85)
   }else{
     const desired=s.attack?0:intent(dt,x,z,d,dark)
     if(!body.visible)return silent
     // Use the resident's normal senses and gait. Short charges end
     // several strides away. Resume tracking if the player walks off.
     const limit=s.attack?10:standOff
     const remaining=Math.max(0,d-limit)
     if(!desired||remaining<.05)speed=0
     if(s.attack){
       s.attack.length=Math.min(s.attack.length,remaining)
       distance=attack(dt)
     }else if(remaining>.05){
       const pace=desired*(alignment>.94&&d<16?.54:.82)
       distance=advance(Math.min(dt,remaining/Math.max(speed,pace,.01)),pace)
     }else{
       const turn=angle(Math.atan2(x-p.x,z-p.z)-body.rotation.y)
       body.rotation.y+=clamp(turn,-dt*1.4,dt*1.4)
       look=clamp(turn,-.67,.67)
     }
   }
   if(Math.hypot(p.x-x,p.z-z)<buffer){reset();return silent}
   stride+=distance*3.1
   const step=Math.floor(cycle/Math.PI)!==Math.floor(stride/Math.PI)
   animate(age,stride,distance/Math.max(dt,.001),look,distance>dt*3.6)
   const strength=clamp((26-d)/21,.08,.81)*(retreat?.35:s.attack?1:phase==='chase'?.82:phase==='search'?.25:.49)
   intensity+=(strength-intensity)*(1-Math.exp(-dt*5))
   return {intensity,pan,step}
 }

 function dispose(){
   scene.remove(body)
   body.traverse(node=>node.geometry?.dispose())
 }
 return {tick,reset,dispose,body}
}
