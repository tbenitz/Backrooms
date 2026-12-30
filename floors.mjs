import {X,Z,id,dirs,N,S,gates,hub} from './layout.mjs?v=3'
import {dx,dz} from './dress.mjs?v=3'
export const floors=[
 ['The Offices','Follow the chimes to a hidden stairwell. Keep your light low when you hear a second set of footsteps.'],
 ['Poolrooms','Wade through tiled baths and sunlit arches. Every splash carries across the water.'],
 ['Hotel Marlow','Follow the red carpet through the abandoned hotel. Break sight around the guest corridors.'],
 ['Lower Parking','Search the unlit bays between concrete pillars. Use the parked cars for cover.'],
 ['Steam Works','Find your way through brick galleries, overhead pipes and the old pumping station.'],
 ['Closed Stacks','Slip between towering shelves and wood-paneled reading rooms. Listen for movement in the next aisle.']
]
export const themeFor=n=>n%floors.length
// The hall beyond the first four doors belongs to a different building on
// every descent. Rework room proportions, sightlines and the central 25m.
export function furnish(w,seed,level){
 const theme=w.theme=themeFor(level),{lamps,links,heights,pillars,props}=w
 let s=seed^0xa114c6
 const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const occupied=new Set([w.exit,...gates,...w.secrets.flatMap(a=>[a.entry,...a.trail])])
 const sight=(i,j)=>{
   let n=0
   while(n<11&&(links[i]>>j&1)&&!occupied.has(i+dirs[j])){n++;i+=dirs[j]}
   return n
 }
 // Stage the uncanny tableaux at the far ends of actual open sightlines.
 props.length=0
 const far=[],fixtures=w.fixtures=[]
 for(let i=0;i<N*N;i++){
   if(hub(i)||occupied.has(i))continue
   for(let j=0;j<4;j++){
     if((links[i]>>j&1)||hub(i+dirs[j]))continue
     const depth=sight(i,(j+2)%4)
     if(depth>=4)far.push({i,j,depth,score:depth+rnd()*8})
   }
 }
 function set(list,i,j,type){
   const a=list===props?.82:.83
   list.push({i,j,type,x:X(i)*S+dx[j]*a,z:Z(i)*S+dz[j]*a})
   occupied.add(i)
 }
 for(const {i,j} of far.sort((a,b)=>b.score-a.score)){
   if(occupied.has(i)||props.some(p=>Math.hypot(X(i)-X(p.i),Z(i)-Z(p.i))<5))continue
   set(props,i,j,(props.length+level)%8)
   lamps[i]=rnd()<.32?2:1
   if(props.length>=44)break
 }
 if(theme){
   const atrium=[0,6.65,5.9,3.28,6.8,6.4][theme]
   for(let i=0;i<N*N;i++){
     const x=X(i),z=Z(i)
     if(hub(i)){
       heights[i]=atrium
       const lit=theme===1?(Math.abs(x)===1&&z%2===0||Math.abs(x)===4&&z%3===0):
        theme===2?(x%3===0&&z%3===0):theme===3?(x%2===0&&z%3===0&&x!==-2):
        theme===4?(z%3===0&&x%2===0):(x%2===0&&z%2===0)
       lamps[i]=lit?(x===2&&z===0?2:1):0
       continue
     }
     const tall=!!w.zones[i]
     if(theme===1){heights[i]=tall?heights[i]*1.34:3.45}
     if(theme===2){heights[i]=tall?Math.min(4.5,heights[i]+.32):2.84}
     if(theme===3){heights[i]=tall?3.34:2.83;if(rnd()<.21)lamps[i]=0}
     if(theme===4){heights[i]=tall?heights[i]+1.75:3.81}
     if(theme===5){heights[i]=tall?heights[i]+1.32:3.2}
     // A different rhythm of openings for each building.
     if(!tall&&!occupied.has(i)&&x<30&&z<30){
       for(const j of [0,1]){
         const to=i+dirs[j]
         if(occupied.has(to)||hub(to)||w.zones[to])continue
         const chance=theme===3?.38:theme===1?.115:theme===4?.09:theme===5?(j?.28:.014):.022
         if(rnd()<chance){links[i]|=1<<j;links[to]|=1<<(j+2)}
       }
     }
   }
   // Offset supports so a straight lane stays open at each entrance.
   const shapes=[[],[-3,-1,2,4],[-2,3],[-3,-1,2,4],[-3,4],[-3,-1,2,4]]
   for(const x of shapes[theme])for(const z of [-3,-1,2,4])pillars.push(id(x,z))
   for(let i=0;i<N*N;i++){
     const x=X(i),z=Z(i)
     if(occupied.has(i)||!links[i])continue
     const valid=[0,1,2,3].filter(j=>!(links[i]>>j&1))
     if(!valid.length)continue
     let j=valid[Math.floor(rnd()*valid.length)],type
     if(hub(i)){
       if(x===0&&z===-4)continue
       if(Math.abs(x)===4){j=x===4?0:2;if(Math.abs(z)===4||z===0)continue}
       else if(Math.abs(z)===4){j=z===4?1:3;if(x===1)continue}
       if(links[i]>>j&1)continue
       if(theme===2)type=Math.abs(z+x)%2?0:(x%2?2:3)
       else if(theme===5)type=0
       else if((x+z)%2===0)type=Math.floor(rnd()*4)
       else continue
     }else{
       if(rnd()>[0,.034,.19,.035,.086,.21][theme])continue
       type=(theme===2||theme===5||theme===4)&&rnd()<.63?0:Math.floor(rnd()*4)
     }
     set(fixtures,i,j,type)
   }
 }
 // A distant silhouette directly down the arrival hall.
 if(theme&&!occupied.has(id(0,-4))){
   set(props,id(0,-4),3,[0,3,6,1,7,2][theme]);lamps[id(0,-4)]=1
 }
 w.vents=w.vents.filter(i=>!lamps[i])
 w.outlets=w.outlets.filter(({i})=>!occupied.has(i))
 return w
}
