import {X,Z,id,dirs,N,S,gates,hub} from './layout.mjs?v=6'
import {dx,dz} from './dress.mjs?v=6'
// Keep theme ids independent of progression so art and behaviour stay paired.
export const order=[0,6,7,1,2,8,3,9,5,10,11,12,4,13,14,15]
export const themeFor=n=>order[n]
export const floors=[
 ['The Offices','Damp carpet. Yellow wallpaper. The lights have been buzzing for days. Look for a green exit.'],
 ['Poolrooms','Cross shallow water between bright arches. Listen for splashes beyond the tile.'],
 ['Hotel Marlow','Torn wallpaper, abandoned luggage and a red carpet that leads past the same door.'],
 ['Lower Parking','Use the cars as cover as you move between the painted bays.'],
 ['Steam Works','Follow the overhead pipes through the old pumping station.'],
 ['Closed Stacks','Cross the reading room and slip between rows of books.'],
 ['Night Shift','Rows of cubicles under fluorescent strips. The monitors are still on.'],
 ['Executive Suite','Dark paneling, a long conference table and a maze of private offices.'],
 ['Last Platform','Follow the brass signs past the shuttered ticket windows and platform benches.'],
 ['Wash & Fold','Aisles of front loaders under a faded teal stripe. Listen for a second rhythm.'],
 ['Glasshouse','Workbenches and ferns beneath the glass roof. Look for pools of light.'],
 ['Deep Freeze','Pallets of freight and frost-covered racks inside an industrial cold store.'],
 ['Night Ward','Curtained bays and empty beds line the hospital corridors.'],
 ['Screen Six','Rows of worn red seats face a screen that glows without a picture.'],
 ['After Hours','Watch the gaps between grocery aisles. Follow the checkout lanes toward the back.'],
 ['The Undercroft','One last descent through stone vaults and burial niches. Find the way out.']
]
// Gallery ceiling, column offsets, decoration density, structural module.
export const halls=[
 [2.7,[],0,.68], [6.65,[-3,-1,2,4],.034,.78], [5.9,[-2,3],.19,.64],
 [3.28,[-3,-1,2,4],.035,.76],[6.8,[-3,4],.086,.67],[6.4,[-3,-1,2,4],.21,.56],
 [3.12,[],.192,.48],[4.44,[-3,4],.11,.51],[4.72,[-2,3],.098,.56],
 [3.42,[],.184,.41],[7.1,[-3,4],.155,.22],[6.3,[],.13,.59],
 [3.64,[],.122,.52],[7.9,[],.068,.53],[4.53,[],.205,.45],[5.55,[-3,-1,2,4],.145,.87]
]
const patterns=[
 [0,1,2,3,4,5,6,7],[4,0,7,4],[0,2,6,1],[3,7,0,1],[5,6,4,1],[5,0,6,1],
 [5,2,0,6,1],[0,6,5,2],[0,7,3,6],[7,3,4,6],[4,0,3],[5,7,3],[0,4,6,2],[1,0,2,6],[3,7,6,3],[6,0,1]
]
const lights=(t,x,z)=>{
 switch(t){
  case 1:return Math.abs(x)===1&&z%2===0||Math.abs(x)===4&&z%3===0
  case 2:return x%3===0&&z%3===0
  case 3:return x%2===0&&z%3===0&&x!==-2
  case 4:return z%3===0&&x%2===0
  case 6:case 9:case 14:return x%2===0&&z%2===0
  case 7:return x%3===0&&z%2===0
  case 8:return Math.abs(x)%3===1&&z%2===0
  case 10:return (x+z)%2===0
  case 11:return x%2===0&&z%3===0
  case 12:return x%2===0&&z%2===0&&x!==2
  case 13:return (Math.abs(x)===4&&z%3===0)||(z===-4&&x%2===0)
  case 15:return x%2===0&&z%3===0
  default:return x%2===0&&z%2===0
 }
}
// The hall beyond the first four doors belongs to a different building on
// every descent. Rework room proportions, sightlines and the central 25m.
export function furnish(w,seed,level){
 const theme=w.theme=themeFor(level),{lamps,links,heights,pillars,props}=w
 let s=seed^0xa114c6
 const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
 const [atrium,cols,density]=halls[theme],mix=patterns[theme]
 for(const t of w.secrets)t.skip=Math.min(t.skip,Math.max(1,order.length-1-level))
 const occupied=new Set([w.exit,...gates,...w.secrets.flatMap(a=>[a.entry,...a.trail])])
 const sight=(i,j)=>{
   let n=0
   while(n<11&&(links[i]>>j&1)&&!occupied.has(i+dirs[j])){n++;i+=dirs[j]}
   return n
 }
 // Long sightlines make distant props readable without spawning them nearby.
 props.length=0
 const far=[],fixtures=w.fixtures=[]
 for(let i=0;i<N*N;i++){
   if(hub(i)||occupied.has(i)||theme===0&&Math.hypot(X(i),Z(i))<16)continue
   for(let j=0;j<4;j++){
     if((links[i]>>j&1)||hub(i+dirs[j]))continue
     const depth=sight(i,(j+2)%4)
     if(depth>=4)far.push({i,j,depth,score:depth+rnd()*8})
   }
 }
 function set(list,i,j,type){
   const a=list===props?([0,4,6].includes(type)?.906:.82):.83
   list.push({i,j,type,x:X(i)*S+dx[j]*a,z:Z(i)*S+dz[j]*a})
   occupied.add(i)
 }
 for(const {i,j} of far.sort((a,b)=>b.score-a.score)){
   if(occupied.has(i)||props.some(p=>Math.hypot(X(i)-X(p.i),Z(i)-Z(p.i))<5))continue
   set(props,i,j,mix[(props.length+level)%mix.length])
   lamps[i]=rnd()<.32?2:1
   if(props.length>=(theme===0?8:44))break
 }
 if(theme){

   for(let i=0;i<N*N;i++){
     const x=X(i),z=Z(i)
     if(hub(i)){
       heights[i]=atrium
       const lit=lights(theme,x,z)
       lamps[i]=lit?(x===2&&z===0?2:1):0
       continue
     }
     const tall=!!w.zones[i]
     if(theme===1){heights[i]=tall?heights[i]*1.34:3.45}
     if(theme===2){heights[i]=tall?Math.min(4.5,heights[i]+.32):2.84}
     if(theme===3){heights[i]=tall?3.34:2.83;if(rnd()<.21)lamps[i]=0}
     if(theme===4){heights[i]=tall?heights[i]+1.75:3.81}
     if(theme===5){heights[i]=tall?heights[i]+1.32:3.2}
     if(theme>=6){
       const room=[3.16,4.6,5.26,3.55,6.98,5.72,3.45,6.37,4.5,5.2][theme-6]
       heights[i]=tall?room+Math.min(1.2,(heights[i]-2.7)*.5):[2.8,3.17,3.5,2.86,4.9,3.9,3.12,3.42,3.54,3.65][theme-6]
       if((theme===13||theme===15)&&rnd()<.32)lamps[i]=0
       if(theme===10&&w.dark[i]<.7&&rnd()<.17)lamps[i]=1
     }
     // A different rhythm of openings for each building.
     if(!tall&&!occupied.has(i)&&x<30&&z<30){
       for(const j of [0,1]){
         const to=i+dirs[j]
         if(occupied.has(to)||hub(to)||w.zones[to])continue
         const chance=theme>=6?[[.18,.06],[.04,.04],[.018,.46],[.15,.05],[.18,.26],[.28,.075],[.041,.24],[.13,.075],[.055,.38],[.006,.015]][theme-6][j]:theme===3?.38:theme===1?.115:theme===4?.09:theme===5?(j?.28:.014):.022
         if(rnd()<chance){links[i]|=1<<j;links[to]|=1<<(j+2)}
       }
     }
   }
   // Offset supports so a straight lane stays open at each entrance.
   for(const x of cols)for(const z of [-3,-1,2,4])pillars.push(id(x,z))
   for(let i=0;i<N*N;i++){
     const x=X(i),z=Z(i)
     if(occupied.has(i)||!links[i])continue
     const valid=[0,1,2,3].filter(j=>!(links[i]>>j&1))
     if(!valid.length)continue
     let j=valid[Math.floor(rnd()*valid.length)],type
     if(hub(i)){
       if(x===0&&z===-4||theme===13&&z===-4||theme===8&&Math.abs(x)===4)continue
       if(Math.abs(x)===4){j=x===4?0:2;if(Math.abs(z)===4||z===0)continue}
       else if(Math.abs(z)===4){j=z===4?1:3;if(x===1)continue}
       if(links[i]>>j&1)continue
       if(theme===2)type=Math.abs(z+x)%2?0:(x%2?2:3)
       else if(theme===5||theme===9&&Math.abs(x)===4||theme===11||theme===15)type=0
       else if(theme>=6)type=1+Math.floor(rnd()*3)
       else if((x+z)%2===0)type=Math.floor(rnd()*4)
       else continue
     }else{
       if(rnd()>density)continue
       type=(theme>=6||theme===2||theme===5||theme===4)&&rnd()<.58?0:Math.floor(rnd()*4)
     }
     set(fixtures,i,j,type)
   }
 }
 // A distant silhouette directly down the arrival hall.
 if(theme&&theme!==13&&!occupied.has(id(0,-4))){
   set(props,id(0,-4),3,mix[0]);lamps[id(0,-4)]=1
 }
 w.vents=w.vents.filter(i=>!lamps[i])
 w.outlets=w.outlets.filter(({i})=>!occupied.has(i))
 return w
}
