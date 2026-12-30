// Geometry is baked once per articulated part. Coordinates are local to each
// pivot, measured in metres; +Z points along the path of pursuit.
import * as T from './lib/three.js?v=6'
import {coloredMesh} from './architecture.js?v=6'
import {creatures} from './bestiary.mjs?v=6'

const {sin,cos,PI,sqrt}=Math, TAU=2*PI, V=T.Vector3, up=new V(0,1,0)
const both=[-1,1], tar=0x120f14, ink=0x31292a, bone=0xd8c49d, gold=0xc48c44,
  steel=0x768180, coal=0x3f3a38, red=0xbf392a, amber=0xffb22f, ice=0xb6fcff
const pt=a=>new V(...a)
export function makeStalker(material,theme){
  const body=new T.Group(),motions=[]
  const at=(parent,x,y,z,node=new T.Group())=>{node.position.set(x,y,z);parent.add(node);return node}
  // Shape tools. Coordinates of a segment's end are also its child's origin.
  let emit
  function joint(parent,x,y,z,draw,move){
    const part=at(parent,x,y,z,coloredMesh(put=>{emit=put;draw()},material))
    if(move)motions.push(f=>move(part,f))
    return part
  }
  const oval=(x,y,z,a,b,c,col,g=0,n=12)=>emit(new T.SphereGeometry(1,n,Math.max(5,n*2/3|0)).scale(a,b,c).translate(x,y,z),col,g)
  const box=(x,y,z,w,h,d,c,g=0,r=0)=>emit(new T.BoxGeometry(w,h,d).rotateZ(r).translate(x,y,z),c,g)
  function taper(p,q,r,s,c,g=0,n=8){
    const d=pt(q).sub(pt(p))
    const geo=new T.CylinderGeometry(s,r,d.length(),n)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()))
    emit(geo.translate(...p.map((v,i)=>(v+q[i])*.5)),c,g)
  }
  const claw=(p,q,r,c=bone,g=0)=>taper(p,q,r,0,c,g,6)
  const cord=(pts,r,c=tar,g=0,n=11)=>emit(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(pt)),n,r,5),c,g)
  const ring=(x,y,z,r,t,c,g=0)=>emit(new T.TorusGeometry(r,t,6,20).translate(x,y,z),c,g)
  function sail(c,p,q,r,s,g=0){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array([...p,...q,...r,...r,...s,...p]),3))
    geo.computeVertexNormals();emit(geo,c,g)
  }
  function eye(x,y,z,r,c){
    oval(x,y,z,r*1.37,r*1.17,r,tar)
    oval(x,y,z+r*.68,r*.73,r*.76,r*.41,c,.32,18)
    ring(x,y,z+r*.87,r*.58,r*.098,ink)
    // Radial iris fibres under the corneal highlight.
    for(let i=0;i<16;i++){
      const a=TAU*i/16
      taper([x+r*.38*sin(a),y+r*.38*cos(a),z+r*1.023],
        [x+r*.56*sin(a),y+r*.56*cos(a),z+r*.932],r*.044,r*.02,i%3?ink:bone,0,4)
    }
    oval(x,y,z+r*1.05,r*.32,r*.536,r*.08,tar)
    oval(x-r*.26,y+r*.29,z+r*1.08,r*.133,r*.14,r*.12,0xffffff,1)
  }
  function teeth(y,z,w,n,dy,color=bone){
    for(let j=-n;j<=n;j++){
      const x=w*j/n,depth=z-.48*x*x/w
      claw([x,y,depth],[x*.93,y+dy*(.73+.27*cos(j*2)),depth+.008],.4*w/n,color,.13)
    }
  }
  function gaze(head,f,roll=.08){
    // Tiny eye-line corrections, a lagging chin and a cocked head at cover.
    const glance=.085*Math.tanh(6*sin(f.t*1.19+.54*sin(f.t*.47)))
    head.rotation.set(.038*sin(f.t*2.35)-.047*f.run-.062*f.lean,
      f.look*.88+.04*sin(f.t*1.83)+glance,roll*sin(f.t*1.69)-.29*f.lean)
  }
  // Two-bone solve in the creature's coordinate system. We solve along
  // hip-to-toe, then offset the knee in its preferred bend plane. Each limb
  // can point outwards (insects) or swing fore/aft (bipeds and quadrupeds).
  function leg(root,hip,toe,pole,L,M,r,c,end,phase,reach=.31,rise=.14,kind='paw'){
    const thin=kind==='point', bird=kind==='bird',wire=kind==='wire',hoof=kind==='hoof',human=kind==='hand'
    const thigh=joint(root,...hip,()=>{
      taper([0,0,0],[0,L,0],r*(bird?1.38:1.1),r*.64,c)
      oval(0,0,0,r,r,r,c,0,8)
      if(!thin&&!wire)oval(0,L*.31,0,r*1.16,L*.42,r*1.13,c)
      if(!thin){
        // Taper the muscle and its tendon through the bend in the limb.
        const side=hip[0]>0?1:-1
        cord([[side*r*.67,.05*L,.13*r],[side*r*.98,.36*L,.52*r],
          [side*r*.75,.65*L,.36*r],[side*r*.39,.98*L,.29*r]],.147*r,c)
        oval(.06*r,.81*L,-.26*r,.71*r,.17*L,.6*r,c,0,10)
      }
      if(wire||thin)cord([[0,0,0],[r*.89,.47*L,r*.49],[0,L,0]],r*.24,end)
    })
    const shin=joint(root,...toe,()=>{
      oval(0,0,0,r*.76,r*.76,r*.76,end,0,8)
      taper([0,0,0],[0,M,0],r*.63,thin?0:r*.381,end)
      if(thin||wire)claw([0,M*.28,0],[r*1.43,M*.52,0],r*.47,c)
      if(bird)for(let j=1;j<6;j++)taper([0,M*j/8,0],[0,M*j/8+.013,0],r*.64,r*.61,ink)
      if(human) taper([0,.8*M,0],[0,.91*M,0],r*.55,r*.53,ice,.28)
    })
    const foot=thin?null:joint(root,...toe,()=>{
      if(hoof){
        for(const s of both)taper([s*.029,.036,.003],[s*.047,-.042,.082],.034,.048,tar,0,7)
        return
      }
      const f=bird||human?1.23:wire?1.42:1
      oval(0,0,.38*r,f*r*.82,.53*r,r*1.19,end,0,9)
      for(let j=-1;j<=1;j++){
        const a=j*r*.42*f,d=r*(bird?2.73:human?2.32:1.56)
        taper([a*.68,-.08*r,.59*r],[a*1.11,-.24*r,d],.266*r,.173*r,end,0,6)
        claw([a*1.11,-.24*r,d],[a*1.12,-.48*r,d+.42*r],r*.135,bird?tar:bone)
      }
    })
    const dir=new V(),bend=new V(),start=pt(hip),step=pt(toe),pivot=new V(),hint=pt(pole)
    motions.push(({p,m})=>{
      const a=p+phase, lift=Math.max(0,cos(a))*m
      start.set(hip[0],hip[1]-.023*m*Math.abs(sin(p)),hip[2])
      step.set(toe[0]+lift*toe[0]*.05,toe[1]+rise*lift,toe[2]+reach*m*sin(a))
      dir.copy(step).sub(start)
      const dist=Math.min(L+M-.0001,dir.length())
      dir.normalize()
      bend.copy(hint).addScaledVector(dir,-hint.dot(dir)).normalize()
      const line=(L*L-M*M+dist*dist)/(2*dist)
      pivot.copy(start).addScaledVector(dir,line).addScaledVector(bend,sqrt(Math.max(0,L*L-line*line)))
      thigh.position.copy(start);thigh.quaternion.setFromUnitVectors(up,dir.copy(pivot).sub(start).normalize())
      shin.position.copy(pivot);shin.quaternion.setFromUnitVectors(up,dir.copy(step).sub(pivot).normalize())
      if(foot){foot.position.copy(step);foot.rotation.x=lift*.4}
    })
  }
  // The original office's electrical usher, hotel veil, executive and ragman
  // each have separate patterns, joint proportions and head rigs.
  function upright(){
    const wire=theme===0,veil=theme===2,stag=theme===7,rag=theme===9
    const cloth=wire?0x221e19:veil?0x441a2b:stag?0x20212b:0x738078
    const trim=wire?0x866435:veil?0x9f4c49:stag?0x4c4d5b:0xc3b492
    const H=wire?1.07:veil?1.14:stag?.97:.743,shoulder=rag?.527:stag?.61:.66
    const torso=joint(body,0,H,0,()=>{
      taper([0,.0,0],[0,shoulder,.0],veil?.132:rag?.259:.155,rag?.305:.236,cloth)
      oval(0,shoulder,0,rag?.347:.303,.115,.155,cloth)
      if(wire){
        for(const s of both)for(let j=0;j<9;j++){
          const y=.018+j*.064,w=.165+.011*j
          cord([[s*.032,y,-.11],[s*w*.93,y+.042,-.10],[s*w,y+.045,.117],[s*.05,y+.014,.19]],.019,0x433229)
        }
        for(let j=0;j<12;j++){
          const a=j*TAU/12
          cord([-.05,.17,.37,.59,.74,.89].map((h,i)=>{
            const rad=[.146,.16,.201,.222,.135,.09][i],b=a+sin(h*4.8)
            return [rad*cos(b),h,rad*sin(b)+h*h*.13]
          }),.027,j%3?tar:trim)
        }
        for(const s of both)for(let j=0;j<7;j++){
          const h=.621-j*.069,w=.212-j*.01
          cord([[0,h-.056,w+.024],[s*w*.81,h,w],[s*w*1.21,h+.036,.04],[s*w*.7,h,-.17]],.017,j===1?gold:trim,j===1?.39:.09)
        }
      }else if(veil){
        // Pleated skirt, two fabric edges at every fold. Uneven hem.
        const pt=(a,b)=>{const t=a*PI/18,r=b===0?.137:(a%2?.335:.422);return [r*cos(t),b? -1.02+.037*cos(5*t):.18,r*sin(t)]}
        for(let j=0;j<36;j++){
          sail(j%2?0x391725:0x672138,pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1))
          if(j%3===0)cord([pt(j,0),pt(j,1)],.006,gold,.07,3)
        }
        for(let j=0;j<7;j++)oval(0,.172+.071*j,.188+.01*j,.016,.016,.016,gold,.18,7)
      }else if(stag){
        for(const s of both){
          box(s*.144,.375,.144,.109,.534,.049,trim,0,-s*.345)
          box(s*.082,.607,.148,.153,.122,.097,bone,0,-s*.22)
          box(s*.202,.619,.08,.221,.088,.201,cloth,0,s*-.071)
        }
        box(.172,.51,.218,.094,.045,.009,bone)
        box(.177,.51,.226,.072,.008,.009,tar)
        taper([0,.652,.231],[0,.171,.19],.03,.063,0x6c2022,0,4)
        for(let j=0;j<3;j++)oval(0,.025+j*.057,.182,.014,.014,.016,gold,.16,6)
      }else{
        oval(0,.514,-.194,.41,.466,.359,0x53605d)
        for(let i=-3;i<=3;i++)cord([[.052*i,.386,.214],[i*.097,.64,.131],[i*.082,.827,-.251],[i*.083,.498,-.511],[i*.055,.104,-.407]],.054,i%2?cloth:trim)
        for(const s of both)oval(.155*s,.39,.181,.144,.199,.122,0x837362)
      }
      taper([0,shoulder,0],[0,shoulder+.24,.128],.088,.101,ink)
    },(o,f)=>{
      o.position.y=H+.018*sin(f.t*2.1)-.09*Math.abs(f.lean)-.026*f.m*Math.abs(sin(f.p))
      o.rotation.set((rag?.57:.082)+.115*f.m,.112*sin(f.p)*f.m,.048*sin(f.p)*f.m-.129*f.lean)
    })
    const J=rag?.101:stag?.127:.23,Z=rag?.34:.12
    joint(torso,0,shoulder+J,Z,()=>{
      if(wire){
        // A continuous hollow mask with a drawn-out jaw. Socket depressions
        // and the nose ridge are sculpted in the surface before shading.
        const mask=new T.SphereGeometry(1,40,36)
        const verts=mask.attributes.position
        for(let i=0;i<verts.count;i++){
          const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i)
          const nose=Math.exp(-x*x*59-(y+.09)**2*9)
          const socket=Math.exp(-((Math.abs(x)-.44)**2*16+(y-.16)**2*29))
          const cheek=Math.exp(-((Math.abs(x)-.68)**2*15+(y+.09)**2*44))
          const jaw=1-.36*Math.max(0,-y)
          verts.setXYZ(i,.167*x*jaw,.21*y-.068*Math.max(0,-y),
            .15*z+Math.max(0,z)*(.057*nose-.059*socket+.022*cheek+.009*sin(x*6+y*3)))
        }
        mask.computeVertexNormals();emit(mask,0xc1b298,.045)
        oval(.005,-.149,.117,.055,.112,.038,tar)
        for(let i=0;i<7;i++){
          const a=(i-3)*.011
          taper([a,-.067,.153],[a,-.088+.005*sin(i*2),.156],.006,.004,0xb2a380)
        }
        for(const s of both){
          oval(.071*s,.036,.108,.055,.046,.035,0x0e0909)
          cord([[s*.018,.068,.148],[s*.066,.092,.124],[s*.123,.049,.102]],.009,0x7a6958)
          for(let k=0;k<9;k++){
            const dx=s*(.098+.008*k)
            cord([[dx*.7,.156,.052],[dx,.087,.082],[dx*1.15,.018,.053],
              [dx*1.12,-.218-.057*sin(k*3),.042],[dx*1.29,-.376-.147*cos(k*5),-.022]],.0038,k%2?tar:ink)
          }
          oval(.063*s,.033,.144,.012,.016,.005,0xdcd6c6,.72)
          for(let j=0;j<3;j++)cord([[s*.07,.087,.112],[s*.112,.019,.099],[s*(.103+.011*j),-.034-j*.037,.103]],.0042,ink)
          for(let j=0;j<4;j++)cord([[0,.087,0],[s*(.232+j*.035),.234-j*.05,-.064],[s*(.248+j*.041),-.32,-.163],[s*.102,-.472,-.01]],.012,j%2?trim:tar)
        }
        for(let k=0;k<8;k++){
          const a=(k-3.5)*.028
          cord([[a,.136,.093],[a*1.34,.224+.011*cos(k),-.009],[a*1.47,.114,-.166],[a,-.36,-.24]],.012,k%3?tar:trim)
        }
      }else if(veil){
        oval(0,.022,0,.209,.27,.188,cloth)
        oval(0,-.022,.139,.134,.183,.073,tar)
        for(const s of both)eye(s*.053,.019,.206,.029,red)
        for(let i=-7;i<=7;i++){
          const x=i*.022
          cord([[x,.203,.124],[x,.055,.223],[x,-.21,.218],[x*1.25,-.335+.07*cos(i),.211]],.006,trim)
          oval(x*1.25,-.335+.07*cos(i),.211,.011,.014,.012,gold,.18,6)
        }
        taper([0,.212,.0],[0,.303,0],.181,.198,0x761c34)
        taper([0,.211,.0],[0,.233,0],.187,.198,gold)
      }else if(stag){
        oval(0,.027,0,.158,.171,.152,bone)
        taper([0,0,.071],[0,-.172,.249],.125,.062,bone)
        oval(0,-.171,.237,.055,.04,.027,tar)
        for(const s of both){
          eye(.088*s,.014,.132,.037,0xf6e8bc)
          cord([[s*.019,.039,.161],[s*.134,.086,.137],[s*.142,.077,.074]],.026,bone)
          claw([s*.053,-.096,.217],[s*.073,-.217,.203],.018,0xa69c89)
          for(let j=0;j<3;j++)cord([[s*.066,.021-.031*j,.131],[s*.03,.049-.034*j,.18],[s*.041,.083-.034*j,.14]],.0033,ink)
          claw([.098*s,.068,.04],[.291*s,.173,.032],.063,ink)
          const b=[[.074,.126,0],[.21,.189,-.091],[.354,.31,-.166],[.423,.512,-.186],[.362,.692,-.153]]
          const pos=i=>[s*b[i][0],b[i][1],b[i][2]]
          for(let i=0;i<4;i++){
            taper(pos(i),pos(i+1),.041-.009*i,.032-.009*i,0xa58561)
            if(i)claw(pos(i),[s*(b[i][0]-.073),b[i][1]+.238-i*.021,b[i][2]+.047],.027,bone)
          }
        }
      }else{
        oval(0,-.055,0,.173,.222,.171,0xbda180)
        for(let j=-2;j<3;j++)cord([[-.164,j*.028,0],[0,.036+j*.031,.167],[.164,j*.039,0]],.023,j%2?cloth:trim)
        oval(0,-.142,.127,.091,.103,.038,tar)
        teeth(-.095,.17,.068,4,-.067)
        eye(.052,.013,.179,.023,amber)
      }
    },(o,f)=>{
      gaze(o,f,rag?.44:.12);o.rotation.x-=rag?.64:.099
      if(wire)o.rotation.z+=-.13+sin(f.t*22)*.063*f.run
    })
    for(const s of both){
      if(!veil)leg(body,[s*.126,H,0],[s*(rag?.26:.154),stag?.076:.05,0],[.13*s,0,1],H*.54,H*.52,.09,cloth,wire?trim:tar,s<0?PI:0,rag?.267:.367,.18,wire?'wire':stag?'hoof':'paw')
      const L=rag?.464:stag?.402:.524
      const arm=joint(torso,.265*s,shoulder,0,()=>{
        oval(0,0,0,.109,.105,.091,cloth)
        taper([0,0,0],[0,-L,0],wire?.052:rag?.15:.109,wire?.036:.063,cloth)
        cord([[s*.077,0,.032],[s*.078,-L*.58,.066],[0,-L,.052]],wire?.017:.012,trim)
      },(o,f)=>o.rotation.set(.53*sin(f.p)*s*f.m-f.run*.56-(rag?.995:0),0,s*(rag?.362:.177)))
      joint(arm,0,-L,0,()=>{
        oval(0,0,0,.062,.065,.068,trim)
        taper([0,0,0],[0,-L,.044],wire?.036:rag?.117:.067,wire?.023:.056,cloth)
        if(!wire)taper([0,-L+.064,.04],[0,-L,.044],.073,.074,trim)
        oval(0,-L-.06,.061,.075,.091,.05,wire?trim:bone)
        for(let i=-2;i<=2;i++){
          const a=i*.032,d=-L-.263+.025*Math.abs(i)
          cord([[a,-L-.074,.07],[a*1.4,d+.061,.141],[a*1.56,d,.153],[a*1.16,d-.043,.204]],.013,wire?bone:0xbfad85)
        }
      },(o,f)=>o.rotation.x=-.256+.123*cos(f.p)*s*f.m-.34*f.run)
    }
    if(rag)for(let i=-2;i<=2;i++){
      let chain=torso
      for(let j=0;j<3;j++){
        chain=joint(chain,j?0:i*.109,j?-.369:.48,j?0:-.41,()=>{
          box(0,-.186,0,.149,.397,.025,i%2?trim:cloth)
          box(.039,-.185,.015,.012,.389,.006,ink)
        },(o,f)=>o.rotation.set((j===0?-.02:.29)+.15*sin(f.t*4-j+i)+f.m*.12,.27*cos(f.t*3+i+j),.071*i))
      }
    }
  }
  // Tapered locks follow the ellipsoid and lie down toward the back.
  // Build them once in the articulated mesh rather than drawing layers.
  function coat(w,h,d,n,light,dark,face=false){
    const m=new T.BufferGeometry(),points=[]
    for(let i=1;i<n;i++){
      const a=i*2.39996323,t=2*i/n-1,r=sqrt(1-t*t)
      const x=r*sin(a),z=r*cos(a)
      if(face&&z>.47||!face&&t<-.64)continue
      const X=w*x,Y=h*t,Z=d*z
      const len=(face?.046:.084)*(1.21+.4*sin(i*38.4))
      for(let k=0;k<2;k++){
        const q=len*(.04+.09*k),u=len*(.13+.12*cos(i))
        points.push(X-q*z,Y-q,Z+q*x,X+q*z,Y+q,Z-q*x,
          X+len*x*.44+u*sin(i+k),Y+len*(t*.47-.42),Z-len*(.67+.23*k))
      }
    }
    m.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3))
    m.computeVertexNormals();emit(m,light)
  }
  function mammal(){
    const bear=theme===11, hide=bear?0xbcc7c4:0x786048,shadow=bear?0x74889a:0x2b2524
    const h=bear?.89:.692,w=bear?.354:.215,z=bear?.538:.467
    // A heavy polar shoulder versus the sharply sloping back of a spotted hyena.
    const chest=joint(body,0,h,0,()=>{
      coat(w*1.095,w*1.17,z*1.43,1150,hide,shadow)
      oval(0,-.023,0,w*1.08,w*1.15,z*1.4,hide,0,17)
      oval(0,.057,z*.69,w*1.04,w*1.42,w*1.22,hide,0,16)
      oval(0,-.069,-z*.82,w,w*1.12,w*1.14,hide)
      taper([0,.18,z*.45],[0,.171,z*1.57],w*.928,w*.673,hide)
      for(const s of both){
        for(let i=0;i<16;i++){
          const a=i*.068-.483,b=.08+.12*cos(i*2.913)
          if(bear){
            const x=.33-.049*sin(i*1.76)
            claw([x*s,b,a],[(x+.029)*s,b-.188,a-.076],.049,i%2?0x889ca1:0xcbd1c9)
            claw([x*.73*s,b+.124,a],[x*.91*s,b-.112,a-.05],.075,0xbfc7bb)
          }else{
            const x=.21*sqrt(Math.max(.06,1-(b*b/.087+a*a/.654)))
            oval(x*s,b*.68,a,.023,.039,.039,shadow,0,7)
          }
        }
        for(let i=0;i<8;i++){
          const a=.06*i
          claw([.086*s,.209,a],[s*.118,.401+.244*a+.044*sin(i*2),a-.142],.067,bear?ice:tar,bear?.22:0)
        }
      }
    },(o,f)=>{
      o.rotation.set(.056*sin(f.p*2)*f.m-.05,.047*sin(f.p)*f.m,.04*sin(f.p+1)*f.m)
      o.position.y=h+.013*sin(f.t*2.6)-.038*f.m*Math.abs(sin(f.p))
    })
    const hSize=bear?1.25:.91
    const head=joint(chest,0,.209,z*1.494,()=>{
      coat(.221,.209,.222,540,hide,shadow,true)
      oval(0,0,0,.218,.205,.221,hide,0,20)
      oval(0,-.048,.208,.137,.094,.174,bear?0xd8d5bc:shadow)
      oval(0,-.036,.337,.088,.046,.063,tar)
      for(const s of both){
        if(bear){
          oval(s*.159,.143,-.058,.083,.084,.042,hide)
          oval(s*.162,.145,-.032,.052,.05,.023,shadow)
        }else{
          claw([s*.139,.088,-.054],[s*.256,.319,-.124],.084,shadow)
          claw([s*.137,.109,0],[s*.219,.28,-.039],.045,0x9d6c60)
        }
        eye(s*.102,.041,.172,.024,bear?ice:amber)
        taper([s*.022,.046,.219],[s*.169,.091,.131],.026,.032,hide)
        for(let j=0;j<4;j++){
          const y=.067+.012*j
          claw([s*.073,y,.175],[s*.133,y+.031,.133],.011,shadow)
        }
        for(let j=0;j<4;j++){
          claw([.17*s,.015-j*.041,0],[s*(.29-.014*j),-.09-j*.051,-.063],.065,hide)
          cord([[.099*s,-.072-j*.008,.201],[.164*s,-.074,.216],[s*.27,-.06-.025*j,.228-.013*j]],.0026,bone,0,5)
        }
        claw([s*.091,-.096,.27],[s*.075,-.212,.292],.027,bone)
      }
      teeth(-.122,.347,.076,4,-.034)
    },(o,f)=>{gaze(o,f);o.rotation.x+=.037+.091*sin(f.p*2)*f.m})
    head.scale.setScalar(hSize)
    joint(head,0,-.114,.079,()=>{
      oval(0,-.037,.107,.11,.05,.172,shadow)
      oval(0,0,.136,.091,.025,.119,0x772f32)
      teeth(-.009,.253,.087,5,.054)
    },(o,f)=>o.rotation.x=.14+.21*f.run+.107*sin(f.t*(f.run?9:3)))
    if(!bear)joint(chest,0,-.027,-.613,()=>{
      cord([[0,0,0],[0,-.125,-.181],[0,-.244,-.261],[0,-.368,-.231]],.049,shadow)
      oval(0,-.317,-.246,.077,.127,.078,tar)
    },(o,f)=>o.rotation.y=.27*sin(f.t*4))
    for(const s of both)for(const front of both){
      leg(body,[s*w*.728,h,front*z],[s*w*.936,bear?.086:.052,front*z*1.1],[s*.16,0,-front],h*.55,h*.532,bear?.163:.098,hide,shadow,front===s?0:PI,bear?.367:.311,.155)
    }
  }
  function wader(){
    const skin=0x567974, belly=0xb2cda9,fin=0xaf3c52
    const chest=joint(body,0,.492,0,()=>{
      oval(0,0,0,.29,.232,.639,skin,0,18)
      oval(0,-.088,.05,.244,.167,.594,belly)
      for(let i=-5;i<6;i++){
        const z=.093*i
        claw([0,.112,z],[0,.357-.31*z*z,z-.056],.057,0x48716c)
        for(const s of both){
          oval(.188*s,.157-.17*z*z,z,.031,.031,.052,i%3===0?ice:0x2e534e,.18,7)
          oval(.248*s,.061-.09*z*z,z,.028,.025,.031,0x395b4d,0,7)
        }
      }
    },(o,f)=>{
      o.position.y=.457-.114*f.m+.022*sin(f.t*3.1)
      o.rotation.set(.039*sin(f.t*2),.141*f.m*sin(f.p),.066*sin(f.t*3))
    })
    const head=joint(chest,0,0,.574,()=>{
      oval(0,0,0,.344,.155,.336,skin,0,20)
      oval(0,-.058,.076,.301,.102,.291,belly)
      for(const s of both){
        oval(s*.177,.107,.161,.099,.089,.112,skin)
        eye(.175*s,.134,.229,.036,0x89b18e)
        for(let i=0;i<29;i++){
          const a=i*1.683,r=.118+.073*sin(i*12.37)
          const x=s*(.11+.09*cos(a)),y=.071*sin(a),z=.336*sqrt(1-(x/.344)**2-(y/.155)**2)
          oval(x,y,z,.003+r*.032,.006,.005,i%3?0x26393a:0x899881,0,6)
        }
        cord([[s*.113,.123,.241],[s*.166,.194,.232],[s*.243,.175,.158],[s*.265,.071,.058]],.017,skin)
        for(let j=0;j<5;j++)oval(s*(.043+j*.039),.091-.004*j,.261-.013*j,.011,.01,.013,0x305052,0,6)
        oval(s*.067,.018,.335,.022,.012,.013,ink)
      }
      cord([[-.296,-.073,.137],[-.175,-.079,.31],[0,-.081,.369],[.175,-.079,.31],[.296,-.073,.137]],.021,tar)
      teeth(-.064,.375,.16,7,-.054)
      for(const s of both)for(let k=0;k<6;k++){
        const x=.04+k*.028,z=.367-1.49*x*x
        claw([s*x,-.065,z],[s*(x-.008),-.132-.022*cos(k),z+.017],.009,0xc4bf9f)
      }
    },(o,f)=>{gaze(o,f);o.rotation.x=-.186-.11*sin(f.t*2)})
    for(const s of both){
      joint(head,s*.261,0,-.063,()=>{
        for(let j=-1;j<=1;j++){
          const a=j*.195
          taper([0,0,0],[s*.251,.161+a,-.179],.031,.012,fin)
          for(let k=1;k<=7;k++)for(const l of both){
            const x=.032*k,y=(.16+a)*x/.251
            claw([x*s,y,-.71*x],[(x+.037)*s,y+l*.076,-.71*x-.085],.012,0xe88b87,.24)
          }
        }
      },(o,f)=>o.rotation.z=s*.158*sin(f.t*3))
      for(const j of both)leg(body,[.199*s,.372,j*.297],[s*.407,.04,j*.447],[s,-.08,-.71*j],.307,.298,.074,skin,belly,j===s?0:PI,.176,.105)
    }
    let tail=chest
    for(let i=0;i<6;i++){
      const r=.149-i*.023
      tail=joint(tail,0,0,i?-.179:-.446,()=>{
        taper([0,0,.03],[0,0,-.197],r,r-.016,skin)
        sail(0x48938e,[0,0,.018],[0,r+.071,.018],[0,r+.05,-.185],[0,0,-.185])
      },(o,f)=>o.rotation.y=.28*sin(f.t*2+f.p-i*.722))
    }
  }
  function shell(){
    const crab=theme===4, shell=crab?0x924e2b:0x304d21,trim=crab?steel:0x91a34b
    const h=crab?.586:.731
    const trunk=joint(body,0,h,0,()=>{
      if(crab){
        oval(0,0,0,.455,.276,.419,coal)
        taper([0,.019,0],[0,.561,0],.369,.291,shell,0,20)
        for(let j=0;j<3;j++){
          const y=.151+j*.199
          taper([0,y,0],[0,y+.04,0],.371-j*.027,.365-j*.027,steel,0,20)
          for(let i=0;i<12;i++)oval(sin(i*PI/6)*(.371-j*.027),y+.016,cos(i*PI/6)*(.371-j*.027),.02,.02,.02,tar,0,6)
        }
        oval(0,.557,0,.308,.139,.308,coal)
        ring(0,.243,.376,.202,.027,0xd48c49)
        oval(0,.243,.367,.184,.184,.043,0xff6615,1)
        for(let i=-2;i<=2;i++)box(.061*i,.243,.411,.029,.35-.044*Math.abs(i),.025,tar)
        for(const s of both){
          cord([[s*.273,.183,0],[s*.441,.459,0],[s*.286,.592,-.038],[s*.253,.844,-.131]],.074,shell)
          taper([s*.253,.83,-.131],[s*.253,.902,-.131],.103,.103,coal)
          eye(.241*s,.025,.345,.046,amber)
        }
      }else{
        oval(0,.061,-.301,.322,.377,.448,shell)
        oval(0,-.043,.13,.237,.188,.301,0x393129)
        for(const s of both)for(let i=-2;i<=2;i++){
          const z=-.24+i*.12
          cord([[.17*s,.101,z],[.342*s,.032,z],[.287*s,-.112,z+.072],[.177*s,-.147,z+.016]],.014,0x859059)
        }
        for(let i=0;i<19;i++){
          const a=2.4*i,s=sin(a),r=cos(a)
          const x=.21*s,y=.293+.043*sin(i*1.72),z=-.301+.261*r
          cord([[.12*s,.102,z],[x,y,z],[.311*s,y+.094,z+.066*r],[.38*s,y+.116,z+.15*r]],.009,trim)
          claw([x,y,z],[.415*s,y+.116,z+.16*r],.077,i%3?shell:trim)
          if(i%4===0)oval(.321*s,y+.117,z+.081*r,.056,.056,.056,0xfcb687,.53)
        }
        for(const s of both){
          for(let i=0;i<4;i++)eye(s*(.037+.045*i),.038-.021*i,.417-.028*i,.036,0xc9ff4a)
          for(let j=0;j<6;j++)claw([s*.126,.05-j*.027,.261],[s*.289,.105-j*.036,.378],.009,trim)
          claw([.117*s,-.101,.311],[.035*s,-.331,.421],.052,bone)
        }
      }
    },(o,f)=>{
      o.position.y=h+.021*sin(f.t*3)-.023*Math.abs(sin(f.p))*f.m
      o.rotation.y=f.look*.27+.075*sin(f.t*3)
    })
    for(const s of both){
      for(let i=0;i<4;i++){
        const a=i-1.5
        leg(body,[.21*s,h,.18*a],[s*(.74-.1*a*a),.009,.51*a],[s,.879,a*.57],.587,.729,crab?.071:.043,shell,trim,i*2.97+(s>0?PI:0),.144,.199,'point')
      }
      if(crab){
        const arm=joint(trunk,.277*s,.051,.218,()=>{
          taper([0,0,0],[.238*s,-.042,.412],.09,.076,steel)
          oval(.238*s,-.042,.412,.125,.145,.166,shell)
          claw([.229*s,.031,.429],[.184*s,.125,.729],.104,shell)
          for(let i=0;i<4;i++)claw([.217*s,.039+i*.022,.535+.044*i],[.217*s,-.023+i*.022,.532+.044*i],.022,bone)
        },(o,f)=>o.rotation.x=.231*sin(f.t*2.92+s)-.27*f.run)
        joint(arm,.238*s,-.117,.411,()=>{
          claw([0,0,0],[-.029*s,-.042,.323],.082,0xba5728)
        },(o,f)=>o.rotation.x=-.19+.226*sin(f.t*6+s))
      }
    }
  }
  function moth(){
    const chest=joint(body,0,1.132,0,()=>{
      oval(0,0,0,.182,.269,.182,0x786249)
      oval(0,-.251,-.08,.149,.334,.157,ink)
      for(let i=0;i<7;i++){
        const h=-.132-.062*i,r=.149-.012*i
        taper([0,h,-.08],[0,h-.042,-.08],r,r+.003,i%2?gold:bone)
      }
      for(let i=0;i<31;i++){
        const x=sin(i*2.4),z=cos(i*2.4),y=.184-.01*i
        claw([.141*x,y,.136*z],[.236*x,y-.092,.191*z],.036,bone)
      }
      for(const s of both)for(let j=0;j<3;j++)cord([[0,.069-j*.073,.115],[s*.319,-.101*j,.221],[s*.246,-.156-.119*j,.369],[s*.152,-.161-.122*j,.44]],.011,ink)
    },(o,f)=>{
      o.position.y=1.21+.086*cos(f.t*3.8)+.026*sin(f.t*17)
      o.rotation.set(.11+f.m*.45,.131*sin(f.t*2.39),.191*cos(f.t*2.27))
    })
    joint(chest,0,.201,.157,()=>{
      oval(0,0,0,.157,.139,.123,ink)
      for(const s of both){
        eye(s*.088,.028,.102,.057,0xffd799)
        cord([[s*.043,.09,.032],[s*.101,.26,.054],[s*.251,.331,.078]],.011,bone)
        for(let j=0;j<11;j++){
          const a=j/10
          claw([s*(.076+.13*a),.21+.101*a,.05],[s*(.069+.165*a),.268+.126*a,.049],.008,bone)
        }
      }
      cord([[0,-.031,.084],[0,-.157,.287],[.013,-.318,.284],[.071,-.291,.228],[.036,-.262,.224]],.016,0xb0845e)
    },gaze)
    for(const s of both)for(const top of [true,false]){
      const A=top?.223:-.37,R=top?.911:.671
      joint(chest,s*.071,top?.067:-.116,0,()=>{
        // Radial veins run between concentric bands of membrane pigment.
        function p(i,r){
          const a=i*TAU/28,x=.45+.43*cos(a),y=.338*sin(a)+A*x
          const ripple=(i%2?.018:0)*r
          return [s*(.49+(x-.49)*r)*R,(A*.49+(y-A*.49)*r)+ripple,.062*(1-r*r)-.064*x]
        }
        const bands=[.004,.235,.33,.482,.756,.861,1]
        const cols=[tar,0xf8d085,0x784124,top?0xc48846:0x8e7047,ink,bone]
        for(let i=0;i<28;i++){
          for(let k=0;k<6;k++)sail(cols[k],p(i,bands[k]),p(i+1,bands[k]),p(i+1,bands[k+1]),p(i,bands[k+1]),k===1?.6:.13)
          if(i%3===0)taper(p(i,.45),p(i,1),.006,.003,ink,0,4)
        }
        for(let i=0;i<12;i++){
          const a=p(2*i,1),b=p(2*i+1,1)
          claw(a,[b[0]+.031*s,b[1]-.054,b[2]],.015,0xb4986d)
        }
      },(o,f)=>{
        const cycle=f.t*12.2+.18*f.p+(top?0:.53)
        o.rotation.y=s*(.12+.98*sin(cycle))
        o.rotation.z=s*((top?.24:-.162)+.113*sin(cycle+.6))
      })
    }
  }
  function mantis(){
    const shell=0x838651,trim=0x484626
    const stem=joint(body,0,.776,0,()=>{
      oval(0,0,-.186,.164,.168,.411,trim)
      for(let i=0;i<6;i++){
        const w=.145-.011*i
        oval(0,.059,-.152-i*.073,w,w,.133,shell,0,9)
      }
      taper([0,0,.062],[0,.873,.206],.071,.088,shell)
      for(let i=0;i<11;i++){
        const a=.075*i
        for(const s of both)cord([[0,a+.08,.147+a*.165],[s*.062,a+.056,.123+a*.166],
          [s*.087,a+.026,.076+a*.157],[s*.041,a,-.01+a*.144]],.009,i%2?trim:0x736e3a)
      }
      for(const s of both){
        cord([[s*.055,0,.051],[s*.095,.43,.07],[s*.074,.799,.172]],.012,0xd4cf88)
        claw([s*.063,.694,.128],[s*.15,.864,.131],.059,trim)
      }
      // A stiff lanyard still hangs from the prothorax.
      cord([[-.107,.765,.186],[0,.423,.269],[.107,.765,.186]],.011,0x741438)
      box(0,.353,.269,.124,.154,.014,creamColor,.13)
      box(-.026,.364,.279,.047,.068,.008,trim)
      for(let i=0;i<3;i++)box(.027,.384-.018*i,.279,.043,.007,.009,tar)
    },(o,f)=>o.rotation.set(.075+.347*f.run+.076*sin(f.p)*f.m,.165*f.look,.06*sin(f.t*2.4)))
    joint(stem,0,.93,.227,()=>{
      oval(0,.022,0,.189,.105,.101,shell)
      taper([0,-.108,.053],[0,.047,0],.042,.133,trim)
      for(const s of both){
        eye(.128*s,.054,.041,.064,0xab893e)
        for(let k=0;k<4;k++){
          const a=k*.026
          cord([[s*.043,.081,.069],[s*(.059+a),.022,.096],[s*(.034+a*.44),-.079,.079]],.006,trim)
        }
        for(let j=0;j<5;j++){
          const x=s*(.078+j*.023)
          cord([[x,.121,.081],[x,.067,.121],[x,-.016,.09]],.0049,trim,0,5)
        }
        claw([.061*s,-.062,.093],[.013*s,-.15,.164],.044,bone)
        cord([[.055*s,.069,-.013],[.123*s,.326,-.091],[.295*s,.478,-.102]],.006,tar)
      }
    },(o,f)=>{gaze(o,f,.228);o.rotation.y+=.125*Math.tanh(7*sin(f.t*3))})
    for(const s of both){
      for(const j of both)leg(body,[.093*s,.776,.201*j],[.391*s,.01,.448*j],[s,.446,j],.469,.697,.041,shell,trim,s===j?0:PI,.223,.18,'point')
      const femur=joint(stem,s*.084,.707,.171,()=>{
        taper([0,0,0],[.291*s,-.247,.392],.042,.069,shell)
        oval(.291*s,-.247,.392,.084,.088,.1,trim)
      },(o,f)=>o.rotation.y=s*.152*sin(f.t*3))
      const arm=joint(femur,.291*s,-.247,.392,()=>{
        taper([0,0,0],[0,.472,.188],.062,.096,shell)
        cord([[0,.184,.012],[.086*s,.306,.104],[.076*s,.47,.127]],.012,0x985643)
        for(let j=0;j<6;j++)claw([0,.123+j*.057,.052+j*.022],[0,.139+j*.057,.189+j*.022],.024,bone)
      },(o,f)=>o.rotation.x=.088*sin(f.t*3+s)+f.run*.58)
      joint(arm,0,.472,.188,()=>{
        claw([0,0,0],[0,-.484,.096],.082,bone)
        for(let j=1;j<7;j++)claw([0,-j*.053,.011*j],[0,-j*.053+.014,-.101+.012*j],.017,trim)
      },(o,f)=>o.rotation.x=-.192-.156*cos(f.t*2.21+s)-f.run*1.1)
    }
  }
  const creamColor=0xe6e5ce
  function choir(){
    for(let i=0;i<7;i++){
      const scale=i===0?1.26:.65+.195*Math.abs(sin(i*2.31)),skin=[0x61534d,0x372920,0x6c6059][i%3]
      const rat=at(body,0,0,0);rat.scale.setScalar(scale)
      const torso=joint(rat,0,.157,0,()=>{
        oval(0,0,-.039,.114,.137,.232,skin)
        oval(0,.012,.119,.115,.107,.131,skin)
        taper([0,-.013,.182],[0,-.057,.314],.102,.021,skin)
        oval(0,-.056,.316,.021,.016,.014,0xd2917e,0,7)
        for(const s of both){
          oval(.087*s,.086,.141,.061,.073,.027,0xad7562,0,8)
          oval(.089*s,.086,.161,.041,.053,.011,0x713e3a,0,8)
          oval(.074*s,.029,.221,.021,.019,.019,0xff4923,1,7)
          for(let j=-1;j<=1;j++)taper([s*.02,-.058,.283],[s*.153,-.049+.03*j,.297+.02*j],.003,.001,bone,0,4)
          box(.01*s,-.086,.294,.014,.043,.017,bone,.11)
        }
      },(o,f)=>{
        const p=f.p*(1.9+.07*i)+i*1.45
        o.position.y=.157+Math.abs(sin(p))*.027*f.m
        o.rotation.x=.046*cos(p)+.016*sin(f.t*10+i)
        rat.position.set(i===0?0:.46*sin(i*2.4)+.069*sin(f.t*3.27+i),0,(i===0?.28:.433*cos(3.72*i)-.183)+.128*sin(f.t*2.1+i))
        rat.rotation.y=f.look*.47+.212*sin(4*f.t+i)
      })
      joint(torso,0,0,-.208,()=>{
        cord([[0,0,0],[.087,-.073,-.116],[.061,-.098,-.281],[-.041,-.098,-.364],[-.127,-.091,-.521]],.013,0xad7562)
      },(o,f)=>o.rotation.y=.34*sin(f.t*7+i))
      for(const s of both)joint(rat,0,.118,0,()=>{
        for(const k of both){
          const x=.081*k,z=k*s*.112
          taper([x,0,z],[x,-.081,z+.019],.036,.023,skin,0,6)
          oval(x,-.085,z+.052,.025,.021,.064,0xab7661,0,6)
        }
      },(o,f)=>{
        const a=f.p*(1.9+.07*i)+i*1.45
        o.position.z=s*.079*sin(a)*f.m;o.position.y=.112+.061*Math.max(0,s*cos(a))*f.m
      })
    }
  }
  function orderly(){
    const skin=0xa69783,gown=0x678280
    // Weight is on the knuckles, not knees. Wristbands and the coat's
    // hem follow the forearms and pelvis respectively.
    const spine=joint(body,0,.51,0,()=>{
      oval(0,.004,-.248,.211,.183,.266,gown)
      oval(0,.091,.183,.228,.196,.343,skin)
      oval(0,.04,.041,.175,.172,.274,gown)
      for(const s of both){
        oval(.208*s,.121,.293,.119,.135,.174,skin)
        for(let i=0;i<6;i++){
          const z=.293-.05*i
          cord([[.049*s,.253,z+.051],[.191*s,.171,z],[.229*s,.087,z-.053],[.139*s,-.034,z-.081]],.017,0xbab09c,0,7)
        }
        cord([[.19*s,.119,.394],[.243*s,-.157,.439],[0,-.274,.389]],.021,0xeae8d4)
      }
      box(0,-.334,.39,.137,.126,.029,0xe8e8d0)
      box(0,-.322,.414,.093,.022,.01,0xc53d2c)
      box(0,-.322,.414,.022,.093,.01,0xc53d2c)
      cord([[0,.12,.313],[0,.278,.391],[0,.347,.458]],.111,skin)
    },(o,f)=>o.rotation.set(.074*sin(f.p*2)*f.m,.145*sin(f.p)*f.m,.074*sin(f.p)))
    joint(spine,0,.339,.501,()=>{
      oval(0,0,0,.142,.195,.155,skin,0,18)
      oval(0,-.078,.087,.127,.131,.116,skin)
      taper([0,-.051,.181],[0,.038,.144],.028,.018,0xb8a086)
      for(let i=-1;i<=1;i++)cord([[-.142,.043+i*.036,0],[-.108,.011+i*.037,.125],[0,.009+i*.037,.163],[.111,.025+i*.039,.133],[.142,.039+i*.038,0]],.026,i===0?bone:0x98907b)
      for(const s of both){
        oval(.139*s,-.021,0,.027,.058,.037,0xb29d8b)
        cord([[.128*s,.008,.038],[.166*s,.007,.01],[.215*s,-.133,.001],[.229*s,-.274,-.077]],.023,creamColor)
      }
      oval(0,-.134,.173,.086,.05,.032,tar)
      teeth(-.103,.201,.076,5,-.036)
    },(o,f)=>{
      gaze(o,f,.227)
      o.rotation.z+=.229+.191*Math.tanh(6*sin(f.t*1.67))
      o.rotation.x=-.239+.087*sin(f.p)
    })
    for(const s of both){
      leg(body,[s*.217,.636,.315],[s*.329,.047,.508],[s,-.21,-.553],.383,.399,.082,skin,skin,s===1?0:PI,.269,.124,'hand')
      leg(body,[s*.15,.509,-.276],[s*.211,.071,-.429],[s,-.19,.581],.366,.376,.109,gown,skin,s===1?PI:0,.296,.141,'paw')
    }
  }
  function squid(){
    const skin=0x58324a,fire=0xf397b0,lure=0x4efbe9
    const bell=joint(body,0,1.442,0,()=>{
      oval(0,.384,-.075,.243,.498,.217,skin,0,17)
      oval(0,.041,0,.244,.228,.239,0x785460,0,16)
      for(let i=0;i<14;i++){
        const k=i*TAU/14,x=sin(k),z=cos(k)
        cord([[x*.172,.021,z*.159],[x*.263,.311,z*.221-.056],[x*.207,.678,z*.179-.078],[x*.01,.874,-.071]],.011,i%2?0x9b5672:fire,i%2?.07:.46)
      }
      for(const s of both){
        eye(s*.167,.039,.158,.082,lure)
        for(let i=0;i<6;i++)oval(s*.222,.151+i*.046,.073,.015,.016,.011,lure,.55,7)
      }
      claw([0,-.096,.129],[0,-.27,.177],.076,tar)
      cord([[0,.196,.183],[0,.432,.474],[.079,.212,.632],[0,.051,.641]],.013,0x927480)
      oval(0,.038,.636,.056,.081,.057,lure,1)
    },(o,f)=>{
      o.position.y=1.366+.11*sin(f.t*3.5)
      o.rotation.set(-.204-.284*f.m,f.look*.45,.075*sin(f.t*2))
    })
    for(const s of both)joint(bell,s*.103,.324,-.127,()=>{
      for(let i=0;i<9;i++){
        function edge(k){const a=k*.29;return [s*(.09+.252*sin(a)),.256-.239*cos(a),-.087*sin(3*a)]}
        sail(i%2?fire:skin,[0,0,0],edge(i),edge(i+1),[0,.448,-.081],.21)
      }
    },(o,f)=>o.rotation.y=s*(.31+.44*sin(f.t*6)))
    for(let i=0;i<10;i++){
      const a=TAU*i/10,x=cos(a),z=sin(a),l=(i%3===1?.397:.297)
      let seg=bell
      for(let j=0;j<3;j++){
        seg=joint(seg,j?0:x*.144,j?-l:-.1,j?0:z*.144,()=>{
          const r=.054-j*.013
          taper([0,.013,0],[0,-l,0],r,j===2?.003:r-.012,skin)
          for(let k=0;k<5;k++){
            const w=r*(1-.126*k)
            oval(x*w,-l*(.118+.179*k),z*w,w*.391,w*.45,w*.391,(i+k)%3?fire:lure,(i+k)%3?.128:.415,6)
          }
        },(o,f)=>{
          const cycle=a*2+f.t*3.966-j*.868
          const swing=(j===0?.436:.022)+.344*sin(cycle)
          o.rotation.set(-z*swing+.24*f.m-.34*f.run*z,.065*sin(cycle),x*swing)
        })
      }
    }
  }
  function runner(){
    const plumage=0x2b2c33,crest=0xf4ae36,neck=0x275767
    const breast=joint(body,0,.817,0,()=>{
      oval(0,.05,-.094,.273,.347,.404,plumage,0,16)
      oval(0,.016,.149,.221,.294,.235,0x594944)
      for(const s of both){
        oval(.192*s,.106,-.086,.121,.176,.281,ink)
        for(let j=0;j<15;j++){
          const a=.153-j*.024
          claw([s*(.236+.024*cos(j)),.127,a],[s*(.284+.044*sin(j*2.24)),-.125-.064*sin(j),a-.266],.053,j%3?plumage:0x49434a)
        }
        for(let j=0;j<5;j++)claw([s*.075,.098,-.249],[s*(.128+.056*cos(j)),-.119+.069*j,-.643+.035*sin(j)],.071,plumage)
      }
    },(o,f)=>o.rotation.set(.071*sin(2*f.p)*f.m,0,.051*sin(f.p)))
    const stem=joint(breast,0,.189,.127,()=>{
      cord([[0,-.057,0],[0,.126,.105],[0,.475,.061],[0,.611,.142]],.076,neck)
      for(let i=0;i<5;i++)oval(0,i*.034,.066,.138-.009*i,.087,.128,plumage,0,9)
      for(const s of both)cord([[.05*s,.55,.138],[.061*s,.44,.131],[.047*s,.33,.159]],.032,red)
    },(o,f)=>o.rotation.x=.24+.266*f.run+.094*sin(f.p*2)*f.m)
    const head=joint(stem,0,.623,.153,()=>{
      oval(0,0,0,.119,.151,.169,neck)
      oval(0,.131,-.004,.071,.166,.111,crest)
      for(const s of both){
        eye(s*.079,.041,.119,.026,amber)
        claw([s*.061,.131,.03],[s*.112,.137,-.247],.042,tar)
        for(let k=0;k<5;k++)claw([s*.021,.189+.014*k,.006],[s*.018,.105+.028*k,-.21+.017*k],.024,0x8f4029)
        cord([[.058*s,.117,.065],[.071*s,.251,.03],[.05*s,.296,-.051]],.009,ink)
      }
      taper([0,0,.116],[0,-.023,.318],.079,.018,0xba8442)
      claw([0,-.015,.312],[0,-.094,.328],.023,ink)
    },(o,f)=>{gaze(o,f);o.rotation.x-=.37+.221*f.run})
    joint(head,0,-.061,.107,()=>claw([0,0,0],[0,-.029,.192],.042,gold),(o,f)=>o.rotation.x=.09+.154*sin(f.t*7.41))
    for(const s of both)leg(body,[.128*s,.802,0],[.154*s,.042,0],[0,0,-1],.392,.513,.07,ink,0x9d6a39,s===1?0:PI,.376,.186,'bird')
  }
  function coil(){
    const hide=0x6d6c42,belly=0xcdaa76
    // Advance a continuous wave down the body. Each scale collar is angled
    // between adjacent centres. The hood rises as the tail coils inward.
    const links=[]
    for(let j=0;j<25;j++){
      const r=j<10?.113+.003*j:.139*(1-(j-10)/16)**.72
      const part=joint(body,0,0,0,()=>{
        taper([0,-.087,0],[0,.089,0],r*.996,r,hide,0,13)
        taper([0,-.011,0],[0,.013,0],r*1.027,r*1.027,j%3===1?bone:0x302d25,0,13)
        for(const s of both){
          oval(r*s*.776,.037,r*.512,r*.186,.033,r*.178,ink,0,6)
          oval(r*s*.47,-.042,r*.738,r*.166,.03,r*.17,0x947243,0,6)
        }
        oval(0,0,r*.77,r*.743,.089,r*.341,belly,0,8)
      })
      links.push(part)
    }
    const head=joint(body,0,1,.5,()=>{
      oval(0,.021,0,.167,.094,.245,hide,0,16)
      oval(0,-.034,.044,.145,.046,.204,belly)
      for(const s of both){
        eye(.117*s,.041,.131,.037,amber)
        oval(.05*s,.019,.232,.013,.008,.013,tar)
        // Ridged neck hood with conspicuous false eyespots.
        oval(.104*s,-.266,-.116,.193,.327,.082,hide)
        oval(.091*s,-.264,-.058,.152,.293,.05,belly)
        ring(.155*s,-.207,-.009,.064,.017,ink)
        for(let i=0;i<9;i++){
          const y=-.146-.047*i
          lineRib(s,y,i)
        }
        claw([.076*s,-.029,.184],[.081*s,-.097,.207],.026,bone)
      }
      function lineRib(s,y,i){taper([0,y,.01],[s*(.102+.134*sin(.341*i)),y+.009,-.043],.012,.004,0x775733)}
    })
    const mouth=joint(head,0,-.045,.037,()=>{
      oval(0,0,0,.135,.039,.184,0x84504a)
      oval(0,-.031,0,.137,.046,.19,belly)
    },(o,f)=>o.rotation.x=.1+.658*f.run+.074*sin(f.t*6.2))
    joint(mouth,0,.031,.131,()=>{
      for(const s of both)cord([[0,0,0],[0,.018,.093],[.024*s,.006,.168]],.005,0xb7393c)
    },(o,f)=>o.scale.z=.48+.44*sin(f.t*13.19))
    const path=Array.from({length:26},()=>new V()),n=new V()
    motions.push(f=>{
      const wave=f.p*1.4-f.t*1.48,rise=1.193-.15*f.run+.058*sin(f.t*3.29)
      const curl=(1-f.m)*(.5+.5*f.run)
      for(let i=0;i<path.length;i++){
        const a=i/9
        if(i<=9)path[i].set(.124*sin(wave+.382*i),rise*(1-a)+.135,.348-.372*sin(a*2.46)+.197*f.run*(1-a))
        else{
          const b=(i-9)/16,u=wave+3.438
          const sway=.331*(1-Math.exp(-b*9))*sin(u+b*6.83)
          path[i].set(.124*sin(u)+sway*(1-curl)+.287*sin(b*5.35)*curl,.139*(1-b)+.039,
            .115-b*1.526*(1-curl)+(.29*cos(b*5.35)-.29)*curl)
        }
      }
      for(let i=0;i<links.length;i++){
        const a=path[i],b=path[i+1],part=links[i]
        n.copy(a).sub(b);part.position.lerpVectors(a,b,.5)
        part.scale.y=n.length()/.151
        part.quaternion.setFromUnitVectors(up,n.normalize())
      }
      head.position.copy(path[0]);gaze(head,f,.04);head.rotation.y+=.094*sin(wave)
    })
  }
  body.name=creatures[theme][0]
  const build=[upright,wader,upright,mammal,shell,moth,mantis,upright,choir,upright,shell,mammal,orderly,squid,runner,coil]
  build[theme]()
  const f={t:0,p:0,m:0,look:0,run:0}
  function animate(age,stride,speed,look,isChasing,lean=0){
    const dt=Math.min(.12,Math.max(0,age-f.t))
    f.t=age;f.p=stride;f.look=look;f.lean=lean
    f.m+=(Math.min(1,speed/2.84)-f.m)*(1-Math.exp(-18*dt))
    f.run+=(Number(isChasing)-f.run)*(1-Math.exp(-7*dt))
    for(const update of motions)update(f)
  }
  animate(0,0,0,0,false)
  return {body,animate}
}
