import * as T from './lib/three.js?v=2'
import {coloredMesh} from './architecture.js'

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
