// Wall-side sets. Local +Z faces the room, +Y is up.
// The builder receives geometry, paint and the fraction of self-lighting.
import * as T from './lib/three.js?v=6'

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
export function fixture(theme,type,put){
  const {box,line,rod,disc,ring,bend,digits}=tools(put)
  if(theme===1){
    if(type===0){
      // Pool ladder and black tile depth marker.
      for(const s of both){
        const x=s*.32
        bend([[x,.08,-.46],[x,.1,-.22],[x,.21,-.043],[x,1.45,-.043],[x,1.65,-.16],[x,1.68,-.37],[x,1.68,-.45]],.039,nickel,23)
        for(const h of [.081,1.68])disc(x,h,-.43,.077,.068,iron)
      }
      for(let j=0;j<5;j++){
        box(0,.24+j*.294,-.034,.659,.048,.114,nickel)
        box(0,.259+j*.294,-.02,.54,.016,.097,iron)
      }
      box(.804,1.27,-.44,.48,.372,.051,blue)
      digits('03',.804,1.27,-.401,.227,white)
    }else if(type===1){
      // The two lifebelts share one line.
      box(0,1.36,-.455,2.19,.119,.05,blue)
      for(const s of both){
        const x=s*.56
        ring(x,1.35,-.255,.351,.11,0xf35c17,26)
        ring(x,1.35,-.253,.503,.013,white,22)
        for(let i=0;i<4;i++){
          const r=Math.PI*(.25+.5*i)
          put(new T.TorusGeometry(.351,.115,8,4,.318).rotateZ(r-.159).translate(x,1.35,-.255),white)
        }
        box(x,1.81,-.341,.075,.212,.255,iron)
      }
      bend([[-.438,1.008,-.21],[-.36,.51,-.122],[0,.37,-.156],[.51,.538,-.18],[.65,.98,-.26]],.014,white)
    }else if(type===2){
      // Towel stand. Only one hook is still occupied.
      for(const y of [.59,1.08,1.59]){
        box(0,y,-.013,1.763,.069,.584,y>1?0x36676c:iron)
        for(let i=0;i<3;i++)for(let j=0;j<(i+1)%4;j++){
          const x=-.56+i*.56,yy=y+.09+j*.114
          box(x+.02*j,yy,-.026,.489,.11,.487,i===2?blue:white)
          box(x+.06,yy,.22,.039,.106,.009,i===2?white:blue)
        }
      }
      for(const s of both)for(const z of [-.279,.243])rod(s*.86,.84,z,1.68,.024,nickel)
    }else{
      // Locked two-part grille, blue mosaics inset into the jambs.
      box(0,1.159,-.435,2.25,2.31,.07,0x102c34)
      for(const s of both){
        for(let i=0;i<7;i++)rod(s*(.06+i*.15),1.125,-.236,2.23,.028,nickel)
        box(s*1.081,1.174,-.257,.128,2.346,.399,blue)
      }
      for(const y of [.16,.92,2.19,2.28])box(0,y,-.22,2.134,.066,.128,nickel)
      box(0,2.361,-.15,2.294,.103,.283,white)
      ring(0,1.151,-.168,.135,.023,iron)
      box(0,1.045,-.113,.245,.191,.123,brass)
      disc(0,1.042,-.046,.033,.022,tar)
    }
  }
  if(theme===2){
    if(type===0){
      // Number 404 keeps reappearing. A brass chain bars the threshold.
      box(0,1.126,-.425,1.29,2.252,.092,tar)
      box(0,1.095,-.36,1.074,2.17,.103,wood)
      for(const y of [.454,1.557]){
        box(0,y,-.3,.86,.691,.032,0x391c18)
        box(0,y,-.276,.787,.604,.026,0x7a4831)
      }
      for(const s of both){
        box(s*.599,1.129,-.314,.114,2.253,.184,wood)
        box(s*.646,1.129,-.214,.019,2.254,.022,brass)
      }
      box(0,2.263,-.297,1.363,.134,.215,wood)
      box(0,2.32,-.171,1.402,.032,.044,brass)
      box(0,1.718,-.247,.421,.192,.04,brass)
      digits('404',0,1.718,-.216,.133,wood)
      disc(0,1.491,-.252,.033,.044,brass)
      disc(0,1.491,-.225,.019,.018,tar)
      box(.395,.99,-.279,.101,.284,.058,brass)
      disc(.398,1.024,-.197,.027,.122,brass)
      box(.33,1.02,-.132,.187,.037,.039,brass)
      bend([[-.64,.82,-.201],[-.33,.681,-.11],[0,.649,-.08],[.34,.701,-.112],[.64,.82,-.195]],.014,brass)
      box(0,.012,-.113,1.098,.018,.728,0x693529)
      box(0,.024,-.113,.975,.013,.638,0x502021)
    }else if(type===1){
      // Brass luggage trolley with forgotten matched cases.
      for(const s of both)for(const z of [-.294,.284]){
        disc(.613*s,.094,z,.092,.056,tar)
        disc(.613*s,.094,z,.05,.066,iron)
        box(.613*s,.174,z,.041,.142,.032,brass)
      }
      box(0,.233,0,1.506,.093,.803,brass)
      box(0,.302,0,1.424,.063,.742,0x652528)
      for(const z of [-.277,.275])bend([[-.661,.313,z],[-.661,1.49,z],[-.592,1.8,z],[0,2.051,z],[.592,1.8,z],[.661,1.49,z],[.661,.313,z]],.028,brass,26)
      line([0,2.048,-.28],[0,2.048,.275],.045,brass)
      rod(0,2.11,0,.148,.058,brass)
      for(const [x,y,w,h,c] of [[-.146,.52,.929,.367,wood],[-.292,.848,.588,.28,0x795437],[.474,.696,.235,.722,0x365851]]){
        box(x,y,0,w,h,.559,c)
        for(const s of both){
          box(x+w*.316*s,y,0,.043,h+.003,.567,tar)
          box(x+w*.316*s,y,.292,.052,.051,.023,brass)
        }
        box(x,y+h/2+.029,0,.153,.036,.046,iron)
      }
    }else if(type===2){
      for(const s of both){
        for(const z of [-.31,.31])box(s*.883,.128,z,.096,.251,.092,wood)
        box(s*.983,.504,0,.209,.449,.88,0x53232b)
        box(s*.983,.733,0,.214,.042,.857,wood)
      }
      box(0,.318,0,2.073,.223,.843,0x4f2027)
      for(let i=-1;i<2;i++){
        box(i*.582,.505,.079,.572,.158,.686,0x903744)
        box(i*.582,.502,.426,.566,.014,.012,0xaf7356)
        box(i*.582,.853,-.343,.574,.705,.212,0x752633)
        for(let j=0;j<3;j++)for(let k=0;k<3;k++)disc(i*.582+(j-1)*.162,.683+k*.161,-.231,.018,.024,brass,6)
      }
      box(.45,.774,.094,.433,.409,.172,cream,0,.224)
    }else{
      // Antique mirror with two dim lamps.
      box(0,1.46,-.429,1.096,1.564,.093,wood)
      box(0,1.46,-.372,.997,1.471,.036,brass)
      box(0,1.46,-.338,.925,1.403,.04,0x263735)
      box(-.271,1.46,-.309,.121,1.39,.009,0x394e44)
      for(const s of both){
        const x=s*.807
        disc(x,1.49,-.406,.112,.118,brass)
        bend([[x,1.49,-.36],[x,1.472,-.161],[x,1.531,-.104],[x,1.71,-.104]],.027,brass)
        put(new T.CylinderGeometry(.115,.19,.323,12).translate(x,1.835,-.105),lamp,.63)
        for(const h of [1.68,1.99])rod(x,h,-.105,.015,h>1.7?.118:.19,brass)
        rod(x,1.297,-.156,.443,.004,brass)
      }
      box(0,.585,-.062,1.473,.11,.653,wood)
      for(const x of [-.586,.586])rod(x,.272,.07,.543,.043,wood)
    }
  }
  if(theme===3){
    if(type===0){
      // Bay ticket machine.
      box(0,.127,0,.902,.251,.719,iron)
      box(0,1,0,.746,1.681,.602,yellow)
      box(0,1.281,.308,.648,.891,.055,iron)
      box(0,1.53,.339,.472,.214,.038,tar)
      digits('000',0,1.533,.371,.136,lime,.92)
      for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)box(-.148+.064*i,1.281-.081*j,.356,.059,.055,.023,nickel)
      box(.147,1.211,.373,.202,.057,.097,tar)
      box(.147,1.199,.434,.141,.011,.063,white)
      disc(.15,.978,.368,.068,.062,red)
      box(0,1.83,0,.814,.121,.748,tar)
      box(0,1.878,.376,.685,.038,.018,lamp,.92)
      for(const s of both){
        rod(s*.72,.486,.09,.96,.097,yellow)
        for(let j=0;j<3;j++)rod(s*.72,.402+j*.198,.09,.1,.098,tar)
      }
    }else if(type===1){
      for(const s of both){
        box(.884*s,.084,0,.416,.159,.779,tar)
        box(.884*s,.578,0,.138,1.077,.172,iron)
        rod(.884*s,1.16,0,.137,.098,tar)
        rod(.884*s,1.33,0,.205,.087,0xff7322,9,.82)
      }
      for(const y of [.487,.961]){
        box(0,y,.161,2.284,.289,.135,yellow)
        for(let j=-4;j<=4;j++)box(.242*j,y,.238,.122,.263,.021,tar,0,-.638)
      }
    }else if(type===2){
      box(-.4,1.324,-.296,1.119,1.33,.335,red)
      box(-.4,1.324,-.122,.999,1.194,.036,tar)
      disc(-.4,1.324,-.109,.466,.051,red,20)
      for(let j=0;j<4;j++) ring(-.4,1.324,-.061,.177+j*.077,.041,cream,22)
      disc(-.4,1.324,.02,.149,.17,red,16)
      for(let j=0;j<3;j++)box(-.4,1.324,.071,.898,.051,.042,red,0,j*Math.PI/3)
      rod(.651,.771,-.171,1.54,.13,red)
      for(const h of [.113,.75,1.276])rod(.651,h,-.171,.095,.166,rust)
      disc(.651,1.164,.045,.116,.392,red)
      disc(.651,1.164,.242,.089,.049,iron)
      rod(.651,1.551,-.171,.083,.222,iron)
      box(-.4,2.06,-.25,.74,.114,.119,red,.43)
    }else{
      // One-way chevron and salt-bleached barrier.
      box(0,.329,0,2.293,.652,.384,0x8b908b)
      box(0,.164,0,2.332,.325,.694,0x767873)
      box(0,.559,.206,2.277,.073,.032,yellow)
      for(const x of [-.771,.771])rod(x,1.087,-.078,.906,.052,iron)
      box(0,1.606,0,2.216,.827,.171,yellow)
      for(let i=-1;i<=1;i++)for(const s of both)box(i*.653,1.606+s*.159,.106,.511,.137,.046,tar,0,s*-.744)
    }
  }
  if(theme===4){
    const valve=(x,y,z,r)=>{
      disc(x,y,z-.126,r*.363,.235,iron)
      ring(x,y,z,r,.028,red)
      for(let i=0;i<3;i++)box(x,y,z,r*2,.033,.031,red,0,Math.PI*i/3)
      disc(x,y,z,.051,.086,nickel,6)
    }
    const meter=(x,y,z,r)=>{
      disc(x,y,z,r,.105,iron,18)
      disc(x,y,z+.058,r*.862,.028,white,18,.14)
      for(let i=-3;i<=3;i++)box(x+.693*r*Math.sin(i*.713),y+.693*r*Math.cos(i*.713),z+.082,.011,r*.143,.01,tar,0,-i*.713)
      box(x-r*.115,y+r*.163,z+.091,.021,r*.975,.013,red,0,.64)
    }
    if(type===0){
      for(const s of both){
        rod(s*.867,1.251,-.189,2.5,.203,s>0?rust:0x417068,12)
        for(const h of [.251,1,2.184]){
          rod(s*.867,h,-.189,.106,.249,iron,12)
          for(let j=-1;j<=1;j++)rod(s*.867+j*.136,h,-.189+Math.sqrt(.223**2-(j*.136)**2),.151,.018,nickel,6)
        }
      }
      bend([[-.867,1.74,-.185],[-.36,1.74,-.185],[-.16,1.671,-.185],[-.04,1.112,-.185],[.122,.62,-.185],[.867,.62,-.185]],.128,0x926739,21)
      valve(-.054,1.17,.181,.301)
      valve(.867,1.731,.179,.214)
      meter(-.829,1.334,.076,.17)
    }else if(type===1){
      // Compressor and two inspection gauges.
      box(0,.149,0,2.239,.288,.866,iron)
      line([-.93,.63,0],[.903,.63,0],.352,0x526e69,18)
      for(const x of [-.866,-.248,.805])line([x-.044,.63,0],[x+.044,.63,0],.38,iron,16)
      for(const s of both){
        rod(s*.54,1.16,0,.49,.108,rust)
        meter(s*.54,1.391,.105,.243)
      }
      for(const x of [-.17,.161])bend([[x,.794,0],[x,1.645,0],[x,1.901,-.085],[x,1.955,-.421]],.052,brass)
      valve(.279,.641,.409,.19)
    }else if(type===2){
      for(const x of [-.696,0,.696]){
        rod(x,1.113,-.046,2.16,.31,x===0?0x395252:0x80745e,16)
        for(const h of [.123,1.691,2.127])rod(x,h,-.046,.129,.334,iron,16)
        rod(x,2.338,-.046,.345,.103,rust)
        meter(x,1.357,.28,.167)
        valve(x,.734,.39,.186)
        box(x,1.905,.27,.281,.092,.011,cream)
      }
    }else{
      for(let i=0;i<6;i++){
        const y=.167+i*.405
        line([-1.163,y,-.204],[1.163,y,-.204],.129,[rust,iron,0x46696b][i%3])
        for(const x of [-.816,.816])line([x-.047,y,-.204],[x+.047,y,-.204],.16,0x726550)
      }
      for(const x of [-.42,.42]){
        rod(x,1.248,.016,2.49,.08,0x944a28)
        for(let i=0;i<6;i++)rod(x,.167+i*.405,.016,.097,.104,iron)
      }
      valve(-.42,1.361,.292,.327)
      meter(.42,1.768,.226,.161)
    }
  }
  if(theme===5){
    if(type===0){
      box(0,1.181,-.403,2.196,2.354,.097,0x261d16)
      for(const x of [-1.063,0,1.063])box(x,1.204,-.068,.082,2.402,.766,wood)
      for(let i=0;i<=5;i++){
        const y=.093+i*.452
        box(0,y,-.064,2.218,.069,.783,wood)
        box(0,y,.333,2.201,.021,.02,brass)
        if(i===5)continue
        for(const s of both)for(let j=0;j<8;j++){
          const x=s*(.11+j*.121),h=.303+.09*Math.sin(i*19+j*6.98+s)**2
          if((i*13+j*3+s)%14===0)continue
          box(x,y+.036+h/2,-.027,.117,h,.597,[0x793934,0x696650,0x243c3f,0xa77343][(j+3*i+s+1)%4])
          // Labels are flush with the spine. Two quads replace two
          // closed boxes for every book in the stacks.
          put(new T.PlaneGeometry(.081,.068).translate(x,y+.102,.278),cream)
          put(new T.PlaneGeometry(.118,.012).translate(x,y+h-.038,.277),brass)
        }
      }
    }else if(type===1){
      box(0,1.096,-.03,1.705,2.184,.75,0x43473f)
      for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){
        const y=.208+j*.35,x=i*.558
        box(x,y,.367,.541,.323,.057,0x818479)
        box(x,y+.052,.399,.201,.074,.011,iron)
        box(x,y+.052,.407,.184,.061,.007,cream)
        box(x,y-.045,.426,.189,.038,.042,tar)
      }
      box(-.392,2.323,0,.662,.251,.618,0x9a714c)
      box(-.392,2.451,0,.683,.043,.635,0xbc925f)
    }else if(type===2){
      box(0,.809,-.018,2.257,.097,.901,wood)
      for(const x of [-.964,.964])box(x,.393,-.021,.126,.783,.771,iron)
      box(-.368,1.145,-.116,.735,.556,.582,0x988e74)
      box(-.368,1.185,.183,.645,.416,.046,tar)
      box(-.368,1.185,.223,.61,.372,.047,0x104536,.29)
      for(let i=0;i<9;i++)box(-.616+.042*(i%4),1.326-i*.03,.251,.059+.081*(i%4),.01,.006,lime,.68)
      box(-.313,.888,.307,.66,.066,.27,cream)
      for(let i=0;i<5;i++)box(-.313,.923,.221+i*.046,.611,.019,.031,iron)
      for(let i=0;i<11;i++)box(.711+Math.sin(i)*.061,.881+i*.056,-.03,.422,.054,.606,i%2?cream:white)
    }else{
      for(let i=0;i<3;i++)for(let j=0;j<[3,5,4][i];j++){
        const x=(i-1)*.741+.026*Math.sin(j*2),y=.249+j*.487
        box(x,y,0,.686,.473,.743,j%2?0xb99357:0x97714a)
        box(x,y+.197,0,.708,.071,.774,0x795534)
        box(x,y,.375,.091,.466,.011,0xcbaf73)
        box(x-.156,y+.049,.384,.179,.125,.015,j%2?cream:white)
        box(x-.156,y+.072,.395,.129,.018,.008,iron)
      }
    }
  }
}

