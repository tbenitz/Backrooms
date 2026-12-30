// Logical cells share edges. The central square holds the authored interior.
export const S=2.8, N=61, H=30, dirs=[1,N,-1,-N],
  X=i=>i%N-H,Z=i=>Math.floor(i/N)-H,id=(x,z)=>x+H+N*(z+H),
  hub=i=>Math.max(Math.abs(X(i)),Math.abs(Z(i)))<=4,
  gates=[id(5,0),id(1,5),id(-5,0),id(1,-5)]

export function layout(seed,theme=0){
 let t=seed|0
 function rand(){t=t+0x6D2B79F5|0;let a=Math.imul(t^t>>>15,1|t);a^=a+Math.imul(a^a>>>7,61|a);return ((a^a>>>14)>>>0)/4294967296}
 const int=n=>Math.floor(rand()*n),pick=a=>a[int(a.length)]
 const links=new Uint8Array(N*N),pillars=[],zones=links.slice(),rooms=[]
 const heights=new Float32Array(N*N).fill(2.7),roomId=new Int16Array(N*N)
 const valid=(i,d)=>i+d>=0&&i+d<N*N&&Math.abs(X(i+d)-X(i))<=1
 function connect(i,d){links[i]|=1<<dirs.indexOf(d);links[i+d]|=1<<dirs.indexOf(-d)}

 // Reserve the footprint of each room before carving the maze. A one-cell
 // buffer keeps silhouettes intact and leaves passages between adjacent rooms.
 const buffer=links.slice()
 for(let i=0;i<links.length;i++)if(hub(i))buffer[i]=1
 function place(shape,cells,height,columns=false){
   const n=rooms.push({shape,cells,height})
   for(const i of cells){
     roomId[i]=n
     zones[i]=1+['office','colonnade','gallery','ring','elbow','cross','dogleg','horseshoe'].indexOf(shape)
     if(!gates.includes(i))heights[i]=height
     for(const d of [-1,0,1])for(const e of [-N,0,N])buffer[i+d+e]=1
   }
   const minX=Math.min(...cells.map(X)),minZ=Math.min(...cells.map(Z))
   for(const i of cells){
     if(roomId[i-1]===n)connect(i,-1)
     if(roomId[i-N]===n)connect(i,-N)
     if(columns&&(X(i)-minX)%2&&(Z(i)-minZ)%2&&
        [i-1,i-N,i-N-1].every(j=>roomId[j]===n))pillars.push(i)
   }
 }
 // One long, uninterrupted view opens directly off an authored doorway.
 // A different room mix and corridor bias for each building.
 const linear=[6,8,9,11,12,14].includes(theme),vault=[10,13,15].includes(theme)
 const side=int(4),gate=gates[side],length=(linear?15:10)+int(5),gallery=[]
 for(let u=0;u<length;u++)for(let v=-1;v<=1;v++)
   gallery.push(gate+u*dirs[side]+v*dirs[(side+1)%4])
 place('gallery',gallery,4.05,![6,9,12,13,14].includes(theme))
 // Reserve the transition from the original model to procedural ceilings.
 for(let i=0;i<links.length;i++)if(Math.max(Math.abs(X(i)),Math.abs(Z(i)))<=5){
   heights[i]=2.7;buffer[i]=1
 }

 function fit(shape,w,h,height){
   const sx=rand()<.5?1:-1,sz=rand()<.5?1:-1,turn=rand()<.5,mask=[]
   for(let a=0;a<w;a++)for(let b=0;b<h;b++){
     const x=a-(w-1)/2,z=b-(h-1)/2
     if(shape==='ring'&&Math.min(a,b,w-1-a,h-1-b)>=2)continue
     if(shape==='elbow'&&a>1&&b>1)continue
     if(shape==='cross'&&Math.abs(x)>1&&Math.abs(z)>1)continue
     if(shape==='dogleg'&&Math.abs(z)>1&&(z<0?a>1:a<w-2))continue
     if(shape==='horseshoe'&&a>1&&a<w-2&&b>1)continue
     const u=sx>0?a:w-1-a,v=sz>0?b:h-1-b
     mask.push(turn?v+N*u:u+N*v)
   }
   for(let k=0;k<75;k++){
     const origin=id(1-H+int(N-1-(turn?h:w)),1-H+int(N-1-(turn?w:h)))
     if(mask.some(j=>buffer[origin+j]))continue
     place(shape,mask.map(j=>origin+j),height,shape==='colonnade'||(shape==='cross'&&rand()<.35))
     return
   }
 }
 fit('colonnade',11+int(3),9+int(3),5.4)
 fit('office',9+int(3),7+int(3),4.5)
 if(theme===6||theme===14||theme===11)for(let j=0;j<5;j++)fit('office',7+int(3),9+int(5),3.15)
 if(theme===7||theme===12)for(let j=0;j<4;j++)fit('cross',9,11,3.6)
 if(vault)for(let j=0;j<5;j++)fit(theme===13?'office':'colonnade',7+int(4),7+int(3),4.05)
 if(theme===8||theme===9)for(let j=0;j<6;j++)fit('gallery',14+int(10),3,3.6)
 for(let j=0;j<(linear?2:3);j++)for(const shape of ['ring','elbow','cross','dogleg','horseshoe'])
   fit(shape,6+int(4),6+int(4),pick([2.7,3.15,3.6,4.05]))
 for(let j=0;j<6;j++)fit('gallery',9+int(9),1+int(2),pick([2.7,3.6]))
 for(let j=0;j<16;j++)fit(j%3?'office':'colonnade',3+int(4),3+int(3),pick([2.7,3.15,3.6,4.05]))
 for(let j=0;j<26;j++)fit('office',2+int(2),2+int(2),2.7)

 // Grow a winding corridor tree in each remaining region. A ring room,
 // for example, can leave an isolated cluster of offices at its center.
 const region=roomId.slice()
 let count=rooms.length
 for(let start=0;start<links.length;start++){
   if(hub(start)||region[start])continue
   const stack=[start];region[start]=++count
   let last=pick(dirs)
   while(stack.length){
     const k=rand()<.94?stack.length-1:int(stack.length),i=stack[k]
     const options=dirs.filter(d=>valid(i,d)&&!hub(i+d)&&!region[i+d])
     if(!options.length){stack.splice(k,1);continue}
     last=options.includes(last)&&rand()<(linear?.82:theme===15?.24:.52)?last:pick(options)
     connect(i,last);region[i+last]=count;stack.push(i+last)
   }
 }
 // Only carve a handful of entries per room. Join disconnected components
 // first, then add optional shortcuts so the halls have loops and dead ends.
 const edges=rooms.map(()=>[]),parents=Array.from({length:count+1},(_,i)=>i)
 function root(i){while(parents[i]!==i)i=parents[i];return i}
 for(let i=0;i<links.length;i++)for(const d of [1,N]){
   if(!valid(i,d))continue
   const j=i+d
   if(hub(i)||hub(j)){if(hub(i)&&hub(j))connect(i,d);continue}
   if(region[i]===region[j]){
     if(!roomId[i]&&rand()<.072)connect(i,d)
   }else edges[(roomId[i]||roomId[j])-1].push([i,d])
 }
 for(const group of edges){
   let doors=2+int(3)
   while(group.length){
     const n=int(group.length),[i,d]=group[n]
     group[n]=group[group.length-1];group.pop()
     const a=root(region[i]),b=root(region[i+d])
     if(a!==b||doors>0){parents[b]=a;connect(i,d);doors--}
   }
 }
 if(theme===0){
   // Unfinished suites. Remove stretches of partition around a corner,
   // leaving walls that stop mid-room under one continuous ceiling grid.
   for(let a=0;a<132;a++){
     const start=id(int(53)-27,int(53)-27), d=pick([1,N]),side=d===1?N:1
     const length=2+int(4)
     for(let n=0;n<length;n++){
       const i=start+d*n
       if([i,i+side,i+d,i+d+side].some(hub))break
       connect(i,d);connect(i+side,d);connect(i,side)
       if(n===1&&rand()<.41&&!pillars.includes(i+d+side))pillars.push(i+d+side)
     }
   }
   heights.fill(2.7)
   for(const room of rooms)room.height=2.7
 }
 gates.forEach((i,j)=>connect(i,-dirs[j]))
 function distances(start){
   const dist=new Int32Array(links.length).fill(-1),q=[start];dist[start]=0
   for(const i of q)dirs.forEach((d,j)=>{if((links[i]>>j&1)&&dist[i+d]<0){dist[i+d]=dist[i]+1;q.push(i+d)}})
   if(q.length!==N*N)throw Error('Disconnected layout')
   return dist
 }
 const D=distances(id(0,0))
 let exit=-1
 for(let i=0;i<links.length;i++){
   if((links[i]&(links[i]-1))===0&&(exit<0||D[i]>D[exit]))exit=i
 }
 if(exit<0)throw Error('Missing terminal room')
 return {links,exit,zones,pillars,dist:distances(exit),heights,rooms}
}
