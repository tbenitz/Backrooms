import {makeStalker} from './apparition.js?v=3'

const silent={intensity:0,pan:0,step:false,caught:false}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))

// The actor knows the last *sensed* place, never the player's live path.
// A small breadth-first search on the actual collision raster also models
// how far a footfall would travel through connected passages.
export function createHunt({scene,material,theme,free,grid,W,mid,idx}){
 const {body,animate}=makeStalker(material,theme)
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
 function reset(){
   body.visible=false;path=[];phase='waiting';wait=8+6*Math.random()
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
 function appear(x,z,heading,pitch){
   const start=anchor(x,z)
   flood(start,72)
   let best=-1,score=-Infinity
   for(let i=0;i<count;i++){
     const k=queue[i],dx=cellX(k)-x,dz=cellZ(k)-z,d=Math.hypot(dx,dz)
     if(d<10.25||d>19.8)continue
     const facing=(-Math.sin(heading)*dx-Math.cos(heading)*dz)/d
     const s=facing*5+Math.random()*2-Math.abs(d-14)*.25
     if(s>score&&free(cellX(k),cellZ(k),.31)){best=k;score=s}
   }
   if(best<0)return false
   // Prefer a distant silhouette framed in the viewer's line of sight.
   if(Math.abs(pitch)<.65)for(const off of [0,.24,-.24,.43,-.43]){
     const end=anchor(x-Math.sin(heading+off)*15,z-Math.cos(heading+off)*15)
     if(end>=0&&via[end]>=0&&clear(x,z,cellX(end),cellZ(end),.12)){best=end;break}
   }
   p.set(cellX(best),0,cellZ(best));body.rotation.y=Math.atan2(x-p.x,z-p.z)
   body.visible=true;phase='watch';lastSense=age=0
   // Start investigating the original sound, even when it came round a corner.
   flood(best,80,start);trace(best,start);known=start
   return true
 }
 function sense(x,z,running,moving,torch,dark,d){
   const goal=anchor(x,z),start=anchor(p.x,p.z)
   const facing=Math.cos(Math.atan2(x-p.x,z-p.z)-body.rotation.y)
   const visible=d<(torch?25:20-9*dark)&&(facing>-.22||d<5)&&clear(p.x,p.z,x,z)
   // Splashing and echoing concrete carry farther than carpet and books.
   const ear=(running?18:6)*[1,1.32,.82,1.16,1,.86][theme]
   let heard=false
   if(!visible&&moving&&d<ear&&start>=0&&goal>=0){
     flood(start,Math.ceil(ear/.4),goal)
     heard=via[goal]>=0
   }
   if(visible||heard){
     lastSense=age
     if(visible)pursuit=2.65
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
     // At last contact, pause and sweep nearby rooms instead of tracking
     // a silent player behind a wall.
     flood(start,21)
     if(count>1){
       trace(start,queue[Math.floor(count*(.54+.46*Math.random()))])
       known=-1
     }
     nextSearch=age+4+Math.random()*2
   }
   if(age-lastSense>14&&!visible&&(!clear(p.x,p.z,x,z)||d>34)){
     reset();wait=13+Math.random()*13
   }
 }
 function advance(dt){
   const desired=phase==='watch'||!path.length?0:phase==='chase'?4.02:phase==='stalk'?2.35:1.55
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
 function tick(dt,{x,z,heading,pitch=0,run,torch,dark=0}){
   const moving=prevX!==undefined&&Math.hypot(x-prevX,z-prevZ)>.002
   prevX=x;prevZ=z
   if(phase==='waiting'){
     wait-=dt
     if(wait>0)return silent
     if(!appear(x,z,heading,pitch)){wait=.9;return silent}
   }
   const d=Math.hypot(x-p.x,z-p.z)
   age+=dt;scan-=dt;pursuit-=dt
   if(scan<=0){
     scan=.16
     sense(x,z,run,moving,torch,dark,d)
     if(!body.visible)return silent
     look=age-lastSense<.2?clamp(angle(Math.atan2(x-p.x,z-p.z)-body.rotation.y),-.72,.72):0
   }
   const caught=d<=2.8&&clear(p.x,p.z,x,z,.12)
   const distance=caught?0:advance(dt),cycle=stride
   stride+=distance*3.1
   const step=Math.floor(cycle/Math.PI)!==Math.floor(stride/Math.PI)
   animate(age,stride,distance/Math.max(dt,.001),look,phase==='chase')
   const strength=clamp((23-d)/21,.08,1)*(phase==='chase'?1:phase==='search'?.33:.57)
   intensity+=(strength-intensity)*(1-Math.exp(-dt*5))
   const pan=clamp(((p.x-x)*Math.cos(heading)-(p.z-z)*Math.sin(heading))/(d||1),-1,1)
   return {intensity,pan,step,caught}
 }
 function dispose(){
   scene.remove(body)
   body.traverse(node=>node.geometry?.dispose())
 }
 return {tick,reset,dispose}
}