// Parked sedan, nose at +Z. Hand-shaped sheet metal, recessed wheel wells,
// dust-darkened glazing, chrome windscreen surround and split tail lenses.
export function car(put){
  const {box,line,digits}=tools(put)
  const paint=0x824339, edge=0x995443,glass=0x233337,trim=0x858884
  function polygon(c,A,B,C,D){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(new Float32Array([...A,...B,...C,...C,...D,...A]),3))
    g.computeVertexNormals()
    put(g,c)
  }
  // Cross sections, expressed as longitudinal position, waist, roof, half-width.
  const belt=[[-2.127,.787,.783,.831],[-2.041,.825,.857,.882],[-1.021,.859,.893,.902],
    [1.075,.841,.875,.901],[1.976,.776,.804,.873],[2.135,.726,.747,.814]]
  for(const s of both){
    for(let i=1;i<belt.length;i++){
      const [z,y,h,w]=belt[i-1],[z2,y2,h2,w2]=belt[i]
      polygon(edge,[s*w,y,z],[s*(w-.083),h,z],[s*(w2-.083),h2,z2],[s*w2,y2,z2])
      polygon(paint,[s*(w-.083),h,z],[0,h+.012,z],[0,h2+.012,z2],[s*(w2-.083),h2,z2])
      polygon(paint,[s*w,y,z],[s*w2,y2,z2],[s*w2,.698,z2],[s*w,.698,z])
    }
    // Inner fenders hide the running gear. The outside follows the tire radius.
    box(.706*s,.486,0,.097,.466,4.207,tar)
    for(const p of [-1,1]){
      const z=1.372*p
      const x=.884*s
      for(let j=0;j<10;j++){
        const point=k=>[x,.287+.395*Math.sin(k*Math.PI/10),z+.395*Math.cos(k*Math.PI/10)]
        const a=point(j),b=point(j+1)
        polygon(paint,a,b,[x,.704,b[2]],[x,.704,a[2]])
        const lip=([,h,t])=>[x+s*.011,h,t]
        const outer=([,h,t])=>[x+s*.009,h+.061*(h-.287),t+.061*(t-z)]
        polygon(trim,lip(a),lip(b),outer(b),outer(a))
      }
      const hub=(from,to,r,c,n=12)=>line([from*s,.319,z],[to*s,.319,z],r,c,n)
      hub(.655,.862,.319,tar,16)
      hub(.86,.873,.216,iron)
      hub(.87,.886,.183,nickel)
      hub(.881,.896,.086,trim,8)
      hub(.895,.9,.043,iron,6)
      for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5
        put(new T.PlaneGeometry(.042,.045).rotateY(s*Math.PI/2).translate(s*.887,.319+.134*Math.sin(a),z+.134*Math.cos(a)),iron)
      }
      box(.863*s,.49,p*1.947,.06,.426,.365,paint)
      box(.896*s,.484,p*1.947,.019,.062,.366,tar)
      box(s*.867,.692,p*1.968,.069,.068,.144,p===1?0xe58920:red,.12)
    }
    box(s*.849,.478,0,.078,.468,1.958,paint)
    box(s*.885,.26,0,.027,.059,1.965,iron)
    box(s*.893,.48,0,.023,.071,1.965,tar)
    box(s*.907,.493,0,.009,.011,1.96,nickel)
    for(const z of [-.963,-.066,.944])box(s*.893,.547,z,.015,.593,.011,iron)
    for(const z of [-.813,.062]){
      box(s*.898,.705,z,.022,.067,.213,tar)
      box(s*.907,.722,z,.037,.029,.18,nickel)
    }
    // Slightly tapered cabin with pillar between doors and trim around glass.
    const A=[s*.815,.861,-1.194],B=[s*.671,1.375,-.688],C=[s*.671,1.365,.434],D=[s*.813,.854,1.041]
    polygon(glass,A,B,C,D)
    line(A,B,.061,paint,6);line(B,C,.033,nickel,6)
    line(C,D,.037,nickel,6);line(D,A,.034,trim,6)
    line([s*.814,.857,-.062],[s*.67,1.368,-.064],.045,tar,6)
    line([s*.817,.866,-.796],[s*.693,1.322,-.703],.018,iron,5)
    line([s*.809,.89,.702],[s*.949,.89,.71],.027,iron,5)
    box(s*.932,.928,.711,.176,.123,.119,paint)
    box(s*.932,.928,.648,.143,.088,.011,nickel)
    // Front lamps and tail treatment.
    box(s*.573,.623,2.14,.443,.181,.048,iron)
    for(const x of [.466,.676]){
      box(s*x,.63,2.17,.19,.129,.027,0xc7bf9d,.09)
      for(let j=-1;j<=1;j++)box(s*(x+j*.055),.63,2.185,.007,.12,.005,trim)
    }
    box(s*.716,.502,2.154,.151,.046,.025,0xff9b35,.09)
    box(s*.551,.64,-2.151,.486,.172,.033,red,.09)
    box(s*.724,.646,-2.171,.098,.089,.015,0xe57617,.09)
    box(s*.372,.645,-2.171,.093,.083,.015,white)
    for(const z of [-2.159,2.159])box(s*.591,.38,z,.094,.162,.094,tar)
  }
  polygon(glass,[-.814,.853,1.041],[.814,.853,1.041],[.671,1.365,.434],[-.671,1.365,.434])
  polygon(glass,[-.815,.861,-1.194],[-.671,1.375,-.688],[.671,1.375,-.688],[.815,.861,-1.194])
  for(const x of [-.625,.058]){
    line([x,.907,.996],[x+.519,.907,.996],.012,tar,6)
    line([x+.08,.867,1.055],[x+.298,.909,.999],.014,iron,6)
  }
  box(0,1.392,-.121,1.377,.071,1.208,paint)
  box(0,1.432,-.125,1.255,.017,1.077,edge)
  box(0,.428,0,1.443,.468,4.059,iron)
  for(const s of both){
    box(0,.526,s*2.061,1.678,.499,.144,paint)
    box(0,.377,s*2.135,1.782,.145,.152,tar)
    box(0,.418,s*2.143,1.787,.035,.153,nickel)
  }
  box(0,.608,2.141,.672,.211,.059,tar)
  for(let i=0;i<5;i++)box(0,.524+i*.042,2.175,.659,.012,.011,nickel)
  box(0,.628,-2.139,.453,.199,.051,tar)
  box(0,.631,-2.17,.386,.151,.018,cream)
  digits('0000',0,.632,-2.183,.096,tar)
  line([.51,.213,-1.742],[.51,.19,-2.198],.043,iron)
  line([.51,.19,-2.18],[.51,.19,-2.202],.032,tar)
}
