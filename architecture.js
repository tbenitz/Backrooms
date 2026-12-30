import * as T from './lib/three.js?v=5'
import {dirs,N,H,S,X,Z,hub} from './layout.mjs?v=5'
import {dx,dz} from './dress.mjs?v=5'
import {surface} from './surfaces.js?v=5'
import {bake} from './light.js?v=5'
import {fixture,car} from './fixtures.js?v=5'
import {landmarks} from './landmarks.js?v=5'
import {interior} from './interiors.js?v=5'
import {halls} from './floors.mjs?v=5'
import {prop,names} from './props.js?v=5'

// Build each object once; clones across rooms share the same geometry.
export function coloredMesh(create,mat){
 const p=[],n=[],colors=[]
 create((geo,color,glow=0)=>{
   const a=geo.attributes,idx=geo.index
   for(let i=0;i<(idx?idx.count:a.position.count);i++){
     const j=idx?idx.getX(i):i
     for(let k=0;k<3;k++){p.push(a.position.array[j*3+k]);n.push(a.normal.array[j*3+k])}
     colors.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255,glow)
   }
   geo.dispose()
 })
 const g=new T.BufferGeometry()
 for(const [attr,vals,size] of [['position',p,3],['normal',n,3],['paint',colors,4]])
   g.setAttribute(attr,new T.BufferAttribute(new Float32Array(vals),size))
 return new T.Mesh(g,mat)
}
let mat,items,templates,grille,socket,sedan
const furniture=new Map()
export function parts(maps,authored){
 mat=surface(3,maps[1],maps);items=surface(4,maps[1])
 templates=names.map((_,i)=>coloredMesh(put=>prop(i,put),items))
 // Extract a real vent and outlet from the model, preserving their UVs.
 const vents=authored[0].geometry.toNonIndexed(),p=vents.attributes.position
 const geo=new T.BufferGeometry()
 const indices=[]
 for(let i=0;i<p.count;i++)if(p.getX(i)>9)indices.push(i)
 geo.setIndex(indices)
 for(const a of ['position','uv'])geo.setAttribute(a,vents.attributes[a])
 grille=new T.Mesh(geo.toNonIndexed().center().scale(.61,1,.61),surface(5,maps[0]))
 socket=new T.Mesh(authored[2].geometry.clone().center().scale(1.32,1.32,1.32),surface(5,maps[2]))
 return items
}
const quadrant=(a,b)=>Math.floor(a/11.2)+','+Math.floor(b/11.2)

