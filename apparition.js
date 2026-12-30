import * as T from './lib/three.js?v=3'
import {coloredMesh} from './architecture.js?v=3'

// A walking knot of telephone wire with a suspended porcelain face.
export function makeVisitor(material){
 const V=T.Vector3
 function sculpt(put){
   const cord=(pts,w,col=0x110e0c)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V(...p))),16,w,6),col)
   const head=(x,y,z,a,b,c,color,glow=0)=>{
     const geo=new T.SphereGeometry(1,24,14).scale(a,b,c).translate(x,y,z)
     put(geo.rotateZ(-.42).translate(.014,1.87,.17),color,glow)
   }
   for(let j=0;j<14;j++){
     const a=Math.PI*j/7,r=Math.cos(a),s=Math.sin(a)
     cord([[.065*r,.83,.09*s],[.12*r,1.23,.02+.1*s],[.21*r,1.48,.14*s],[.09*s,1.65,.095*r],[.07*r,1.93,.08]],.033)
   }
   for(const k of [-1,1]){
     const j=k===1?.14:0
     for(let i=-1;i<=1;i++){
       cord([[.09*k,.97,0],[k*.175,.53,.044*i+j],[.21*k,.12,-.14+.02*i],[.27*k,0,.022]],.034)
       cord([[.12*k,1.54,.01],[k*.27,1.48,.026*i],[.46*k,1.03+j,-.08],[.42*k,.57+j,.15+.017*i],[.461*k,.51+j,.229]],.024)
     }
     for(let i=0;i<5;i++){
       const f=.392+i*.032
       cord([[.45*k,.54+j,.201],[k*f,.455+j,.277],[k*(f+.02),.36+j,.299],[k*(f-.03),.335+j,.34]],.009)
     }
     for(let i=0;i<4;i++)cord([[.08*k,1.61,0],[k*(.17+i*.043),2.09-i*.06,-.1],[k*(.21+i*.033),1.69,.03],[.26*k,1.2+i*.045,.2]],.009)
   }
   head(0,0,0,.153,.235,.095,0xbaa882,.32)
   for(const k of [-1,1]){
     head(.053*k,.04,.083,.033,.051,.024,0x040303)
     head(.052*k,.046,.108,.005,.006,.004,0xffdb7e,1)
   }
   head(0,-.103,.082,.029,.073,.023,0x090705)
 }
 const visitor=coloredMesh(sculpt,material)
 visitor.visible=false
 return visitor
}

