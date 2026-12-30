// Wall-side sets. Local +Z faces the room, +Y is up.
// The builder receives geometry, paint and the fraction of self-lighting.
import * as T from './lib/three.js?v=4'

const tar=0x171717,iron=0x44453f,nickel=0xbfc6c6,white=0xf5efdf,red=0xba3524,
 rust=0x803821,blue=0x18768d,brass=0xdca950,wood=0x552f21,cream=0xe9d5a0,
 yellow=0xffbf23,lamp=0xffe89f,lime=0x87ffbd,both=[-1,1]
const vec=p=>new T.Vector3(...p)
function tools(put){
  const box=(x,y,z,w,h,d,c,l=0,r=0)=>put(new T.BoxGeometry(w,h,d).rotateZ(r).translate(x,y,z),c,l)
  const line=(a,b,r,c,n=9,l=0)=>{
    const v=vec(b).sub(vec(a)), g=new T.CylinderGeometry(r,r,v.length(),n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
    put(g.translate(...a.map((q,i)=>(q+b[i])/2)),c,l)
  }
  const rod=(x,y,z,h,r,c,n,l)=>line([x,y-h/2,z],[x,y+h/2,z],r,c,n,l)
  const disc=(x,y,z,r,d,c,n=12,l)=>line([x,y,z-d/2],[x,y,z+d/2],r,c,n,l)
  const ring=(x,y,z,r,t,c,n=18)=>put(new T.TorusGeometry(r,t,6,n).translate(x,y,z),c)
  const bend=(points,r,c,n=14)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),n,r,7),c)
  function digits(str,x,y,z,size,color,lit=.0){
    for(let i=0;i<str.length;i++){
      const a=x+(i-(str.length-1)/2)*size*.72
      ;[[0,.5],[.25,.25],[.25,-.25],[0,-.5],[-.25,-.25],[-.25,.25],[0,0]].forEach(([u,v],k)=>{
        if([63,6,91,79,102,109,125,7,127,111][str[i]]>>k&1)
          box(a+u*size,y+v*size,z,(u?.085:.46)*size,(u?.46:.085)*size,.007,color,lit)
      })
    }
  }
  return {box,line,rod,disc,ring,bend,digits}
}
// A separate footprint for each vignette. The first piece in every set doubles
// as a freestanding row unit. Dimensions in metres, including clearances.
export const inventory={
  6:['Data-entry cubicle','Copier and paper supply','Breakroom water station','Pigeonholes'],
  7:['Mahogany credenza','Partners desk','Wing chair and floor lamp','Grandfather clock'],
  8:['Transit bench','Ticket barriers','Underground line map','Fare machine'],
  9:['Front-load washers','Laundry carts','Detergent dispenser','Folding table'],
  10:['Propagation bench','Tiered ferns','Irrigation barrel','Trellised creeper'],
  11:['Palletized cold storage','Empty pallets','Evaporator fans','Cold room door'],
  12:['Patient monitor trolley','Wheeled stretcher','Oxygen station','Privacy screen'],
  13:['Folding seats','Popcorn machine','Projection equipment','Velvet-rope queue'],
  14:['Stocked grocery gondola','Checkout','Produce table','Bottle chiller'],
  15:['Sealed niches','Recumbent sarcophagus','Votive stand','Pointed iron gate']
}
const walnut=0x763822, oxblood=0x812431, maroon=0x52192a, linen=0xddd5bf,
 grey=0x898e87, teal=0x36686c, card=0xbc9463, pine=0xb17d47, gold=0xf9ce78,
 leaf=0x508447, chalk=0xc8beaa, slaty=0x68655d, dark=0x282928