export function prepare(world){
 const {theme}=world
 const chunks=new Map(),blocks=[],walls=[],objects=[]
 function batch(x,z){
   const k=quadrant(x,z)
   if(!chunks.has(k))chunks.set(k,{p:[],uv:[]})
   return chunks.get(k)
 }
 function face(arr,kind,height,A,B,C,D){
   arr.p.push(...A,...B,...C,...C,...D,...A)
   for(let j=0;j<6;j++)arr.uv.push(kind,height)
 }
 function box(x,z,w,h,y=0,top=2.7,kind=2,collide=true,arr=batch(x,z)){
   const a=x-w/2,b=x+w/2,c=z-h/2,d=z+h/2
   if(kind<2){face(arr,kind,top,[a,y,c],[a,y,d],[b,y,d],[b,y,c]);return}
   if(collide)blocks.push([a,c,b,d])
   face(arr,kind,top,[a,y,c],[a,y,d],[a,top,d],[a,top,c])
   face(arr,kind,top,[b,y,c],[b,y,d],[b,top,d],[b,top,c])
   face(arr,kind,top,[a,y,c],[b,y,c],[b,top,c],[a,top,c])
   face(arr,kind,top,[a,y,d],[b,y,d],[b,top,d],[a,top,d])
   if(kind>=9)face(arr,kind,top,[a,top,c],[a,top,d],[b,top,d],[b,top,c])
   if(kind===4||kind>=9)face(arr,kind===4?6:kind,top,[a,y,c],[a,y,d],[b,y,d],[b,y,c])
 }
 function stairs(x,z,f){
   const arr=batch(x,z)
   function pt(r,u,y){return [x+dx[f]*r+dz[f]*u,y,z+dz[f]*r-dx[f]*u]}
   for(let i=0;i<9;i++){
     const a=-1.4+i*S/9,b=a+S/9,y=-.175*i
     face(arr,6,0,pt(a,-1.4,y),pt(a,1.4,y),pt(b,1.4,y),pt(b,-1.4,y))
     face(arr,6,0,pt(b,-1.4,y),pt(b,1.4,y),pt(b,1.4,y-.175),pt(b,-1.4,y-.175))
     face(arr,7,0,pt(b-.023,-1.4,y+.003),pt(b-.023,1.4,y+.003),pt(b,1.4,y+.003),pt(b,-1.4,y+.003))
   }
   // A recessed, unlit landing just beyond the last visible tread.
   face(arr,8,0,pt(1.303,-.89,-1.5),pt(1.303,.89,-1.5),pt(1.303,.89,.97),pt(1.303,-.89,.97))
   for(const u of [-.919,.919])face(arr,7,0,pt(1.302,u-.012,-1.5),pt(1.302,u+.012,-1.5),pt(1.302,u+.012,.93),pt(1.302,u-.012,.93))
   for(const u of [-1.4,1.4])face(arr,6,0,pt(-1.4,u,0),pt(1.4,u,0),pt(1.4,u,-2),pt(-1.4,u,-2))
   face(arr,6,0,pt(1.4,-1.4,0),pt(1.4,1.4,0),pt(1.4,1.4,-2),pt(1.4,-1.4,-2))
 }
 const {heights,links,lamps}=world
 for(let i=0;i<N*N;i++){
   if(!theme&&hub(i))continue
   const x=X(i)*S,z=Z(i)*S,ht=heights[i],kind=world.zones[i]===1||world.zones[i]===7?3:2
   if(world.steps.has(i))stairs(x,z,world.steps.get(i).face)
   else box(x,z,S,S,theme===1?.24:0,0,0)
   box(x,z,S,S,ht,ht,1+lamps[i]*.1)
   dirs.forEach((d,j)=>{
     const a=x+dx[j]*S/2,b=z+dz[j]*S/2
     const other=heights[i+d]||0
     if(links[i]>>j&1){
       if(ht>other+.01)box(a,b,j%2?S:.04,j%2?.04:S,other-.006,ht+.005,kind,false)
       return
     }
     if((j===2&&X(i)>-H||j===3&&Z(i)>-H)&&(theme||!hub(i+d)))return
     box(a,b,j%2?S+.16:.16,j%2?.16:S+.16,0,Math.max(ht,other)+.01,kind)
     walls.push([a,b,j%2])
   })
 }
 // The baked room has no exterior finish.
 if(!theme)for(const sign of [-1,1]){
   for(const [lo,hi] of [[-12.96,-1.04],[1.04,12.96]])box(sign*12.92,(lo+hi)/2,.16,hi-lo,0,2.71)
   for(const [lo,hi] of [[-12.96,S-1.04],[S+1.04,12.96]])box((lo+hi)/2,sign*12.92,hi-lo,.16,0,2.71)
   for(const edge of [-1,1]){
     box(sign*12.49,edge*1.1,.76,.13,0,2.71)
     box(S+edge*1.1,sign*12.49,.13,.76,0,2.71)
   }
 }

 // Semicircular spans are built in section, with tiled interior reveals.
 function arcade(a,b,z,ht,rotated){
   const r=(b-a)/2-.38,mid=(a+b)/2
   const spring=Math.max(2.3,ht-r-1.0),arr=rotated?batch(z,mid):batch(mid,z)
   const pt=(t,y,w)=>rotated?[z+w,y,t]:[t,y,z+w]
   for(let k=0;k<18;k++){
     const u=k*Math.PI/18,v=(k+1)*Math.PI/18
     const l=mid+r*Math.cos(u),m=mid+r*Math.cos(v),y=spring+r*Math.sin(u),d=spring+r*Math.sin(v)
     for(const h of [-.32,.32]){
       face(arr,2,ht,pt(l,y,h),pt(m,d,h),pt(m,ht,h),pt(l,ht,h))
     }
     face(arr,2,ht,pt(l,y,-.32),pt(m,d,-.32),pt(m,d,.32),pt(l,y,.32))
   }
 }
 for(const i of world.pillars){
   const x=(X(i)-.5)*S,z=(Z(i)-.5)*S,ht=heights[i]
   const size=halls[theme][3]
   box(x,z,size,size,0,ht+.01,2)
   if(theme===2||theme===5){
     for(const y of [0,ht-.32])box(x,z,size+.2,size+.2,y,y+.32,9,false)
     box(x,z,size+.1,size+.1,.32,.38,11,false)
   }
   if((theme===1||theme===15)&&ht>4.8){
     for(const j of [1,N]){
       for(const step of [2,3]){
         const next=i+step*j
         if(!world.pillars.includes(next)||heights[next]!==ht||hub(i)!==hub(next))continue
         const start=j===1?x:z
         arcade(start,start+S*step,j===1?z:x,ht,j!==1);break
       }
     }
   }
 }
 // Mechanical services, garage girders and the hotel lobby's hanging brass lights.
 if(theme)for(let i=0;i<N*N;i++){
   const a=X(i),b=Z(i),x=a*S,z=b*S,ht=heights[i]
   if(theme===3&&b%2===0)box(x,z+1.16,S,.33,ht-.36,ht,9,false)
   if(theme===4||theme===3){
     const row=theme===4?2:4
     if(a%row===0){
       for(let j=0;j<(theme===4?3:2);j++){
         const r=j===0?.122:.073,s=x+.44+.3*j,y=ht-(theme===4?.51:.48)
         const arr=batch(x,z)
         for(let k=0;k<8;k++){
           const p=(m,h)=>[s+r*Math.cos(m*Math.PI/4),y+r*Math.sin(m*Math.PI/4),z+h]
           face(arr,j===1?11:10,ht,p(k,-1.4),p(k+1,-1.4),p(k+1,1.4),p(k,1.4))
         }
       }
       box(x+.72,z+.77,1.04,.076,ht-.659,ht-.61,9,false)
       for(const q of [.24,1.2])box(x+q,z+.77,.036,.06,ht-.61,ht,9,false)
     }
   }
   // A few clusters of discarded correspondence in the hotel.
   if(theme===2&&!world.steps.has(i)&&((i*113)%37<2||i===N*H+H+N)){
     const arr=batch(x,z)
     for(let j=0;j<6;j++){
       const u=x+Math.sin(i*17+j*14)*.78,v=z+Math.cos(2*i+j)*.64
       const angle=i*1.78+3.35*j
       const pt=(a,b)=>[u+Math.cos(angle)*a+Math.sin(angle)*b,.004+.002*j,v+Math.cos(angle)*b-Math.sin(angle)*a]
       face(arr,13,0,pt(-.14,-.19),pt(.14,-.19),pt(.14,.19),pt(-.14,.19))
     }
   }
   if(theme===2&&lamps[i]&&ht>3.46){
     const y=ht-(hub(i)?1.89:.68)
     box(x,z,.036,.036,y,ht,11,false)
     for(let k=0;k<8;k++){
       const u=x+.42*Math.cos(k*Math.PI/4),v=z+.42*Math.sin(k*Math.PI/4)
       box(u,v,.114,.114,y,y+.268,12,false)
       box(u,v,.136,.136,y-.065,y,11,false)
     }
     for(const r of [0,1])box(x,z,r?.91:.052,r?.052:.91,y-.045,y,11,false)
     for(const r of [-.295,.295])box(x+r,z,.044,.68,y-.045,y,11,false)
   }
 }
 landmarks(world,{box,objects,blocks,batch,face})
 if(theme===3){

   for(const [x,z] of [[-7,-6.93],[-7,1.4],[7,6.92],[7,-1.4],[7,-6.88]]){
     objects.push([x,z,Math.sign(x)*Math.PI/2,-1,1])
     blocks.push([x-2.23,z-.98,x+2.23,z+.98])
   }
 }
 if(theme===5){
   // Pairs of double-sided book stacks with walkable cross aisles.
   for(const x of [-8.4,-4.2,4.2,8.4])for(const z of [-7,0,7]){
     for(const h of [-1,1])for(const offset of [-1.18,1.18]){
       objects.push([x+h*.495,z+offset,h*Math.PI/2,0,1.74])
     }
     blocks.push([x-.99,z-2.36,x+.99,z+2.36])
   }
 }
 for(const {x,z,j,type} of world.fixtures){
   objects.push([x,z,(-1-j)*Math.PI/2,type,1])
   const w=j%2?1.17:.47,h=j%2?.47:1.17
   blocks.push([x-w,z-h,x+w,z+h,true])
 }
 // The original uncanny props are permanent obstacles. A narrow pad
 // beneath wall-mounted items keeps the middle of the cell traversable.
 for(const {x,z,j,type} of world.props){
   const width=[.6,.81,.58,.66,.46,.71,.78,.52][type]
   const w=j%2?width:.418,h=j%2?.418:width
   blocks.push([x-w,z-h,x+w,z+h,true])
 }
 for(const t of world.secrets){
   const {x,z,dir:j}=t,arr={p:[],uv:[]},w=j%2?1.4:.083,h=j%2?.083:1.4
   t.bounds=[x-w,z-h,x+w,z+h]
   t.height=Math.min(heights[t.entry],heights[t.trail.at(-1)])
   box(x,z,w*2,h*2,0,t.height+.01,4,false,arr)
   t.panelData=arr
 }
 for(const data of chunks.values()){
   data.p=new Float32Array(data.p);data.uv=new Float32Array(data.uv)
 }
 bake(world,blocks)
 return {world,chunks,blocks,walls,objects}
}

