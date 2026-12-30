import * as T from './lib/three.js?v=2'
import {dirs,N,H,S,X,Z,hub} from './layout.mjs?v=2'
import {dx,dz} from './dress.mjs'
import {surface} from './surfaces.js'
import {bake} from './light.js'
import {prop,names} from './props.js'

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
let mat,items,templates,grille,socket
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
export function build(world,authored){
 const scene=new T.Scene();scene.background=new T.Color(0x19170e)
 const chunks=new Map(),blocks=[],walls=[],meshes=[],unique=[]
 for(const m of authored)scene.add(m)
 function add(mesh,key,owned=false){
   mesh.name=key;meshes.push(mesh);scene.add(mesh)
   if(owned)unique.push(mesh.geometry)
 }
 function batch(x,z){
   const k=quadrant(x,z)
   if(!chunks.has(k))chunks.set(k,{p:[],uv:[]})
   return chunks.get(k)
 }
 function face(arr,kind,height,A,B,C,D){
   arr.p.push(...A,...B,...C,...C,...D,...A)
   for(let j=0;j<6;j++)arr.uv.push(kind,height)
 }
 function meshOf({p,uv}){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3))
   geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
   return new T.Mesh(geo,mat)
 }
 function box(x,z,w,h,y=0,top=2.7,kind=2,collide=true,arr=batch(x,z)){
   const a=x-w/2,b=x+w/2,c=z-h/2,d=z+h/2
   if(kind<2){face(arr,kind,top,[a,y,c],[a,y,d],[b,y,d],[b,y,c]);return}
   if(collide)blocks.push([a,c,b,d])
   face(arr,kind,top,[a,y,c],[a,y,d],[a,top,d],[a,top,c])
   face(arr,kind,top,[b,y,c],[b,y,d],[b,top,d],[b,top,c])
   face(arr,kind,top,[a,y,c],[b,y,c],[b,top,c],[a,top,c])
   face(arr,kind,top,[a,y,d],[b,y,d],[b,top,d],[a,top,d])
   if(kind===4)face(arr,6,top,[a,y,c],[a,y,d],[b,y,d],[b,y,c])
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
   if(hub(i))continue
   const x=X(i)*S,z=Z(i)*S,ht=heights[i],kind=world.zones[i]===1||world.zones[i]===7?3:2
   if(world.steps.has(i))stairs(x,z,world.steps.get(i).face)
   else box(x,z,S,S,0,0,0)
   box(x,z,S,S,ht,ht,1+lamps[i]*.1)
   dirs.forEach((d,j)=>{
     const a=x+dx[j]*S/2,b=z+dz[j]*S/2
     const other=heights[i+d]||0
     if(links[i]>>j&1){
       if(ht>other+.01)box(a,b,j%2?S:.04,j%2?.04:S,other-.006,ht+.005,kind,false)
       return
     }
     if(j===2&&X(i)>-H&&!hub(i+d)||j===3&&Z(i)>-H&&!hub(i+d))return
     box(a,b,j%2?S+.16:.16,j%2?.16:S+.16,0,Math.max(ht,other)+.01,kind)
     walls.push([a,b,j%2])
   })
 }
 // The baked room has no exterior finish.
 for(const sign of [-1,1]){
   for(const [lo,hi] of [[-12.96,-1.04],[1.04,12.96]])box(sign*12.92,(lo+hi)/2,.16,hi-lo,0,2.71)
   for(const [lo,hi] of [[-12.96,S-1.04],[S+1.04,12.96]])box((lo+hi)/2,sign*12.92,hi-lo,.16,0,2.71)
   for(const edge of [-1,1]){
     box(sign*12.49,edge*1.1,.76,.13,0,2.71)
     box(S+edge*1.1,sign*12.49,.13,.76,0,2.71)
   }
 }
 for(const i of world.pillars)box((X(i)-.5)*S,(Z(i)-.5)*S,.68,.68,0,heights[i]+.01)
 for(const [k,data] of chunks)add(meshOf(data),k,true)
 for(const i of world.vents){
   const mesh=grille.clone(),x=X(i)*S,z=Z(i)*S
   mesh.position.set(x,heights[i]-.037,z);add(mesh,quadrant(x,z))
 }
 for(const {i,j} of world.outlets){
   const mesh=socket.clone(),x=X(i)*S+dx[j]*1.312,z=Z(i)*S+dz[j]*1.312
   mesh.position.set(x,.32,z);mesh.rotation.y=j*Math.PI/2;add(mesh,quadrant(x,z))
 }
 for(const p of world.props){
   const {type,x,z,j}=p,mesh=templates[type].clone()
   mesh.position.set(x,.005,z);mesh.rotation.y=(-1-j)*Math.PI/2
   add(mesh,quadrant(x,z))
   const w=j%2?.82:.41,h=j%2?.41:.82
   blocks.push([x-w,z-h,x+w,z+h,true])
 }
 for(const t of world.secrets){
   const {x,z,dir:j}=t,arr={p:[],uv:[]},w=j%2?1.4:.083,h=j%2?.083:1.4
   t.bounds=[x-w,z-h,x+w,z+h]
   t.height=Math.min(heights[t.entry],heights[t.trail.at(-1)])
   box(x,z,w*2,h*2,0,t.height+.01,4,false,arr)
   t.panel=meshOf(arr);add(t.panel,quadrant(x,z),true)
 }
 bake(world,blocks)
 return {scene,blocks,walls,meshes,dispose:()=>unique.forEach(g=>g.dispose())}
}