// The Usher. Each floor dresses the same jointed skeleton with local
// materials. Face fittings sit in front of the mask, towards positive Z.
export function makeStalker(material,theme){
 const body=new T.Group(),V=T.Vector3
 body.name='The Usher'
 const metal=[0x846139,0x377179,0x943934,0x5d614c,0x8d3926,0x6f5842][theme]
 const glow=[0xffdc70,0x78fffa,0xff4551,0xff992f,0xff5518,0xc7e5a1][theme]
 const robe=[0x24201e,0x18292d,0x451b23,0x262c29,0x341e18,0x372f29][theme]
 const bone=0xd6caa4,black=0x100f10
 function segment(parent,x,y,z,pieces){
   const mesh=coloredMesh(put=>{
     const wire=(pts,r,c=black,g=0)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V(...p))),9,r,6),c,g)
     const ball=(x,y,z,w,h,d,c,g=0)=>put(new T.SphereGeometry(1,12,8).scale(w,h,d).translate(x,y,z),c,g)
     const box=(x,y,z,w,h,d,c,g=0,angle=0)=>put(new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z),c,g)
     const ring=(x,y,z,w,r,c,g=0)=>put(new T.TorusGeometry(w,r,6,24).translate(x,y,z),c,g)
     pieces({put,wire,ball,box,ring})
   },material)
   mesh.position.set(x,y,z);parent.add(mesh)
   return mesh
 }
 const torso=segment(body,0,1.15,0,({put,wire,ball,box})=>{
   // Knotted bundles of flex cable wrapped around a tapering spine.
   put(new T.CylinderGeometry(.21,.088,.63,12).scale(1,.97,.63).translate(0,.30,0),robe)
   ball(0,0,0,.136,.117,.106,robe)
   ball(0,.592,0,.29,.106,.127,robe)
   for(let i=0;i<9;i++){
     const a=i*Math.PI*2/9
     const pts=[-.12,.04,.26,.44,.62,.75,.88].map((h,j)=>{
       const b=a+Math.sin(h*3.4),r=[.1,.146,.121,.18,.213,.073,.09][j]
       return [Math.sin(b)*r,h,Math.cos(b)*r*.77+h*h*.12]
     })
     wire(pts,.028,i%2?black:robe)
   }
   for(const k of [-1,1]){
     wire([[k*.11,.68,.1],[k*.23,.56,.102],[k*.181,.18,.16],[k*.095,.05,.07]],.013,metal)
     for(let j=0;j<5;j++){
       const y=.57-j*.08,w=.212-j*.018
       wire([[0,y-.09,.147],[k*w*.66,y-.03,.15],[k*w,y,.04],[k*w*.58,y-.04,-.11]],.018,j===1?glow:metal,j===1?.36:.12)
     }
     if(theme===3)box(k*.094,.428,.178,.051,.42,.016,glow,.41,k*-.32)
     if(theme===2)for(let i=0;i<4;i++)ball(k*.072,.24+i*.081,.181,.018,.018,.014,0xf0af65,.21)
     if(theme===5)for(let i=0;i<5;i++)box(k*(.1+i*.018),-.08+i*.043,.1,.093,.27,.016,bone,.06,k*.17)
   }
   box(0,.53,.169,.05,.09,.023,bone,.2)
 })
 const head=segment(torso,0,.861,.13,({put,ball,ring,box,wire})=>{
   ball(0,0,0,.171,.228,.134,bone,.41)
   ball(0,-.082,.112,.079,.131,.034,black)
   for(let j=-2;j<=2;j++)box(j*.024,-.038,.147,.016,.031+.021*Math.abs(j),.008,0xbfa886,.22)
   for(const k of [-1,1]){
     ball(k*.068,.057,.114,.055,.067,.025,black)
     ball(k*.068,.05,.139,.023,.024,.008,glow,1.4)
     wire([[k*.11,.18,0],[k*.178,.05,-.04],[k*.177,-.21,0],[k*.104,-.279,-.06]],.014,metal)
     if(theme===1)for(let i=-2;i<=2;i++)wire([[k*.12,.04,-.026],[k*.22,i*.051+.07,-.02],[k*.30,i*.095+.11,-.12]],.014,glow,.57)
     if(theme===4)wire([[k*.05,-.135,.13],[k*.121,-.256,.21],[k*.27,-.36,.066],[k*.21,-.195,-.128]],.028,metal)
     if(theme===5)for(let i=0;i<4;i++)box(k*(.139+i*.015),.156-i*.04,-.101-i*.02,.16,.261,.014,bone,.19,-k*(i*.24+.13))
   }
   if(theme===0){
     box(0,.172,.006,.40,.115,.242,0x4b3b2a)
     box(0,.177,.133,.335,.049,.018,glow,.88)
     for(let i=-3;i<=3;i++)box(i*.044,.177,.148,.008,.055,.008,black)
   }else if(theme===1)ring(0,.02,-.061,.249,.017,glow,.32)
   else if(theme===2){
     put(new T.CylinderGeometry(.174,.159,.12,20).translate(0,.197,0),metal)
     put(new T.CylinderGeometry(.167,.166,.017,20).translate(0,.153,0),0xffbc54,.4)
     ball(0,.203,.169,.029,.038,.012,0xefc868,.32)
   }else if(theme===3){
     box(0,.053,.156,.362,.091,.046,metal)
     for(let i=-2;i<=2;i++)box(i*.067,.053,.183,.058,.063,.023,glow,.98)
   }else if(theme===4){
     ring(0,.047,.109,.174,.022,metal)
     ring(0,-.123,.147,.055,.016,metal)
     for(let i=-2;i<=2;i++)box(0,-.123+i*.016,.161,.085,.007,.016,0xb2af9e,.31)
   }
 })
 const limbs=[]
 for(const k of [-1,1]){
   const thigh=segment(body,.102*k,1.12,0,({ball,wire})=>{
     wire([[0,.036,0],[.047*k,-.20,-.04],[.022*k,-.56,0]],.059,robe)
     wire([[0,0,.06],[.011*k,-.21,.04],[.042*k,-.54,.013]],.019,metal)
     ball(.02*k,-.56,0,.065,.066,.064,metal)
   })
   const shin=segment(thigh,.02*k,-.56,0,({wire,ball})=>{
     wire([[0,.02,0],[k*.042,-.27,-.092],[k*.02,-.51,-.012]],.046,black)
     wire([[0,0,0],[k*.065,-.27,-.044],[k*.02,-.49,-.01]],.011,bone,.10)
     ball(k*.02,-.513,.055,.066,.046,.139,black)
   })
   const arm=segment(torso,k*.255,.59,0,({wire,ball})=>{
     ball(0,0,0,.078,.082,.09,metal)
     wire([[0,0,0],[k*.053,-.21,.012],[k*.088,-.55,-.041]],.047,black)
     wire([[0,0,.06],[k*.083,-.23,.049],[k*.092,-.523,-.036]],.017,metal)
   })
   const fore=segment(arm,k*.088,-.55,-.041,({wire,ball})=>{
     wire([[0,.04,0],[k*.044,-.248,0],[k*.022,-.523,.068]],.041,robe)
     wire([[0,0,0],[k*-.031,-.23,-.031],[k*.02,-.477,.079]],.012,metal)
     ball(k*.02,-.543,.063,.062,.082,.043,metal)
     for(let i=-2;i<=2;i++){
       const b=.02*k+i*.019,y=-.784+.022*Math.abs(i)
       wire([[b,-.55,.08],[b+i*.019,-.649,.132],[b+i*.026,y,.128],[b+i*.018,y-.021,.162]],.011,bone,.15)
     }
   })
   limbs.push({k,thigh,shin,arm,fore})
 }
 function animate(t,phase,speed,look,hunt){
   const step=Math.min(1,speed/3.6),sway=Math.sin(phase),lift=Math.abs(sway)*step
   const breath=.019*Math.sin(t*3.6)
   torso.position.y=1.139-.067*lift+breath-.035*step
   torso.rotation.set(.09+.14*step,.126*step*sway,.066*step*sway+breath)
   head.rotation.set(-.16-.08*step+breath,look-.143*step*sway+.062*Math.sin(2.2*t),
     .18*Math.sin(t*1.6)-.17+.065*Math.sin(t*14)*(hunt?1:.14))
   for(const {k,thigh,shin,arm,fore} of limbs){
     const swing=sway*k*step,flex=Math.max(0,Math.cos(phase)*k)*step
     thigh.position.y=torso.position.y-.015-breath
     thigh.rotation.x=-.081-.506*swing-.154*flex
     shin.rotation.x=.166+.52*flex
     arm.rotation.x=.45*swing+.054*Math.sin(t*2+k)-(hunt?.65:0)
     arm.rotation.z=k*(hunt?.12:.02)
     fore.rotation.x=-.21+.1*Math.cos(phase)*k*step-(hunt?.28:0)
   }
 }
 return {body,animate}
}