export function build({world,chunks,blocks,walls,objects},authored){
 const {theme,heights}=world
 const meshes=[],unique=[]
 const scene=new T.Scene();scene.background=new T.Color(0x19170e)
 if(!theme)for(const m of authored)scene.add(m)
 function furnishing(type){
   const key=theme*4+type
   if(!furniture.has(key))furniture.set(key,coloredMesh(put=>(theme>=6?interior:fixture)(theme,type,put),items))
   return furniture.get(key).clone()
 }
 function add(mesh,key,owned=false){
   mesh.name=key;meshes.push(mesh);scene.add(mesh)
   if(owned)unique.push(mesh.geometry)
   else{mesh.updateMatrix();mesh.matrixAutoUpdate=false}
 }
 function meshOf({p,uv}){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(p instanceof Float32Array?p:new Float32Array(p),3))
   geo.setAttribute('uv',new T.BufferAttribute(uv instanceof Float32Array?uv:new Float32Array(uv),2))
   return new T.Mesh(geo,mat)
 }

 if(theme===3)sedan??=coloredMesh(car,items)
 for(const [x,z,angle,type,scale] of objects){
   const mesh=type===-1?sedan.clone():furnishing(type)
   mesh.position.set(x,.005,z);mesh.rotation.y=angle;mesh.scale.y=scale

   add(mesh,quadrant(x,z))
 }
 for(const [k,data] of chunks)add(meshOf(data),k,true)
 if(![1,2,5,10,13,15].includes(theme))for(const i of world.vents){
   const mesh=grille.clone(),x=X(i)*S,z=Z(i)*S
   mesh.position.set(x,heights[i]-.037,z);add(mesh,quadrant(x,z))
 }
 if(![1,3,4,10,15].includes(theme))for(const {i,j} of world.outlets){
   const mesh=socket.clone(),x=X(i)*S+dx[j]*1.312,z=Z(i)*S+dz[j]*1.312
   mesh.position.set(x,.32,z);mesh.rotation.y=j*Math.PI/2;add(mesh,quadrant(x,z))
 }
 for(const p of world.props){
   const {type,x,z,j}=p,mesh=templates[type].clone()
   mesh.position.set(x,.005,z);mesh.rotation.y=(-1-j)*Math.PI/2
   add(mesh,quadrant(x,z))
   p.mesh=mesh
 }
 for(const t of world.secrets){
   t.panel=meshOf(t.panelData);add(t.panel,quadrant(t.x,t.z),true)
 }
 return {scene,blocks,walls,meshes,dispose:()=>unique.forEach(g=>g.dispose())}
}
