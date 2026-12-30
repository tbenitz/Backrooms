// All distances are in metres. Both the roaming resident and transient
// sightings must respect this boundary even when the viewer moves first.
export const buffer=8
export const between=(a,b)=>a+Math.random()*(b-a)
export const ease=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)}

// Trace neighbouring rays. A depth discontinuity gives an actual edge
// of the architecture, including corners of the uploaded model.
export function findCorner({x,z,heading,aspect=1.6},free,wallFree=free){
 const width=Math.min(.79,Math.atan(.68*aspect)),inc=width/15
 function ray(a,limit){
   const u=-Math.sin(a),v=-Math.cos(a)
   for(let t=.14;t<limit;t+=.103)if(!wallFree(x+u*t,z+v*t,.056))return t
   return limit
 }
 let best,score=-1,prev=ray(heading-width,19)
 for(let i=-14;i<=15;i++){
   const a=heading+i*inc,d=ray(a,19)
   const far=Math.max(prev,d),near=Math.min(prev,d),side=prev>d?1:-1
   prev=d
   if(near<2.4||far<10.4||far-near<1.8)continue
   let open=side===1?a-inc:a,closed=side===1?a:a-inc
   for(let j=0;j<6;j++){
     const mid=(open+closed)/2
     if(ray(mid,far)>near+.85)open=mid
     else closed=mid
   }
   const u=-Math.sin(open),v=-Math.cos(open)
   const sx=-side*v,sz=side*u
   for(let r=Math.max(10.2,near+1.45);r<Math.min(far-.49,17.8);r+=1.28){
     const cx=x+r*u,cz=z+r*v
     const clear=t=>ray(open-Math.atan2(t*side,r),Math.hypot(r,t))>=r
     if(clear(-.62)||!clear(.19))continue
     let safe=true
     for(let t=-.8;t<=.52;t+=.09){
       if(!free(cx+t*sx,cz+t*sz,.48)){safe=false;break}
     }
     if(!safe)continue
     const rank=between(1.5,3)-Math.abs(r-12)*.11-Math.abs(a-heading)
     if(rank>score){
       score=rank
       best={mode:'peek',x:cx-.78*sx,z:cz-.78*sz,sx,sz,length:.71,side}
     }
     break
   }
 }
 return best
}

// Slide out just far enough for one shoulder to clear the corner.
// Looking directly at the face shortens the pause, then it ducks away.
export function peekPose(plan,t,player,body,animate,age){
 const p=body.position
 const d=Math.hypot(p.x-player.x,p.z-player.z)
 const seen=((player.x-p.x)*Math.sin(player.heading)+(player.z-p.z)*Math.cos(player.heading))>.976*d&&Math.abs(player.pitch)<.38
 if(seen&&t>plan.reveal+.36)plan.hold=Math.min(plan.hold,t-plan.reveal+.13)
 const leave=t-plan.reveal-plan.hold
 const amount=ease(t/plan.reveal)*(1-ease(leave/plan.pull))
 const lean=ease(t/plan.reveal+.21)*(1-ease(leave/plan.pull-.1))
 const offset=amount*plan.length
 p.set(plan.x+plan.sx*offset,0,plan.z+plan.sz*offset)
 body.rotation.set(0,Math.atan2(player.x-p.x,player.z-p.z),-.145*plan.side*lean,'YXZ')
 animate(age,offset*3,Math.abs(amount-(plan.previous||0))*19,-plan.side*(1-lean)*.57,false,lean*plan.side)
 plan.previous=amount
 return leave>plan.pull+.1
}
export function timedCorner(plan){
 return Object.assign(plan,{reveal:between(.48,1.33),hold:between(1.16,3.7),pull:between(.29,.75)})
}
