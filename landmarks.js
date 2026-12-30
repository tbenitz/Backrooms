import {X,Z,N,S,hub} from './layout.mjs?v=4'

// Fixed, measured assemblies in each landing. All dimensions are metres.
// Keep a cross aisle and the four exit paths open through each arrangement.
export function landmarks(w,{box,objects,blocks,batch,face}){
 const t=w.theme,h=w.heights[(N*N-1)/2]
 if(t<6)return
 const signs=[-1,1]
 const part=(x,z,width,depth,y,height,k=14)=>box(x,z,width,depth,y,y+height,k,false)
 const solid=(x,z,a,b)=>blocks.push([x-a/2,z-b/2,x+a/2,z+b/2,true])
 function display(x,z,count,angle=0,scale=1){
   for(let j=0;j<count;j++)for(const dir of signs){
     const a=(j-(count-1)*.5)*2.37,b=dir*.5
     objects.push([x+Math.cos(angle)*a+Math.sin(angle)*b,z+Math.cos(angle)*b-Math.sin(angle)*a,angle+(dir<0?Math.PI:0),0,scale])
   }
   solid(x,z,angle?2:count*2.37,angle?count*2.37:2)
 }
 if(t===6){
   // Paired desks, steel floor tracks and fabric partitions.
   for(const x of [-6.9,-2.68,2.68,6.9])for(const z of [-5.4,5.4]){
     display(x,z,3,Math.PI/2)
     solid(x,z,2.36,7.24)
     part(x,z,.09,7.2,0,1.58,15)
     part(x,z,.111,7.2,1.58,.027,20)
     for(const j of [-3.57,-1.19,1.19,3.57]){
       part(x,z+j,2.36,.077,0,1.56,15)
       part(x,z+j,2.4,.098,1.56,.037,20)
     }
   }

 }
 if(t===7){
   // Two conference suites with cantilever seats, folders and table lamps.
   for(const x of [-5.2,5.2]){
     for(const z of [-5.3,5.3]){
       part(x,z,1.84,5.5,.74,.098,16)
       for(const dz of [-1.84,1.84])part(x,z+dz,1.36,.18,0,.74,14)
       for(const d of signs)for(let j=-2;j<=2;j++){
         const a=x+d*1.29,b=z+j*1.03
         part(a,b,.56,.58,.411,.104,14)
         part(a+d*.254,b,.098,.57,.515,.57,14)
         part(a,b,.064,.06,.045,.389,20)
         part(a,b,.47,.09,.036,.044,20)
         part(a,b,.087,.47,.036,.044,20)
         if(j!==1)part(x+d*.642,b,.29,.226,.839,.018,17)
       }
       for(const dz of [-1.7,1.7]){
         part(x,z+dz,.2,.22,.84,.027,16)
         part(x,z+dz,.028,.025,.86,.37,20)
         part(x,z+dz,.275,.36,1.201,.14,18)
       }
       solid(x,z,3.27,5.57)
     }
     // Tall slatted screens between suites.
     for(const z of [-5.2,5.2]){
       for(let j=0;j<30;j++)part(x-3+j*.205,z-3.31,.092,.14,0,h,16)
       solid(x,z-3.31,6.13,.16)
     }
   }
 }
 if(t===8){
   // Recessed train faces along the two sides of a through platform.
   for(const dir of signs)for(const z of [-6.64,6.64]){
     const x=dir*10.3
     part(x,z,3.32,9.58,0,3.27,20);solid(x,z,3.35,9.61)
     const side=(x-.01*dir)-1.66*dir
     part(side,z,.034,9.56,.7,.23,19)
     part(side,z,.034,9.56,2.84,.19,14)
     for(let j=-2;j<=2;j++){
       const u=z+j*1.83
       if(Math.abs(j)===1){
         for(const r of signs){
           part(side-.032*dir,u+r*.38,.094,.727,.05,2.74,14)
           part(side-.06*dir,u+r*.38,.092,.68,.095,2.63,20)
           part(side-.108*dir,u+r*.38,.043,.52,1.32,1.09,25)
         }
       }else{
         part(side-.045*dir,u,.068,1.6,1.26,1.26,14)
         part(side-.084*dir,u,.033,1.47,1.42,1.024,25)
         part(side-.104*dir,u,.014,.045,1.42,1.024,20)
       }
     }
     part(x-dir*2.47,z,.33,9.97,.003,.012,21)
     for(const j of signs)part(x-dir*1.23,z+j*4.816,.18,.04,1.05,.15,19)
   }
   for(const z of [-7,0,7]){
     part(0,z,4.4,.19,2.79,.73,14)
     for(const x of [-1.9,1.9])part(x,z,.054,.067,3.45,h-3.45,14)
     part(0,z+.104,4.24,.018,2.915,.46,30)
   }
 }
 if(t===9)for(const x of [-7,-3,3,7])for(const z of [-5.4,5.4]){
   display(x,z,3,Math.PI/2)
   part(x,z,.13,7.13,0,1.56,20)
   part(x,z,.25,7.2,1.58,.125,23)
 }
 if(t===10){
   // Iron ribs under the glass, hanging grow lights, propagation benches.
   for(const a of [-11.2,-8.4,-5.6,-2.8,0,2.8,5.6,8.4,11.2]){
     part(a,0,.093,25.1,h-.24,.24,14)
     part(0,a,25.1,.063,h-.38,.19,14)
   }
   for(const x of [-7.1,-2.94,2.94,7.1])for(const z of [-5.4,5.4]){
     display(x,z,3,Math.PI/2)
     for(const j of signs)part(x,z+j*2.95,.052,.052,3.51,h-3.51,14)
     part(x,z,.25,6.14,3.5,.105,22)
     const arr=batch(x,z)
     // Each fern bends out from a central stalk. The two sides of the
     // blade have different slopes so a midrib catches the overhead light.
     for(let j=0;j<9;j++){
       const a=x+.16*Math.sin(j*1.37),b=z-2.73+.68*j
       for(let k=0;k<10;k++){
         const angle=k*2.399+j*3.65,dx=Math.cos(angle),dz=Math.sin(angle)
         const height=.58+.88*Math.sin(k*.77+j*3.7)**2
         const reach=.42+Math.cos(j*4+k*5)**2*.45
         const pt=(u,d)=>{
           const r=reach*u*u,y=1.065+height*(1.62*u-1.04*u*u)
           const wave=Math.sin(Math.PI*u)
           const w=.113*d*wave
           return [a+dx*r+dz*w,y-Math.abs(d)*.047*wave,b+dz*r-dx*w]
         }
         for(let l=0;l<5;l++)for(const d of signs){
           const m=l/5,n=(l+1)/5
           face(arr,33+(k+j)%3,0,pt(m,0),pt(m,d),pt(n,d),pt(n,0))
         }
       }
     }
   }
 }
 if(t===11){
   for(const x of [-7.7,-3.5,3.5,7.7])for(const z of [-5.4,5.4]){
     display(x,z,3,Math.PI/2)
     for(const d of signs){
       for(const j of [-3.53,-1.17,1.17,3.53])part(x+d*.977,z+j,.103,.106,0,5.73,15)
       for(const y of [.07,2.62,4.42,5.55])part(x+d*.954,z,.12,7.21,y,.141,21)
     }
     for(const y of [2.66,4.45]){
       part(x,z,1.92,7.22,y,.1,20)
       for(let j=-2;j<=2;j++){
         const b=z+j*1.412
         if(Math.cos(x*j+z+y)> .85)continue
         part(x,b,1.81,1.32,y+.1,1.05,31)
         for(const r of signs)part(x,b+r*.4,1.82,.039,y+.098,1.072,14)
       }
     }
   }
 }
 if(t===12){
   for(const d of signs)for(const z of [-7.9,-3.25,3.25,7.9]){
     const x=5.89*d
     part(x,z,2.31,.997,.51,.127,20)
     part(x,z,2.18,.953,.628,.21,17)
     part(x+.736*d,z,.51,.82,.84,.138,17)
     part(x-.358*d,z,1.36,.973,.84,.045,23)
     for(const u of signs){
       part(x+u*1.136,z,.065,.997,.54,.55,17)
       for(const a of signs){
         part(x+u*.88,z+a*.407,.068,.069,.065,.451,20)
         part(x+u*.88,z+a*.407,.137,.099,0,.118,14)
       }
     }
     solid(x,z,2.36,1.04)
     objects.push([x+1.4*d,z+1.36,d<0?Math.PI/2:-Math.PI/2,0,1])
     solid(x+1.4*d,z+1.36,.94,2.28)
     part(x,z-1.47,5.01,.1,h-.19,.12,20)
     part(x+d*.76,z-1.47,3.19,.1,.197,h-.37,29)
     solid(x+d*.76,z-1.47,3.2,.11)
   }
 }
 if(t===13){
   part(0,-10.23,16,.23,2.26,5.28,14)
   part(0,-10.102,15.5,.04,2.51,4.8,26)
   for(const d of signs)for(const z of [-8.7,-4,0,4,8.7]){
     part(11.99*d,z,.45,1.27,0,h,29);solid(11.99*d,z,.46,1.28)
     part(11.73*d,z,.207,.24,1.81,.66,18)
   }
   for(const z of [-6.62,-4.8,-2.98,2.98,4.8,6.62])for(const x of [-8.41,-5.96,-3.51,3.51,5.96,8.41]){
     objects.push([x,z,Math.PI,0,1]);solid(x,z,2.35,.95)
   }
 }
 if(t===14){
   for(const x of [-8.21,-4.18,4.18,8.21])for(const z of [-5.3,5.3]){
     display(x,z,3,Math.PI/2)
     const a=x-Math.sign(x)*1.37
     part(a,z,1.33,.07,2.73,.63,23)
     part(a,z+.046,1.22,.019,2.83,.431,32)
     for(const r of signs)part(a+r*.54,z,.02,.028,3.36,h-3.36,14)
   }
 }
 if(t===15)for(const x of [-6.94,6.94])for(const z of [-6.8,6.8]){
   display(x,z,2,Math.PI/2,1.23)
 }
 // Freestanding objects at the centre of larger generated rooms, aligned
 // with the seam between cells. Keep each 40cm navigation lane accessible.
 for(const r of w.rooms){
   if(r.cells.length<24||r.shape==='colonnade')continue
   const allowed=new Set(r.cells)
   const blocked=new Set(w.pillars)
   for(const i of r.cells){
     if((X(i)+31)%3!==0||(Z(i)+29)%3!==0)continue
     if(![-2,-1,0,1].every(j=>[-N,0,N].every(k=>allowed.has(i+j+k)&&!blocked.has(i+j+k))))continue
     const x=(X(i)-.5)*S,z=Z(i)*S
     display(x,z,1,Math.PI/2)
     if(t===6)part(x,z,.093,2.46,0,1.56,15)
   }
 }
}
