// Logical cells share edges. The central square holds the authored interior.
export const S=2.8, N=61, H=30, dirs=[1,N,-1,-N],
  X=i=>i%N-H,Z=i=>Math.floor(i/N)-H,id=(x,z)=>x+H+N*(z+H),
  hub=i=>Math.max(Math.abs(X(i)),Math.abs(Z(i)))<=4,
  gates=[id(5,0),id(1,5),id(-5,0),id(1,-5)]
export function layout(seed){
 let t=seed|0
 function rand(){t=t+0x6D2B79F5|0;let a=Math.imul(t^t>>>15,1|t);a^=a+Math.imul(a^a>>>7,61|a);return ((a^a>>>14)>>>0)/4294967296}
 const pick=a=>a[Math.floor(rand()*a.length)],links=new Uint8Array(N*N),seen=links.slice(),pillars=[],zones=links.slice()
 const valid=(i,d)=>i+d>=0&&i+d<N*N&&Math.abs(X(i+d)-X(i))<=1
 function connect(i,d){links[i]|=1<<dirs.indexOf(d);links[i+d]|=1<<dirs.indexOf(-d)}
 // Growing tree with directional persistence, occasional return to an older branch.
 const stack=[0];seen[0]=1;let last=1
 while(stack.length){
   const j=rand()<.93?stack.length-1:Math.floor(rand()*stack.length),i=stack[j]
   const options=dirs.filter(d=>valid(i,d)&&!hub(i+d)&&!seen[i+d])
   if(!options.length){stack.splice(j,1);continue}
   last=options.includes(last)&&rand()<.55?last:pick(options)
   connect(i,last);seen[i+last]=1;stack.push(i+last)
 }
 for(let i=0;i<links.length;i++)for(const d of [1,N]){
   if(!valid(i,d))continue
   if(hub(i)&&hub(i+d)||!hub(i)&&!hub(i+d)&&rand()<.086)connect(i,d)
 }
 gates.forEach((i,j)=>connect(i,-dirs[j]))
 // Open office bays, colonnades, and long cross-passages.
 for(let k=0;k<88;k++){
   let w=2+Math.floor(rand()*5),h=2+Math.floor(rand()*5)
   if(k%4===0){w=12;h=1;if(rand()<.5)[w,h]=[h,w]}
   let x=Math.floor(rand()*(N-w))-H,z=Math.floor(rand()*(N-h))-H
   if(x<=5&&z<=5&&x+w>=-5&&z+h>=-5)continue
   const type=1+Math.floor(rand()*3)
   for(let a=0;a<w;a++)for(let b=0;b<h;b++){
     let i=id(x+a,z+b);zones[i]=type
     if(a)connect(i,-1)
     if(b)connect(i,-N)
     if(a&&b&&a%2&&b%2&&type===2)pillars.push(i)
   }
 }
 function distances(start){
   const dist=new Int32Array(links.length).fill(-1),q=[start];dist[start]=0
   for(const i of q)dirs.forEach((d,j)=>{if((links[i]>>j&1)&&dist[i+d]<0){dist[i+d]=dist[i]+1;q.push(i+d)}})
   if(q.length!==N*N)throw Error('Disconnected layout')
   return dist
 }
 let start=id(0,0),D=distances(start)
 const ends=Array.from(links.keys()).filter(i=>D[i]>30&&(links[i]&(links[i]-1))===0)
 const exit=(ends.length?ends:Array.from(links.keys())).reduce((a,b)=>D[a]>D[b]?a:b)
 return {links,exit,zones,pillars,dist:distances(exit)}
}