export function interior(theme,type,put) {
 const {box,line,rod,disc,ring,bend,digits}=tools(put)
 const label=(x,y,z,w,h,c,l=0,r=0)=>put(new T.PlaneGeometry(w,h).rotateZ(r).translate(x,y,z),c,l)
 const ball=(x,y,z,w,h,d,c,l=0)=>put(new T.SphereGeometry(.5,8,5).scale(w,h,d).translate(x,y,z),c,l)
 const slope=(x,y,z,w,h,d,c,r)=>put(new T.BoxGeometry(w,h,d).rotateX(r).translate(x,y,z),c)
 // Front upholstered panel with clipped, rounded corners.
 function pad(x,y,z,w,h,d,c,r=0){
   const points=[]
   for(const [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
     const q=Math.min(.063,w*.2,h*.25)
     for(const [u,v] of [[0,1],[.707,.707],[1,0]]){
       const [m,n]=a*b>0?[v,u]:[u,v]
       points.push([a*(w/2-q+q*m),b*(h/2-q+q*n)])
     }
   }
   const p=[]
   for(let i=0;i<points.length;i++){
     const a=points[i],b=points[(i+1)%points.length],t=d/2
     p.push(0,0,t,...a,t,...b,t,0,0,-t,...b,-t,...a,-t,...a,-t,...b,-t,...b,t,...a,-t,...b,t,...a,t)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.computeVertexNormals()
   put(g.rotateX(r).translate(x,y,z),c)
 }
 function table(w,h,c,support){
   box(0,h-.038,-.109,w,.076,.695,c)
   for(const i of both)for(const z of [-.387,.166])box(i*(w/2-.09),(h-.076)/2,z,.075,h-.076,.075,support)
   box(0,h-.127,-.12,w-.17,.102,.56,support)
 }
 function caster(x,z){
   disc(x,.066,z,.065,.042,tar,9);disc(x,.066,z,.032,.05,nickel,7)
   box(x,.122,z,.031,.083,.025,grey)
 }
 function fileRow(x,y,z,n){
   for(let i=0;i<n;i++){
     const a=x+i*.081,h=.313+.017*(i%3)
     box(a,y+h/2,z,.079,h,.239,[maroon,teal,grey,iron,oxblood][i%5])
     label(a,y+.205,z+.121,.055,.121,white)
     for(let j=0;j<3;j++)label(a,y+.22+j*.013,z+.122,.042,.005,iron)
     disc(a,y+.057,z+.12,.014,.004,tar,6)
   }
 }
 function files(x,y,z,n){
   for(let j=0;j<n;j++){
     const a=x+.015*Math.sin(j*11)
     box(a,y+.017+j*.034,z,.311,.032,.229,j%2?white:cream)
     box(a,y+.032+j*.034,z,.316,.006,.233,[card,teal,wood][j%3])
   }
 }
 function clock(x,y,z,r){
   disc(x,y,z,r,.065,brass,24)
   disc(x,y,z+.033,r*.87,.018,linen,24)
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     label(x+.7*r*Math.sin(a),y+.7*r*Math.cos(a),z+.044,.011,r*.15,tar,0,-a)
   }
   for(const [a,l] of [[.44,.44],[-2.18,.66]])box(x-l*r*Math.sin(a)/2,y+l*r*Math.cos(a)/2,z+.051,.012,l*r,.014,tar,0,a)
 }
 function lampShade(x,y,z,size){
   put(new T.CylinderGeometry(.118,.21,.284,12).scale(size,size,size).translate(x,y,z),lamp,.51)
   for(const d of both)rod(x,y+d*.139*size,z,.015,(d>0?.12:.212)*size,brass,12)
 }
 function pedestal(x,h,z,w,d,c,accent,n=3,base=0){
   box(x,base+h/2,z,w,h,d,c)
   for(let j=0;j<n;j++){
     const y=base+(j+.5)*(h-.048)/n+.039
     box(x,y,z+d/2,w-.026,(h-.048)/n-.014,.04,accent)
     box(x,y+.04,z+d/2+.044,.135,.018,.055,brass)
   }
 }
 if(theme===6){
   if(!type){
     // Free-standing shared partitions, corkboard notes, CRT and swivel stool.
     box(0,.688,-.455,2.18,1.376,.068,grey)
     box(0,1.38,-.455,2.2,.037,.082,iron)
     for(const d of both){
       box(d*1.062,.69,-.094,.066,1.378,.752,0x777971)
       box(d*1.062,1.386,-.094,.067,.027,.755,iron)
       box(d*1.062,.69,.284,.067,1.38,.029,iron)
     }
     for(const [a,b,r] of [[.58,1.14,-.07],[.8,1.18,.02],[-.37,1,.09]]){
       box(a,b,-.416,.189,.244,.005,linen,0,r)
       disc(a,b+.102,-.406,.011,.018,red,6)
       for(let j=0;j<5;j++)label(a,b+.05-j*.021,-.411,.152-.009*j,.005,grey)
     }
     box(0,.742,-.148,2.06,.046,.602,0xb39b7d)
     pedestal(.742,.722,-.163,.461,.537,iron,grey)
     box(-.907,.359,-.137,.066,.718,.568,grey)
     box(-.61,.381,-.134,.229,.657,.495,linen)
     for(let i=0;i<7;i++)box(-.61,.547-i*.059,.119,.188,.021,.013,i===0?tar:grey)
     box(-.61,.168,.121,.032,.008,.008,lime,.82)
     box(0,.809,-.234,.335,.089,.322,grey)
     box(0,1.045,-.24,.542,.413,.347,linen)
     pad(0,1.067,-.064,.473,.322,.031,dark)
     pad(0,1.067,-.043,.441,.284,.017,0x213536,.19)
     for(let i=0;i<7;i++){
       const w=.059+.049*(i%4)
       label(-.201+w/2,1.168-.024*i,-.032,w,.006,lime,.88)
     }
     box(0,.778,.069,.53,.026,.154,grey)
     for(let i=0;i<11;i++)for(let j=0;j<4;j++)box(-.228+i*.045,.797,.019+j*.033,.041,.017,.028,i<9?linen:iron)
     ball(.385,.784,.051,.071,.056,.103,cream)
     bend([[.385,.785,.022],[.428,.78,-.121],[.356,.787,-.278],[.227,.791,-.22]],.004,dark,8)
     files(-.71,.766,-.125,4)
     fileRow(.643,.766,-.202,4)
     rod(0,.247,.192,.391,.038,iron)
     for(let i=0;i<5;i++){
       const a=1.257*i+.63,u=.224*Math.sin(a),v=.182+.224*Math.cos(a)
       line([0,.153,.192],[u,.099,v],.022,iron,6)
       disc(u,.046,v,.045,.032,tar,7)
     }
     pad(0,.454,.2,.492,.118,.38,teal)
     box(0,.646,.397,.061,.371,.03,iron)
     pad(0,.8,.38,.478,.318,.083,teal)
   }else if(type===1){
     pedestal(-.32,.919,-.06,.904,.711,grey,linen)
     box(-.32,.998,-.072,1.05,.162,.78,linen)
     box(-.32,1.092,-.072,.948,.041,.653,tar)
     slope(-.32,1.325,-.209,.918,.068,.629,white,.769)
     box(-.519,1.025,.327,.312,.084,.023,0x5ea4a3,.44)
     for(let i=0;i<7;i++)box(-.237+i*.061,1.014,.332,.046,.034,.029,i===6?red:grey)
     slope(-.959,.949,.021,.344,.033,.315,iron,.12)
     for(let j=0;j<2;j++){
       box(.68,.235+j*.47,0,.634,.464,.569,card)
       label(.68,.26+j*.47,.288,.491,.195,blue)
       label(.68,.28+j*.47,.29,.35,.03,white)
     }
     files(.665,.936,0,5)
   }else if(type===2){
     box(-.516,.523,-.162,.426,1.046,.465,white)
     box(-.516,.772,.08,.357,.299,.038,grey)
     for(const s of both){
       disc(-.516+.095*s,.811,.131,.035,.096,s<0?blue:red)
       rod(-.516+.095*s,.761,.164,.06,.015,tar)
     }
     box(-.516,.599,.138,.378,.043,.196,linen)
     rod(-.516,1.084,-.173,.117,.072,teal)
     rod(-.516,1.35,-.173,.425,.171,blue,14)
     for(const y of [1.164,1.244,1.455,1.54])rod(-.516,y,-.173,.024,.178,teal,14)
     for(const x of [.027,.469,.882]){
       rod(x,.264,.019,.484,.179,blue,14);rod(x,.544,.019,.084,.064,teal)
       for(const y of [.079,.418])rod(x,y,.019,.035,.186,teal,14)
     }
   }else{
     box(0,.99,-.369,2.083,1.98,.177,wood)
     for(let i=0;i<6;i++)box((i-2.5)*.403,1,-.02,.036,2,.596,card)
     for(let j=0;j<=7;j++){
       const y=.216+j*.247
       box(0,y,-.019,2.081,.038,.63,pine)
       for(let i=0;i<5;i++){
         const x=(i-2)*.403
         label(x,y,.3,.116,.026,linen)
         if(j<7&&(i+j*3)%4)files(x,y+.021,.071,1+(j+i)%3)
       }
     }
   }
 }
 if(theme===7){
   if(type===0){
     box(0,.079,-.087,2.109,.158,.576,wood)
     box(0,.473,-.089,2.232,.711,.674,0x44261d)
     for(let i=-2;i<=2;i++){
       const a=i*.438
       for(const [w,h,z,c] of [[.422,.664,.256,walnut],[.36,.578,.266,wood],[.338,.545,.277,0x884225]])box(a,.473,z,w,h,.018,c)
       disc(a+.142,.486,.31,.025,.058,brass)
     }
     box(0,.855,-.069,2.31,.076,.744,walnut)
     box(0,.836,.309,2.29,.012,.018,gold)
     fileRow(-.96,.896,-.184,8);files(.142,.896,.012,5)
     box(.793,.906,-.037,.284,.032,.257,wood)
     rod(.793,1.169,-.037,.512,.021,brass);lampShade(.793,1.436,-.037,.95)
     for(let i=0;i<2;i++){
       const a=-.254+i*.154
       box(a,1.01,-.182,.139,.218,.059,brass)
       label(a,1.01,-.151,.113,.192,tar);label(a,1.036,-.15,.084,.115,linen)
     }
   }else if(type===1){
     for(const s of both)pedestal(s*.842,.718,-.092,.516,.722,wood,walnut)
     box(0,.746,-.065,2.249,.08,.815,walnut)
     box(0,.796,-.061,1.11,.017,.605,0x173a30)
     files(-.771,.789,-.021,3)
     rod(.848,.813,0,.051,.113,brass)
     rod(.848,.999,0,.38,.019,brass)
     line([.617,1.203,0],[1.073,1.203,0],.093,0x297349,12)
     box(.848,1.118,0,.376,.034,.101,lamp,.4)
     for(let i=0;i<6;i++)box(-.357+i*.024,.817,.105,.014,.019,.168,i%2?brass:tar)
   }else if(type===2){
     for(const d of both)for(const z of [-.27,.283])box(-.34+d*.384,.112,z,.064,.224,.069,wood)
     pad(-.34,.358,0,.941,.333,.75,wood)
     pad(-.34,.974,-.29,.91,1.02,.202,maroon,-.103)
     pad(-.34,.519,.068,.779,.151,.608,oxblood)
     for(const d of both){
       pad(-.34+d*.439,.596,.045,.154,.433,.668,maroon)
       line([-.34+d*.439,.787,-.229],[-.34+d*.439,.787,.334],.087,oxblood,12)
     }
     for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)disc(-.34+i*.204,1.069+j*.159,-.19,.019,.1,brass,7)
     rod(.731,.039,0,.078,.274,wood);rod(.731,.88,0,1.693,.029,brass)
     lampShade(.731,1.774,0,1.56)
   }else{
     for(const [y,w,h,c] of [[.144,.771,.287,walnut],[1.121,.628,1.772,wood],[1.806,.758,.735,walnut],[2.201,.813,.109,wood],[2.27,.693,.064,brass]])box(0,y,-.082,w,h,.468,c)
     box(0,.882,.161,.478,1.059,.029,dark)
     for(const d of both)rod(d*.171,.899,.187,1.004,.016,brass)
     rod(0,.957,.194,.885,.016,brass);disc(0,.597,.191,.173,.048,brass)
     clock(0,1.806,.19,.335)
   }
 }
 if(theme===8){
   if(!type){
     for(const x of [-.79,.79]){
       pad(x,.063,0,.209,.111,.624,iron)
       box(x,.243,0,.154,.348,.137,grey)
     }
     box(0,.383,0,2.13,.11,.109,iron)
     for(let j=0;j<8;j++){
       box(0,.454,-.199+.072*j,2.19,.037,.062,j%3?nickel:grey)
       slope(0,.535+j*.073,-.193-j*.018,2.19,.064,.035,j%3?nickel:grey,-.25)
     }
     for(let i=0;i<4;i++){
       const a=-1.078+.719*i
       line([a,.382,.314],[a,.382,-.208],.031,iron,6)
       line([a,.382,-.208],[a,1.084,-.351],.037,iron,6)
       bend([[a,.413,.247],[a,.652,.212],[a,.682,.158],[a,.677,-.268]],.028,grey,8)
     }
   }else if(type===1){
     for(const a of [-.896,0,.896]){
       box(a,.488,0,.26,.976,.699,grey)
       pad(a,.937,.011,.309,.161,.838,nickel)
       box(a,.559,.36,.203,.468,.03,iron)
       disc(a,.844,.372,.065,.025,tar,9)
       disc(a,.844,.394,.043,.023,a===0?red:lime,9,.86)
       slope(a,1.021,.253,.146,.04,.164,tar,.04)
       slope(a,1.045,.253,.109,.008,.106,blue,.04)
       if(a<=0){
         line([a,.747,0],[a+.211,.747,0],.108,iron)
         for(let j=0;j<3;j++)line([a+.211,.747,0],[a+.655,.395+.351*Math.cos(j*2.094),.352*Math.sin(j*2.094)],.027,nickel)
       }
     }
   }else if(type===2){
     box(0,1.354,-.433,2.276,1.443,.093,iron)
     label(0,1.354,-.384,2.19,1.357,linen,.21)
     label(0,1.879,-.376,2.19,.238,tar)
     for(let i=0;i<5;i++){
       const x=-.947+.216*i
       disc(x,1.879,-.366,.086,.025,[red,blue,brass,teal,oxblood][i],12,.34)
       digits(String(i+1),x,1.879,-.344,.105,white,.78)
     }
     for(let j=0;j<3;j++){
       const h=.938+j*.248,z=-.354+j*.009,c=[blue,red,teal][j],r=j===1?-.32:.11
       label(0,h,z,1.897,.039,c,.18,r)
       for(let i=-4;i<=4;i++){
         const x=i*.201,y=h+x*Math.tan(r)
         disc(x,y,z+.018,.032,.014,tar,8)
         disc(x,y,z+.028,.022,.01,white,8)
         label(x,y+.066,z+.038,.087+.045*Math.sin(i*2),.014,iron)
       }
     }
   }else{
     box(0,.861,-.154,.986,1.722,.593,blue)
     box(0,.943,.153,.897,1.393,.053,grey)
     pad(-.123,1.301,.193,.559,.452,.04,dark)
     label(-.123,1.3,.216,.504,.401,0x93cad4,.69)
     for(let j=0;j<4;j++)for(const d of both)label(-.123+.114*d,1.401-j*.071,.22,.211,.058,j===2?red:teal,.36)
     box(.288,1.37,.209,.184,.039,.071,tar)
     for(let i=0;i<12;i++)box(.224+(i%3)*.058,1.256-.052*Math.floor(i/3),.199,.047,.045,.043,linen)
     box(0,.878,.217,.571,.133,.096,iron)
     box(0,.877,.269,.471,.032,.016,tar)
     slope(.089,.841,.324,.182,.005,.121,white,.261)
     box(0,1.785,-.096,1.081,.216,.734,tar)
     label(0,1.786,.274,.846,.088,lamp,.96)
   }
 }
 if(theme===9){
   if(!type){
     for(const d of both){
       const x=d*.512
       box(x,.066,-.058,.927,.131,.738,iron)
       pad(x,.756,-.057,1.008,1.344,.826,linen)
       pad(x,1.275,.361,.974,.252,.03,grey)
       disc(x-.308,1.275,.39,.081,.043,iron)
       disc(x-.308,1.275,.414,.061,.031,nickel)
       label(x+.021,1.274,.382,.314,.164,tar)
       digits(d===1?'03':'28',x+.021,1.274,.392,.098,lime,.98)
       for(const e of both)disc(x+.327+e*.062,1.274,.383,.043,.024,e===1?red:teal,10)
       disc(x,.713,.367,.393,.055,iron,28)
       disc(x,.713,.397,.361,.033,grey,24)
       disc(x,.713,.415,.318,.017,0x142025,24)
       disc(x,.726,.425,.266,.011,0x293d44,22)
       put(new T.TorusGeometry(.247,.014,4,12,1.4).rotateZ(.316).translate(x,.731,.429),0x779196,.19)
       box(x+.342,.713,.407,.067,.221,.066,linen)
       for(let i=0;i<3;i++)label(x,.163+i*.031,.362,.698,.013,iron)
     }
   }else if(type===1){
     for(const d of both){
       const x=d*.551
       for(const e of both)for(const z of [-.24,.238])caster(x+.323*e,z)
       for(const y of [.194,.36,.842])if(y>.8){
         for(const s of both){
           box(x,y,.295*s,.912,.038,.052,teal)
           box(x+.43*s,y,0,.052,.038,.609,teal)
         }
       }else box(x,y,0,.912,.038,.651,nickel)
       for(const a of [-.42,.42])for(const z of [-.287,.287])rod(x+a,.524,z,.716,.016,iron,6)
       for(let j=0;j<11;j++)rod(x-.41+.082*j,.6,.304,.471,.009,nickel,5)
       for(let j=0;j<5;j++)box(x,.431+.078*j,.306,.908,.016,.024,nickel)
       for(let i=-1;i<=1;i++)ball(x+.226*i,.587+(d<0?.24:.095)+i*.066,.014,.39,.382,.517,[white,red,grey][i+1])
     }
   }else if(type===2){
     box(0,1.043,-.141,1.259,2.082,.635,red)
     box(0,1.669,.196,1.184,.642,.069,linen)
     for(let i=0;i<4;i++){
       const x=(i-1.5)*.285,c=[teal,brass,blue,red][i]
       box(x,1.671,.254,.229,.394,.097,c)
       label(x,1.664,.305,.186,.079,white,.18,.23)
       box(x,1.101,.227,.234,.294,.097,nickel)
       box(x,1.17,.285,.118,.026,.023,dark)
       disc(x,1.056,.319,.057,.114,tar,12)
     }
     pad(0,.67,.205,1.1,.259,.093,iron)
     label(0,.671,.254,.961,.149,tar)
     box(0,.546,.297,1.095,.029,.175,nickel)
     box(0,2.114,-.13,1.278,.071,.699,lamp,.5)
   }else{
     table(2.189,.9,linen,grey)
     for(let i=-1;i<=1;i++)for(let j=0;j<4+i;j++){
       const x=i*.596+.019*Math.cos(j),y=.95+j*.09
       pad(x,y,-.104,.509,.1,.487,[white,blue,cream,teal,linen][j])
       label(x+.167,y,.142,.039,.079,j%2?linen:blue)
     }
     box(0,1.763,-.422,1.876,.553,.107,teal)
     for(let j=-2;j<3;j++)for(let i=0;i<5;i++)label(.357*j,1.915-.066*i,-.361,.18+.06*Math.sin(i*4+j),.017,white)
   }
 }
 if(theme===10){
   // Folded diamond leaves with a darker midrib and individually bowed tips.
   function pot(x,y,z,s,count=11){
     const h=.247*s,u=y+h
     put(new T.CylinderGeometry(.154*s,.105*s,h,10).translate(x,y+h/2,z),0xb35935)
     rod(x,u-.022*s,z,.054*s,.168*s,0xe49160,10)
     rod(x,u+.004*s,z,.009*s,.139*s,0x312214,10)
     const p=[],q=[]
     for(let i=0;i<count;i++){
       const a=i*2.4+x*8+y,v=.32+.655*Math.sin(i*19.7+x*11)**2
       const r=s*(.39-.245*v),t=s*v*.575
       const pt=(k,f,m)=>[x+r*k*Math.cos(a)-m*s*Math.sin(a),u+t*f,z+r*k*Math.sin(a)+m*s*Math.cos(a)]
       const A=pt(.03,0,0),B=pt(.21,.52,0),C=pt(.6,.968,.071),D=pt(.6,.968,-.071),E=pt(1,.25+.86*v,0),F=pt(.59,1,0)
       ;(i%2===0?p:q).push(...A,...C,...B,...A,...B,...D,...B,...C,...F,...F,...C,...E,...F,...E,...D,...F,...D,...B)
     }
     for(const [pos,c] of [[p,leaf],[q,0x829e43]]){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.computeVertexNormals();put(g,c)
     }
   }
   if(!type){
     table(2.219,.802,pine,0x416c56)
     for(let i=-2;i<=2;i++)pot(i*.423,.803,-.179,.83+.21*Math.sin(7*i+2.4))
     for(let i=-2;i<2;i++)pot((i+.5)*.422,.803,.117,.539,9)
     box(0,.238,-.101,2.092,.04,.643,pine)
     for(let j=-1;j<=1;j++){
       box(j*.642,.409,-.101,.564,.297,.539,0x41584a)
       label(j*.642,.443,.171,.375,.104,linen)
     }
   }else if(type===1){
     for(const x of [-1.056,1.056])for(const z of [-.34,.217])box(x,.998,z,.069,1.99,.046,teal)
     for(let j=0;j<3;j++){
       const y=.306+j*.712
       box(0,y,-.064,2.252,.055,.644,0x715137)
       for(let i=-1;i<=1;i++)pot(i*.663,y+.029,-.074,.831,10)
     }
   }else if(type===2){
     rod(-.43,.684,-.046,1.36,.391,teal,18)
     for(const y of [.1,.335,1.08,1.293])rod(-.43,y,-.046,.081,.419,0x30534f,18)
     line([-.44,1.28,-.03],[-.44,2.347,-.162],.065,iron)
     bend([[-.131,.361,-.014],[.27,.301,-.013],[.349,.906,.139],[.757,.962,.114],[.874,.252,.132],[.355,.071,.15]],.035,0x477e49,25)
     for(let k=0;k<3;k++)ring(.521,1.03+k*.052,.032*k,.409,.031,leaf)
     box(.521,1.422,-.141,.119,.18,.513,grey)
     box(.521,1.416,-.42,.26,.231,.086,iron)
   }else{
     box(0,.232,0,2.281,.464,.621,wood)
     for(const y of [.084,.221,.357])box(0,y,.325,2.273,.117,.047,pine)
     for(let i=-4;i<=4;i++)rod(i*.236,1.399,-.221,1.908,.018,card,6)
     for(let j=0;j<7;j++)box(0,.631+.273*j,-.224,2.184,.031,.049,pine)
     for(let i=-2;i<=2;i++){
       const x=i*.418
       line([x,.36,0],[x+.1,2.207,-.152],.016,leaf,6)
       for(let j=0;j<9;j++){
         const y=.52+j*.188,d=j%2?1:-1
         const g=new T.BufferGeometry()
         // A lanceolate leaf folded around the growing stem.
         g.setAttribute('position',new T.BufferAttribute(new Float32Array([
           0,0,0, .12,.032,.047, .053,.123,.006,
           0,0,0, .146,-.052,.005, .12,.032,.047,
           .053,.123,.006, .12,.032,.047, .248,.086,-.025,
           .12,.032,.047, .146,-.052,.005, .248,.086,-.025
         ]),3))
         g.scale(d,1,1).rotateZ(d*.33*Math.sin(j*2+x)).translate(x+.01+j*.01,y,-.014-.0152*j)
         g.computeVertexNormals();put(g,j%3?leaf:0x789643)
       }
       for(let j=0;j<2;j++)ball(x+.082*j,1.356+.107*j,.054,.124,.134,.121,j?0x945635:0xd54622)
     }
   }
 }
 if(theme===11){
   function pallet(x,y){
     for(let i=-1;i<=1;i++){
       const z=.309*i
       box(x,y+.014,z,1.065,.028,.134,pine)
       for(let j=-1;j<=1;j++)box(x+.449*j,y+.069,z,.127,.082,.126,0x855636)
       box(x,y+.124,z,1.07,.028,.136,pine)
     }
     for(let i=-3;i<=3;i++)box(x+.157*i,y+.151,0,.133,.026,.81,card)
   }
   if(type===0){
     for(const d of both){
       const x=d*.552
       pallet(x,0)
       for(let k=0;k<(d>0?4:5);k++)for(let j=0;j<2;j++){
         const a=x+(j-.5)*.514,y=.365+.403*k
         box(a,y,0,.507,.394,.748,[0xc89a6b,0xb47d4a,0x967047][(k+j)%3])
         box(a,y,.001,.071,.398,.754,0xe2c289)
         label(a+.129,y+.033,.38,.174,.122,linen)
         for(let i=0;i<7;i++)label(a+.07+.019*i,y+.025,.383,i%2?.007:.012,.049,tar)
         label(a+.116,y+.073,.384,.119,.008,grey)
         label(a-.132,y+.057,.38,.144,.089,teal)
         for(let i=0;i<3;i++)label(a-.132,y+.057,.385+.0005*i,.067,.009,white,0,Math.PI*i/3)
       }
       for(const a of [-.214,.214]){
         const h=d>0?1.78:2.18
         box(x+a,h/2,0,.021,h,.768,iron)
       }
     }
   }else if(type===1){
     for(const d of both)for(let j=0;j<(d>0?6:3);j++)pallet(.561*d+.01*Math.cos(j*6.3),.164*j)
   }else if(type===2){
     box(0,1.724,-.061,2.272,1.023,.812,grey)
     box(0,1.219,-.023,2.321,.084,.849,nickel)
     for(const d of both){
       const x=d*.557
       disc(x,1.732,.351,.452,.024,tar,28)
       for(let j=0;j<4;j++){
         const a=j*Math.PI/2
         put(new T.SphereGeometry(.5,8,5).scale(.239,.501,.057).rotateZ(.337+a).translate(x-.185*Math.sin(a),1.732+.185*Math.cos(a),.357),0x526163)
       }
       disc(x,1.732,.389,.092,.079,grey)
       for(let j=-3;j<=3;j++){
         const w=2*Math.sqrt(.441**2-(.113*j)**2)
         box(x,1.732+.113*j,.407,w,.016,.014,grey)
         box(x+.113*j,1.732,.41,.018,w,.014,grey)
       }
       rod(x,2.345,-.184,.289,.063,iron)
       for(let j=0;j<11;j++){
         const h=.091+Math.sin(x+24*j)**2*.274
         put(new T.CylinderGeometry(.036,.001,h,5).translate(x+.086*(j-5),1.198-h/2,.344),0xa2cbd4,.16)
       }
     }
   }else{
     box(0,1.203,-.392,2.161,2.406,.201,0x596868)
     box(0,1.182,-.232,1.887,2.358,.149,tar)
     box(0,1.166,-.119,1.786,2.309,.224,nickel)
     for(let i=0;i<6;i++)label(0,.182+i*.383,-.005,1.78,.013,grey)
     for(let j=0;j<3;j++){
       box(.931,.332+j*.82,.037,.286,.114,.112,grey)
       rod(.947,.332+j*.82,.093,.17,.031,iron)
     }
     pad(-.656,1.142,.044,.143,.283,.123,iron)
     rod(-.649,1.014,.142,.375,.028,red)
     box(.05,1.717,.011,.663,.31,.045,teal)
     digits('18',.107,1.714,.045,.214,white)
     label(-.102,1.721,.048,.092,.034,white)
     box(0,.029,-.033,2.31,.054,.879,grey)
   }
 }
 if(theme===12){
   const cross=(x,y,z,r,c)=>{label(x,y,z,r,.316*r,c);label(x,y,z+.001,.316*r,r,c)}
   function drip(x,y,z){
     box(x,y,z,.065,.06,.057,teal)
     box(x,y-.03,z+.087,.02,.031,.22,grey)
     pad(x,y-.19,z+.17,.16,.269,.076,0xc2e6dd)
     label(x,y-.19,z+.215,.102,.075,white)
     cross(x,y-.182,z+.218,.04,teal)
     rod(x,y-.343,z+.17,.077,.018,blue)
     bend([[x,y-.383,z+.17],[x+.031,y-.717,z+.105],[x-.157,y-1.32,z+.111],[x-.268,y-1.031,z+.221]],.007,nickel,12)
   }
   if(type===0){
     // Ward monitor with an ECG trace, defibrillator shelf and saline bag.
     for(const x of [-.626,.168])for(const z of [-.312,.253]){
       caster(x,z);rod(x,.579,z,.879,.023,nickel,6)
     }
     for(let j=0;j<3;j++)box(-.229,.199+j*.403,-.02,.887,.062,.671,teal)
     pedestal(-.229,.329,-.02,.772,.459,iron,linen,2,.235)
     box(-.229,.461,.164,.555,.013,.094,teal)
     for(let i=0;i<3;i++){
       box(-.234,.665+.121*i,-.044,.719,.105,.544,linen)
       box(-.234,.67+.121*i,.234,.184,.029,.037,teal)
     }
     pad(-.241,1.277,-.051,.629,.501,.388,linen)
     pad(-.28,1.302,.152,.467,.35,.042,0x102520,.25)
     for(const [k,c] of [[0,lime],[1,0x7eceff]]){
       const y=1.377-k*.119
       const trace=[0,0,.012,-.019,.073,-.026,.003,.009,0,0,.012,-.018,.068,-.019,0,.012,0,0]
       for(let j=0;j<trace.length-1;j++){
         const dy=trace[j+1]-trace[j]
         label(-.484+j*.021,y+trace[j]+dy/2,.176,Math.hypot(.021,dy)+.004,.006,c,.98,Math.atan2(dy,.021))
       }
     }
     for(let i=0;i<4;i++)disc(.012,1.398-i*.076,.162,.024,.032,i?iron:red,7)
     rod(.593,1.065,-.157,2.122,.018,nickel)
     for(let j=-1;j<=1;j++)line([.593,.11,-.157],[.593+.269*j,.025,j===0?.123:-.245],.022,iron,6)
     drip(.593,2.074,-.157)
   }else if(type===1){
     for(const x of [-.817,.817])for(const z of [-.32,.32]){
       caster(x,z);box(x,.39,z,.062,.48,.068,grey)
     }
     for(const y of [.205,.623])box(0,y,0,2.091,.083,.791,teal)
     pad(0,.738,0,2.012,.179,.766,linen)
     for(const d of both){
       for(const x of [-1.01,1.01])rod(x,.787,d*.343,.633,.023,nickel)
       line([d*1.01,1.09,-.344],[d*1.01,1.09,.344],.032,nickel)
       box(d*1.01,.976,0,.039,.185,.643,white)
       bend([[-.651,.636,d*.39],[-.614,.966,d*.39],[-.479,1.013,d*.39],[.492,1.013,d*.39],[.654,.969,d*.39],[.657,.621,d*.39]],.018,nickel,14)
       for(let j=-2;j<=2;j++)rod(.233*j,.84,d*.391,.312,.013,grey,6)
     }
     ball(-.713,.857,0,.435,.198,.657,white)
     box(.338,.826,0,1.017,.051,.765,0x8bc3c2)
     box(.338,.765,.395,1.008,.161,.025,0x77b7b7)
   }else if(type===2){
     for(let j=-1;j<=1;j++){
       const x=.5*j
       rod(x,.765,-.131,1.517,.183,teal,14)
       ball(x,1.515,-.131,.359,.292,.359,white)
       rod(x,1.723,-.131,.166,.045,brass)
       rod(x,1.811,-.131,.049,.083,red)
       disc(x,1.694,.031,.08,.301,iron)
       disc(x,1.694,.184,.071,.013,white)
       label(x,1.714,.192,.013,.062,tar,0,.41)
       for(const y of [.113,1.312])rod(x,y,-.131,.072,.194,white,12)
       label(x,.886,.064,.191,.216,white)
       cross(x,.904,.067,.107,red)
     }
     box(0,.086,-.094,1.56,.171,.613,iron)
     bend([[.5,1.713,.047],[.807,1.666,.039],[.827,.392,.251],[.474,.152,.314],[.081,.639,.207],[0,1.711,.083]],.016,tar,21)
   }else{
     line([-1.1,2.187,-.082],[1.1,2.187,-.082],.026,nickel)
     for(const d of both){
       rod(d*1.06,1.167,-.082,2.078,.026,nickel)
       box(d*1.06,.172,0,.071,.052,.686,grey)
       for(const z of [-.329,.329])caster(d*1.06,z)
     }
     for(let j=0;j<28;j++){
       const x=(j-13.5)*.073
       put(new T.BoxGeometry(.104,1.799,.016).rotateY(j%2?.745:-.745).translate(x,1.159,-.084),j%2?0x78afa8:0x96bdb3)
       if(j%2===0)put(new T.TorusGeometry(.061,.007,4,8).rotateY(1.57).translate(x,2.112,-.09),nickel)
     }
   }
 }
 if(theme===13){
   if(type===0){
     box(0,.256,-.041,2.078,.139,.171,iron)
     for(let i=-1;i<=1;i++){
       const x=.697*i
       slope(x,.523,-.293,.463,.816,.102,tar,-.117)
       pad(x,.794,-.223,.629,.866,.182,maroon,-.111)
       pad(x,.824,-.146,.552,.748,.103,oxblood,-.111)
       pad(x,1.039,-.151,.448,.192,.122,0x99313a,-.111)
       for(const s of both)pad(x+.248*s,.817,-.125,.078,.564,.091,0x711828,-.112)
       pad(x,.439,.094,.607,.178,.573,oxblood)
       pad(x,.39,.091,.609,.104,.547,maroon)
       for(let j=-1;j<=1;j++)disc(x+.122*j,.852,-.079,.015,.031,maroon,6)
     }
     for(let i=0;i<4;i++){
       const x=(i-1.5)*.697
       box(x,.047,-.022,.188,.093,.459,iron)
       box(x,.338,-.049,.092,.608,.352,dark)
       pad(x,.665,.066,.096,.089,.552,wood)
       rod(x,.656,.265,.104,.078,tar,12)
       rod(x,.71,.265,.007,.061,iron,12)
       box(x,.483,.138,.066,.079,.028,brass)
       label(x,.484,.155,.026,.013,wood)
     }
   }else if(type===1){
     pedestal(0,.886,-.022,.965,.753,red,walnut,2)
     pad(0,1.336,-.344,.994,.981,.119,0x7c4521)
     for(const x of [-.469,.469])for(const z of [-.287,.328])rod(x,1.337,z,.951,.026,brass)
     box(0,1.913,0,1.077,.239,.778,red)
     for(let j=-5;j<=5;j++)disc(j*.088,1.923,.397,.028,.029,lamp,8,.96)
     rod(0,1.691,-.011,.268,.034,nickel)
     rod(0,1.496,-.011,.216,.237,grey,14)
     rod(0,1.598,-.011,.04,.267,nickel,14)
     for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++){
       const h=.13+.069*Math.cos(k+j)
       put(new T.SphereGeometry(.5,5,3).scale(.219,h+.12,.269).translate(j*.121,.903+h*.31,k*.194),j%2?cream:gold)
     }
   }else if(type===2){
     table(1.163,.91,iron,tar)
     box(0,1.309,0,.935,.769,.541,iron)
     for(const d of both){
       const x=d*.361
       disc(x,1.902,0,.339,.097,dark,20)
       disc(x,1.902,.062,.313,.035,grey,20)
       disc(x,1.902,.089,.067,.044,tar)
       for(let j=0;j<6;j++)disc(x+.191*Math.cos(j*1.047),1.902+.191*Math.sin(j*1.047),.086,.077,.017,dark,8)
       for(let j=0;j<5;j++)label(x*.89,1.242+.048*j,.273,.195,.018,tar)
     }
     disc(0,1.368,.341,.143,.176,tar,16)
     disc(0,1.368,.431,.112,.023,lamp,16,.94)
     bend([[-.443,1.309,.03],[-.625,.942,.072],[-.773,.158,.124],[-.866,.019,.191]],.018,tar,12)
   }else{
     for(const x of [-.913,0,.913]){
       rod(x,.041,0,.081,.183,brass,14)
       rod(x,.53,0,.978,.032,brass)
       ball(x,1.013,0,.159,.151,.159,gold)
       rod(x,.898,0,.056,.049,wood)
     }
     for(const x of [-.456,.456])bend([[x-.452,.892,0],[x-.193,.688,.019],[x,.641,.043],[x+.193,.688,.019],[x+.452,.892,0]],.039,oxblood)
     box(0,.012,0,2.19,.019,.802,maroon)
     for(const d of both)box(0,.026,d*.345,2.168,.016,.012,brass)
   }
 }
 if(theme===14){
   const tins=[0xba3422,0xd6902e,0x4d893e,0xb5a982,0x34829b,0x842945,0xfcce3a]
   function goods(x,y,z,c,h,w,round){
     if(round){
       rod(x,y+h/2,z,h,w*.5,c,7)
       label(x,y+h*.56,z+w*.51,w*.66,h*.34,white)
       label(x,y+h*.88,z+w*.51,w*.81,h*.064,nickel)
     }else{
       box(x,y+h/2,z,w,h,.312,c)
       label(x,y+h*.69,z+.158,w*.92,.057,white,0,.066)
       label(x,y+h*.38,z+.158,w*.53,h*.241,brass,0,-.367)
       label(x,y+.038,z+.16,w*.7,.01,cream)
     }
   }
   if(type===0){
     box(0,1.110,-.271,2.239,2.219,.099,grey)
     for(const x of [-1.101,1.101])box(x,1.113,0,.062,2.224,.691,nickel)
     box(0,.074,0,2.271,.147,.689,iron)
     for(let i=0;i<5;i++){
       const y=.153+i*.41
       box(0,y,0,2.213,.045,.669,linen)
       label(0,y,.336,2.108,.033,red)
       const rounded=i===1||i===3,n=rounded?12:9
       for(let j=0;j<n;j++){
         if((i*13+j*7)%21===0&&j>0)continue
         const x=(j-(n-1)/2)*2.076/n
         goods(x,y+.024,rounded?.215:.122,tins[(Math.floor(j/3)+i*2)%7],rounded?.266:.32+.019*Math.sin(i+j),2.031/n,rounded)
         if(j%2===0)label(x,y,.339,.113,.036,j%4?yellow:white)
       }
     }
   }else if(type===1){
     box(0,.437,-.024,2.189,.874,.74,teal)
     box(0,.897,-.024,2.241,.069,.786,nickel)
     box(-.409,.936,-.045,1.336,.012,.652,tar)
     for(let j=0;j<6;j++)box(-.996+.213*j,.944,-.045,.009,.008,.651,iron)
     pad(.679,1.003,-.044,.595,.143,.513,grey)
     box(.679,1.133,-.124,.561,.192,.343,linen)
     box(.679,1.246,-.185,.507,.085,.14,tar)
     digits('000',.681,1.248,-.106,.059,lime,.91)
     for(let i=0;i<7;i++)for(let j=0;j<4;j++)box(.513+i*.056,1.093-.013*j,.075+j*.04,.051,.032,.034,i===6?red:tar)
     rod(.958,1.659,-.322,1.466,.023,grey)
     pad(.958,2.216,-.313,.248,.363,.141,blue,.0)
     digits('6',.958,2.226,-.228,.238,white,.92)
     goods(-.262,.946,.069,blue,.312,.205,false)
     goods(-.539,.946,.101,brass,.247,.152,true)
   }else if(type===2){
     table(2.172,.686,wood,teal)
     slope(0,.84,-.032,2.118,.067,.846,card,.324)
     for(const x of [-1.074,-.358,.358,1.074])slope(x,.891,-.032,.037,.201,.850,pine,.324)
     box(0,.759,.389,2.178,.18,.041,pine)
     for(let j=-1;j<=1;j++){
       const x=j*.713
       for(let u=0;u<4;u++)for(let v=0;v<4;v++){
         const z=-.293+v*.171
         put(new T.SphereGeometry(.5,6,4).scale(.174,.168,.182).translate(x+(u-1.5)*.156,.971-z*.334+.009*Math.sin(u+v),z),[0x982516,0x80a442,0xe88215][j+1])
       }
       box(x,.779,.412,.236,.102,.016,tar)
       label(x,.771,.422,.101,.016,white)
     }
   }else{
     box(0,1.112,-.088,1.714,2.218,.71,iron)
     label(0,1.094,.271,1.647,1.931,0x0f2328)
     for(let j=0;j<4;j++){
       const y=.207+.46*j
       box(0,y,.141,1.654,.028,.396,linen)
       for(let i=0;i<8;i++){
         const x=(i-3.5)*.191, c=tins[(i+j)%7]
         if((j*11+i)%9===1)continue
         rod(x,y+.167,.259,.294,.075,c,6)
         rod(x,y+.342,.259,.09,.041,brass,6)
         label(x,y+.17,.34,.118,.086,white)
       }
     }
     for(const x of [-.804,0,.804])box(x,1.102,.357,.052,1.928,.089,nickel)
     box(.094,1.211,.391,.036,.493,.067,grey)
     box(0,2.117,.197,1.759,.211,.378,blue)
     label(0,2.119,.389,1.68,.099,lamp,.88)
   }
 }
 if(theme===15){
   const stone=0x867f72
   function candle(x,y,z,h){
     rod(x,y+h/2,z,h,.031,cream,7)
     rod(x,y+h+.003,z,.02,.004,tar,4)
     put(new T.CylinderGeometry(.001,.014,.047,6).translate(x,y+h+.032,z),gold,.85)
   }
   if(type===0){
     box(0,1.21,-.119,2.27,2.42,.629,slaty)
     for(const x of [-1.102,0,1.102])box(x,1.19,.249,.09,2.38,.174,stone)
     for(let j=0;j<4;j++){
       const y=.355+j*.557
       box(0,y-.283,.253,2.274,.047,.238,stone)
       for(const d of both){
         const x=.548*d
         pad(x,y,.212,.953,.471,.113,j%3?chalk:0xa7a393)
         pad(x,y,.276,.811,.366,.021,0xaaa18e)
         for(const a of both)for(const b of both)disc(x+.431*a,y+.181*b,.285,.024,.046,brass,6)
         label(x,y+.081,.292,.013,.121,wood)
         label(x,y+.108,.294,.078,.015,wood)
         for(let k=0;k<3;k++){
           const w=[.442,.287,.154][k]+.061*Math.sin(j*2+d)
           label(x,y-.018-k*.052,.293,w,k===0?.026:.012,slaty)
         }
       }
     }
     for(const [y,w,h,c] of [[.047,2.336,.093,stone],[2.318,2.317,.081,chalk],[2.407,2.344,.104,stone]])box(0,y,-.041,w,h,.854,c)
   }else if(type===1){
     for(const [y,w,h,d,c] of [[.094,2.301,.188,.846,slaty],[.227,2.179,.088,.778,chalk],[.472,2.069,.491,.672,stone],[.774,2.246,.133,.804,chalk],[.89,2.127,.11,.724,stone],[.97,2.029,.052,.614,chalk]])box(0,y,-.023,w,h,d,c)
     for(let i=-2;i<=2;i++){
       const x=i*.396
       pad(x,.479,.326,.321,.346,.037,slaty)
       pad(x,.479,.35,.278,.316,.029,chalk)
       label(x,.479,.369,.041,.224,slaty)
       label(x,.517,.371,.157,.04,slaty)
     }
     // Stone effigy with folded hands.
     box(-.716,1.022,-.002,.433,.071,.437,stone)
     ball(-.704,1.165,0,.299,.292,.259,chalk)
     ball(-.006,1.091,0,1.191,.35,.501,chalk)
     ball(.565,1.063,0,.91,.25,.409,0xb6af9f)
     for(const d of both){
       line([-.437,1.152,d*.221],[-.139,1.19,d*.223],.082,stone)
       line([-.139,1.19,d*.223],[-.239,1.265,0],.063,chalk)
       ball(.893,1.142,.104*d,.224,.273,.179,stone)
     }
   }else if(type===2){
     for(const x of [-.804,.804])rod(x,.417,-.048,.811,.036,iron,7)
     box(0,.059,-.039,1.933,.11,.638,slaty)
     for(let j=0;j<3;j++){
       const y=.76+j*.177,z=.225-.246*j
       box(0,y,z,1.926,.062,.238,iron)
       for(let i=-6;i<=6;i++)if((i+3*j)%4)candle(.144*i,y+.034,z,.161+.075*Math.sin(i*4+j))
     }
     box(0,1.673,-.409,.096,1.404,.077,wood)
     box(0,2.012,-.409,.759,.078,.078,wood)
     disc(0,2.013,-.356,.074,.036,brass)
   }else{
     // Gothic lancet with masonry voussoirs.
     const yAt=x=>1.427+.862*(1-(Math.abs(x)/.993)**1.42)
     for(let j=-8;j<=8;j++){
       const h=yAt(j*.117)
       box(j*.117,h/2,-.409,.117,h,.141,0x171616)
     }
     for(let j=-7;j<=7;j++){
       const x=j*.126,y=yAt(x)
       rod(x,y/2,-.205,y,.017,iron,7)
       rod(x,1.054,-.205,.093,.026,brass,6)
     }
     for(const y of [.204,1.052,1.367])box(0,y,-.209,1.984,.068,.069,iron)
     for(const d of both){
       box(1.048*d,.73,-.088,.243,1.46,.72,slaty)
       for(let j=0;j<5;j++)box(1.048*d,.143+j*.293,.179,.25,.285,.328,j%2?chalk:stone)
       for(let i=0;i<8;i++){
         const x=.123*i,y=yAt(x),h=yAt(x+.123)-y
         box((x+.0615)*d,y+h*.5,.022,Math.hypot(h,.123)*.97,.206,.513,i%3?stone:chalk,0,Math.atan2(h,.123)*d)
       }
     }
     box(0,2.298,.029,.169,.286,.579,chalk)
     ring(0,.979,-.136,.108,.019,brass,12)
   }
 }
}
