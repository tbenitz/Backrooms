// Small, self-contained sights in the maze. All geometry is in metres relative
// to a wall. The game batches these primitives and supplies the room lighting.
import * as T from './lib/three.js?v=4'

export const names = [
  'Off the hook', 'Closed circuit', 'Waiting room', 'One item',
  'The drip', 'Dead letters', 'Time difference', 'Cold drinks'
]

const black=0x161414, iron=0x48453f, silver=0xb0ae98, enamel=0xebe6c9, red=0xa62312
const vector=point=>new T.Vector3(...point)

export function prop(type, put) {
  function emit(g,x,y,z,color,light=0){
    put(g.translate(x,y,z),color,light)
  }
  function box(x,y,z,w,h,d,color,light=0,angle=0){
    emit(new T.BoxGeometry(w,h,d).rotateZ(angle),x,y,z,color,light)
  }
  function globe(x,y,z,w,h,d,color,light=0){
    emit(new T.SphereGeometry(.5,10,7).scale(w,h,d),x,y,z,color,light)
  }
  function arm(a,b,r,color,segments=7,light=0){
    const delta=vector(b).sub(vector(a))
    const g=new T.CylinderGeometry(r,r,delta.length(),segments,1,false)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
    emit(g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,color,light)
  }
  function cord(points,r,color,segments=13,light=0){
    put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vector)),segments,r,5),color,light)
  }
  function disc(x,y,z,r,d,color,light=0,sides=12){
    arm([x,y,z-d/2],[x,y,z+d/2],r,color,sides,light)
  }
  function wheel(x,y,z){
    disc(x,y,z,.068,.04,black)
    disc(x,y,z,.039,.046,silver)
    disc(x,y,z,.014,.052,iron)
    box(x,y+.072,z,.038,.1,.018,iron)
  }

  if(type===0){
    // Coin-operated phone. The cable hangs in a low loop and the
    // receiver remains suspended above the carpet.
    box(0,1.31,-.36,.50,.85,.112,iron)
    box(0,1.31,-.235,.43,.78,.21,0x485751)
    box(.04,1.35,-.115,.295,.66,.04,silver)
    box(.04,1.59,-.088,.24,.082,.019,black)
    box(.04,1.59,-.073,.2,.048,.015,0xc0fcb7,.46)
    box(.04,1.585,-.06,.13,.006,.012,0x405e45)
    box(.04,1.36,-.084,.183,.222,.022,iron)
    for(let i=-1;i<2;i++)for(let j=0;j<4;j++){
      box(.04+.055*i,1.438-j*.052,-.064,.045,.042,.025,enamel)
      box(.04+.055*i,1.438-j*.052,-.05,.009,.014,.003,black)
    }
    box(.03,1.135,-.085,.18,.071,.021,black)
    box(.03,1.147,-.065,.15,.018,.04,silver)
    for(const y of [1.56,1.29])box(-.154,y,-.076,.094,.027,.111,black)
    cord([[-.13,.95,-.17],[-.17,.42,-.11],[.06,.33,-.01],[.16,.63,.015],[.32,.87,.08],[.47,.64,.08]],.013,black,32)
    arm([.47,.64,.08],[.535,.36,.12],.027,black,9)
    for(const [x,y,z] of [[.47,.64,.08],[.535,.36,.12]]){
      globe(x,y,z,.10,.104,.128,black)
      disc(x,y,z+.054,.044,.025,iron)
      disc(x,y,z+.068,.029,.006,black)
    }
    cord([[.03,1.73,-.37],[.03,2.15,-.37],[.19,2.24,-.37],[.82,2.24,-.37]],.015,iron)
  }

  if(type===1){
    // CRT security bank, each with a different raster failure.
    for(let i=0;i<9;i++){
      const x=(i%3-1)*.521,y=.23+Math.floor(i/3)*.436
      box(x,y,-.08,.517,.427,.52,[0x4b4b42,0x726f60,0x373631][i%3])
      box(x-.041,y,.187,.394,.353,.043,black)
      box(x-.041,y,.212,.352,.307,.026,i===4?0x1a2621:0x58847a,.3)
      box(x-.041,y,.227,.331,.284,.01,i===4?0x070b11:0xa2daca,.52)
      for(let j=0;j<4;j++)box(x-.041,y-.105+j*.065,.234,.33,.006,.004,0x223c34,.19)
      box(x-.041,y+Math.sin(i*19)*.101,.237,.33,.012,.004,0xe1fff8,.83)
      for(const dy of [.115,.031])disc(x+.196,y+dy,.2,.03,.047,black,0,8)
      box(x+.203,y-.099,.188,.026,.013,.016,0xe44e2d,.73)
    }
    for(const sign of [-1,1])arm([.02,1.32,-.14],[sign*.39,1.83+sign*.05,-.14],.006,silver)
    cord([[-.75,1.18,-.12],[-.79,.65,-.20],[-.79,.18,.16],[-.61,.048,.32],[-.24,.018,.36]],.011,black)
  }

  if(type===2){
    // Two columns of nesting cafeteria chairs.
    for(let i=0;i<4;i++){
      const a=1,x=i%2?.268:-.268,z=i<2?-.064:.022,y=i<2?.43:.505
      for(const j of [-1,1]){
        for(const k of [-1,1]){
          arm([x+j*.183,y,z+k*.174],[x+j*.221,y-a*.416,z+k*.204],.015,silver)
          box(x+j*.221,y-a*.416,z+k*.204,.035,.027,.035,black)
        }
        arm([x+j*.183,y,z-a*.174],[x+j*.183,y+a*.414,z-a*.223],.015,silver)
      }
      box(x,y,z,.456,.069,.433,i===1?0x745034:red)
      box(x,y-.027*a,z,.421,.046,.405,iron)
      box(x,y+a*.337,z-a*.22,.46,.197,.05,i===1?0x745034:red)
    }
    box(-.60,.002,.15,.24,.003,.316,enamel)
  }

  if(type===3){
    // Chrome cart with a single tethered balloon.
    for(const z of [-.26,.26]){
      for(const x of [-.33,.35])wheel(x,.069,z)
      arm([-.52,.188,z],[.419,.188,z],.021,iron)
      arm([-.374,.18,z],[-.60,.96,z],.025,silver)
      arm([-.464,.41,z],[.414,.41,z],.014,silver)
      arm([-.556,.845,z],[.484,.845,z],.022,silver)
      for(let i=0;i<11;i++)arm([-.464+i*.0878,.41,z],[-.556+i*.104,.845,z],.008,silver,5)
      for(let i=1;i<=3;i++)arm([-.464-i*.023,.41+i*.109,z],[.414+i*.0175,.41+i*.109,z],.008,silver,5)
    }
    for(const [x,y] of [[-.464,.41],[.414,.41],[-.556,.845],[.484,.845],[-.374,.18],[.419,.18]]){
      arm([x,y,-.26],[x,y,.26],.018,silver)
    }
    for(let i=0;i<5;i++)arm([.414,.41,-.2+i*.10],[.484,.845,-.2+i*.10],.008,silver,5)
    box(-.025,.41,0,.89,.016,.504,iron)
    arm([-.6,.96,-.28],[-.6,.96,.28],.034,red)
    cord([[.21,.845,.26],[.25,1.21,.14],[.196,1.59,.071],[.26,1.89,.069]],.003,enamel)
    globe(.26,2.14,.069,.429,.54,.429,red)
    globe(.132,2.27,.203,.042,.088,.03,0xffb2a2,.24)
    box(.26,1.866,.069,.034,.033,.034,red)
  }

  if(type===4){
    // Disconnected basin, tarnished supply lines and a long falling thread.
    const y=.82
    arm([0,y-.04,-.02],[0,y-.48,-.02],.057,iron)
    cord([[0,y-.47,-.02],[0,y-.6,.021],[.05,y-.67,.03],[.15,y-.619,.025],[.15,y-.49,-.36]],.044,silver)
    box(0,y,-.043,.721,.171,.594,enamel)
    box(0,y+.102,-.015,.641,.048,.468,0x787b68)
    box(0,y+.11,-.015,.569,.042,.406,0x303836)
    for(const x of [-.341,.341])box(x,y+.118,-.032,.064,.087,.623,enamel)
    box(0,y+.118,.248,.674,.087,.075,enamel)
    box(0,y+.118,-.311,.674,.09,.145,enamel)
    box(0,y+.206,-.382,.721,.245,.068,enamel)
    for(const s of [-1,1]){
      arm([s*.211,y+.151,-.29],[s*.211,y+.228,-.29],.036,silver)
      box(s*.211,y+.23,-.29,.117,.028,.038,s===1?0x316f7c:red)
      arm([s*.216,y-.08,-.282],[s*.216,y-.38,-.282],.017,iron)
    }
    cord([[0,y+.151,-.28],[0,y+.33,-.266],[0,y+.36,-.096],[0,y+.297,-.08]],.023,silver)
    arm([0,y+.284,-.08],[0,y+.132,-.08],.005,0xa9c9bf,5,.11)
    for(const d of [-1,1]){
      arm([d*.274,y-.065,-.354],[d*.274,y-.33,-.354],.021,silver)
      arm([d*.274,y-.33,-.354],[d*.274,y-.065,.17],.017,silver)
    }
    for(const [x,z,w,d] of [[.024,.24,.62,.314],[-.166,.15,.67,.213],[.352,.216,.55,.17]]){
      globe(x,.006,z,w,.01,d,0x322717)
    }
  }

  if(type===5){
    // Drawers wedged open. Mail pours out of the upper cabinet.
    for(let i=0;i<2;i++){
      const x=i?.29:-.29,h=i?1.383:1.807
      box(x,h/2,-.147,.568,h,.54,i?0x585c4f:0x807965)
      for(let j=0;j<(i?3:4);j++){
        const y=.254+j*.432,z=[.13,.304,.13,.392,.34,.13,.17][j+i*4]
        box(x,y,.12,.525,.40,.024,black)
        box(x,y,(z+.12)/2,.483,.31,z-.112,iron)
        box(x,y,z,.527,.407,.021,i?0x797c70:0x989384)
        box(x,y+.094,z+.013,.199,.072,.01,iron)
        box(x,y+.094,z+.02,.163,.047,.007,enamel)
        box(x,y-.003,z+.017,.161,.035,.021,black)
        if(z>.25)for(let k=0;k<5;k++)box(x,y+.17+.017*Math.sin(k),.16+k*.023,.397,.081,.015,k%2?0xb38548:enamel)
      }
    }
    for(let i=0;i<8;i++)box(.325+.053*Math.sin(i*2),1.398+i*.026,-.099,.38,.025,.294,i%2?0xbc8e5a:enamel)
    for(let i=0;i<5;i++)put(new T.BoxGeometry(.199,.003,.268).rotateY(i*2).translate(Math.cos(i)*.652,.004+i*.003,i*.062),enamel)
  }

  if(type===6){
    // No two clocks agree.
    for(let i=0;i<6;i++){
      const x=(i%3-1)*.511,y=i>=3?1.361:1.923
      disc(x,y,-.351,.232,.128,i===4?red:0x332824,0,18)
      disc(x,y,-.28,.212,.031,enamel,.07,18)
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        box(x+.183*Math.cos(a),y+.183*Math.sin(a),-.261,.032,.01,.005,black,0,a)
      }
      for(let j=0;j<3;j++){
        const a=i*2.71+j*(.8+.611*i),r=[.05,.081,.092][j]
        box(x+r*Math.cos(a),y+r*Math.sin(a),-.25+j*.007,r*2,.016-j*.005,.005,j===2?red:black,0,a)
      }
    }
    cord([[-.51,1.18,-.385],[-.51,.76,-.365],[0,.65,-.384],[.51,.76,-.365],[.51,1.18,-.385]],.008,black,19)
  }

  if(type===7){
    // An aging bottle vendor. Only one shelf is left lit.
    box(0,.984,-.084,.99,1.965,.645,0x652217)
    box(0,1,.234,.939,1.901,.113,red)
    box(-.112,1.06,.296,.675,1.12,.019,black)
    box(-.112,1.06,.307,.635,1.075,.006,0x243839,.12)
    for(let j=0;j<4;j++){
      const y=.563+j*.261
      box(-.112,y,.334,.637,.048,.071,iron)
      for(let i=0;i<4;i++){
        if((i+j*2)%5===1)continue
        const x=-.34+i*.146
        arm([x,y+.033,.35],[x,y+.202,.35],.052,j===2?0x91c9ba:0x394d46,8,j===2?.5:0)
        arm([x,y+.083,.35],[x,y+.161,.35],.054,i%2?red:0xcabd87,8)
      }
    }
    box(0,1.78,.301,.89,.203,.021,0xe4e3bb,.38)
    for(let i=0;i<8;i++)box(-.29+i*.08,1.78,.321,.044,.105,.014,red,0,-.24)
    box(.348,1.207,.304,.166,.647,.026,iron)
    box(.348,1.414,.327,.128,.078,.022,0x9af3a4,.65)
    for(let j=0;j<4;j++)box(.348,1.262-j*.086,.33,.084,.048,.028,enamel)
    box(-.043,.267,.306,.672,.235,.04,black)
    box(-.043,.31,.337,.628,.111,.031,iron)
  }
}
