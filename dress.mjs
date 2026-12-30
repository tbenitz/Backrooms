import {dirs,N,gates,hub,S,X,Z} from './layout.mjs?v=2'
export const dx=[1,0,-1,0], dz=[0,1,0,-1]
const edges=[0,1,2,3]
export function dress(w,seed,level,types){
 let s=seed^0x91cedda9
 const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const {links,exit}=w,cells=Array.from(links.keys()).filter(i=>!hub(i)&&i!==exit)
 const open=i=>edges.filter(j=>links[i]>>j&1),closed=i=>edges.filter(j=>!(links[i]>>j&1)&&!hub(i+dirs[j]))
 const sample=a=>a[Math.floor(rand()*a.length)]
 const span=(a,b)=>Math.hypot(X(a)-X(b),Z(a)-Z(b))
 const taken=new Set([...gates,exit]), props=[],secrets=[],steps=new Map()
 // Seal only isolated spurs off junctions. The normal exit never needs a secret.
 const tails=[]
 for(const end of cells){
   if(open(end).length!==1)continue
   let trail=[end],i=end,last=-1
   while(trail.length<=6){
     const d=open(i).find(j=>i+dirs[j]!==last)
     if(d===undefined)break
     last=i;i+=dirs[d]
     if(hub(i)||taken.has(i))break
     if(open(i).length>2){tails.push({entry:i,dir:(d+2)%4,trail,end});break}
     trail.push(i)
   }
 }
 // Prefer passages reachable from each side of the start.
 for(let k=0;k<14;k++){
   const source=k<4?gates[k]:sample(cells)
   const paths=tails.filter(t=>!taken.has(t.entry)&&!t.trail.some(i=>taken.has(i))&&secrets.every(o=>span(t.entry,o.entry)>4))
   if(!paths.length)break
   // A panel close in plan can be dozens of turns away. Rank the
   // first four by walking distance through actual open passages.
   const dist=new Int16Array(links.length).fill(-1),q=[source]
   dist[source]=0
   if(k<4)for(const i of q)for(const j of open(i)){
     const a=i+dirs[j]
     if(!hub(a)&&dist[a]<0){dist[a]=dist[i]+1;q.push(a)}
   }
   const cost=t=>(k<4?(dist[t.entry]<0?1e4:dist[t.entry]):span(t.entry,source))+(t.trail.length===1?4:0)
   const t=paths.reduce((a,b)=>cost(a)<cost(b)?a:b)
   const {entry,dir,trail,end}=t
   const face=(open(end)[0]+2)%4
   Object.assign(t,{x:(X(entry)+dx[dir]*.5)*S,z:(Z(entry)+dz[dir]*.5)*S,
     rise:0,opening:false,face,skip:2+Math.floor(rand()*2)})
   taken.add(entry);for(const i of trail)taken.add(i)
   steps.set(end,t);secrets.push(t)
 }
 // A wall-side location always leaves the cell centre and the open edges clear.
 function place(i,type){
   const j=sample(closed(i))
   props.push({i,type,j,x:X(i)*S+dx[j]*.82,z:Z(i)*S+dz[j]*.82})
   taken.add(i)
 }
 let n=0
 for(const root of gates){
   const q=[root],seen=new Set(q)
   for(const i of q){
     if(!taken.has(i)&&closed(i).length&&span(root,i)>=1){place(i,(n++ + level)%types);break}
     for(const j of open(i)){const to=i+dirs[j];if(!hub(to)&&!seen.has(to)){q.push(to);seen.add(to)}}
   }
 }
 for(let k=0;k<580&&props.length<88;k++){
   const i=sample(cells)
   if(taken.has(i)||!closed(i).length||props.some(p=>span(p.i,i)<3.7))continue
   place(i,Math.floor(rand()*types))
 }
 const dark=new Float32Array(N*N),lamps=new Uint8Array(N*N),vents=[],outlets=[]
 const patches=[]
 for(let n=0;n<17;n++){
   const i=n<4?gates[n]+dirs[n]*5:sample(cells)
   patches.push([i,3+rand()*3.4])
 }
 for(const i of cells){
   for(const [p,r] of patches)dark[i]=Math.max(dark[i],Math.min(1,(r-span(p,i))*.58))
   if(gates.includes(i))dark[i]=0
   if(w.zones[i]===3&&gates.some(g=>span(i,g)<4))dark[i]*=.17
 }
 for(const t of secrets)for(const i of t.trail)dark[i]=1
 for(const i of cells){
   const light=(!((X(i)+Z(i))&1)&&rand()<.73)||gates.includes(i)||rand()<.07
   if(light&&dark[i]<rand())lamps[i]=rand()<.17?2:1
   else if(rand()<.069&&!steps.has(i))vents.push(i)
   if(!taken.has(i)&&closed(i).length&&rand()<.116)outlets.push({i,j:sample(closed(i))})
 }
 // A lit threshold makes the change in ceiling height legible.
 const run=w.rooms[0].cells
 for(let i=1;i<11;i+=3)lamps[run[i]]=i===7?2:1
 // One faulty fixture over a recognizable landmark near each gate.
 for(const p of props.slice(0,4)){lamps[p.i]=2;dark[p.i]=0}
 return Object.assign(w,{props,secrets,steps,dark,lamps,vents:vents.filter(i=>!lamps[i]),outlets})
}
