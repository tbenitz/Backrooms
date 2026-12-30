// Shared material functions for the five buildings beyond the original GLB.
// The reflected camera is rendered into a separate, lower-resolution target.
export const finishes=`
 uniform float building,passMirror,waterline;
 uniform vec3 wake,oldWake;
 uniform sampler2D mirrorMap;
 uniform vec2 resolution;
 float grain(vec2 p){return texture2D(noiseMap,p/256.).r;}
 float rough(vec2 p){return grain(p*.8)*.38+grain(p*2.7)*.29+grain(p*8.1)*.19+grain(p*26.1)*.14;}
 float seam2(vec2 p,float w){
  vec2 f=abs(fract(p)-.5);
  vec2 aa=max(fwidth(p),vec2(.001));
  vec2 grid=1.-smoothstep(vec2(w)-.5*aa,vec2(w)+.5*aa,.5-f);
  return max(grid.x,grid.y);
 }
 float tile(vec2 coord,float scale){
   vec2 u=coord*scale;
   float m=seam2(u,.027);
   float salt=hash(floor(u))-.5;
   return 1.-.26*m+.08*salt;
 }
 float ripples(vec2 coord,vec3 source){
   float radius=length(coord-source.xy),delta=radius-source.z*1.72;
   return exp(-delta*delta*2.9-source.z*1.9)*sin(27.*delta);
 }
 float lattice(vec2 p){
   p+=vec2(.51*cos(.7*clock+p.y*2.7)+.08*cos(p.x*12.),.49*sin(.54*clock+p.x*2.1));
   vec2 s=sin(7.*p+vec2(clock*.5,-clock*.6));
   return pow(1.-.48*abs(s.x+s.y),7.);
 }
 vec3 lagoon(vec3 p,vec3 eye,float light,float ao){
   vec2 coord=p.xz;
   vec3 look=normalize(cameraPosition-p);
   float t=clock;
   float rings=ripples(coord,wake)+ripples(coord,oldWake);
   vec2 small=texture2D(noiseMap,coord*.035+vec2(.003,.009)*t).rg-.5;
   vec2 ebb=vec2(sin(dot(coord,vec2(3.1,1.7))+t*.89)+.6*sin(dot(coord,vec2(7.3,-2.7))-.84*t),
         cos(dot(coord,vec2(1.1,4.6))-t*1.1)+.56*cos(dot(coord,vec2(3.7,8.4))+.94*t));
   vec2 wave=ebb*.019+.023*small+vec2(.064,.095)*rings;
   vec3 wet=normalize(vec3(wave.x,1.,wave.y));
   float facing=max(0.,dot(look,wet));
   float fres=.145+.82*pow(1.-facing,3.);
   vec2 screen=gl_FragCoord.xy/resolution;
   vec2 duv=wave*(vec2(.28,.58)-.15*facing);
   vec3 reflected=texture2D(mirrorMap,clamp(vec2(screen.x,1.-screen.y)+duv,.001,.999)).rgb;
   vec3 path=refract(-look,wet,.7502);
   vec2 bed=coord+path.xz*(.32/max(.42,-path.y))+wave*.67;
   float depth=tile(bed,5.);
   float line=1.-smoothstep(.077,.098,abs(mod(bed.x+2.8,5.6)-2.8));
   vec3 caustics=vec3(.18,.45,.47)*lattice(bed*.83);
   vec3 water=(mix(vec3(.27,.81,.82),vec3(.035,.31,.48),line)+caustics)*depth;
   water=mix(water,vec3(.012,.39,.49),.18+.29*(1.-facing));
   water*=mix(.24,1.06,light)*(1.-.55*ao);
   return mix(water,reflected*vec3(.92,.99,1.),fres)+vec3(.07,.09,.10)*max(0.,rings)+.23*pow(max(0.,max(reflected.r,reflected.g)-.55)*2.,4.);
 }
 vec3 otherRoom(float kind,vec3 v,vec3 n,vec2 uv,float h,vec2 local,float lum,float high,float ao,vec3 eye){
   bool floorFace=kind<.5,roof=kind>.5&&kind<1.5;
   float low=rough(uv),grit=(texture2D(noiseMap,uv*.56).r-.5);
   float age=.68+.43*low+.132*grit;
   float vertical=clamp(v.y/h,0.,1.);
   float energy=roof?high:floorFace?lum:mix(lum,high,vertical);
   float occ=1.-ao*(floorFace?.57:.29);
   if(!floorFace&&!roof)occ*=.7+.30*smoothstep(.01,.64,min(v.y,h-v.y));
   float y=v.y;
   float width=abs(local.x);
   float l=abs(local.y);
   float live=kind>1.15?weak:1.;
   float lamp=0.;
   vec3 bulb=vec3(1.,.94,.72),paint=vec3(.5);
   if(building<1.5){
     if(floorFace)return lagoon(v,eye,lum,ao);
     vec2 p=uv;
     if(!roof&&abs(n.y)<.8)p=vec2(abs(n.x)>.65?v.z:v.x,y);
     float pattern=tile(p,roof?2.5:5.);
     paint=mix(vec3(.62,.78,.84),vec3(1.,1.,.98),.31+.65*energy)*pattern;
     if(!roof){
       if((y>.4&&y<.599)||(y>2.8&&y<2.999))paint=vec3(.085,.415,.52)*pattern;
       if(y>3.01&&y<3.199)paint=vec3(.33,.72,.75)*pattern;
       float rebound=exp(-max(0.,y-.23)*.91);
       paint=mix(paint,vec3(.23,.75,.79)*pattern,.43*rebound);
       paint+=vec3(.12,.28,.27)*rebound*lattice(p);
       paint+=vec3(.166,.2,.19)*pow(max(0.,dot(n,normalize(normalize(cameraPosition-v)+vec3(.2,.48,-.21)))),32.);
     }
     energy=.183+.99*energy;
     if(roof&&kind>1.05){
       float d=max(width,l);
       lamp=(1.-smoothstep(.83,.86,d))*(width<.026||l<.026?.37:1.)+.22*exp(-d*d);
       bulb=vec3(.91,1.,1.13);
     }
   }else if(building<2.5){
     // Faded floral wallcovering, oak dado, inlaid brass, and patterned wool.
     if(floorFace){
       vec2 p=uv*3.14;
       float vine=abs(sin(p.x)*sin(p.y)+.14*cos(4.*p.x)*cos(4.*p.y));
       paint=mix(vec3(.42,.079,.063),vec3(.71,.385,.156),(1.-smoothstep(.04,.095,abs(vine-.57))));
       float rim=max(width,l);
       if(rim>1.204)paint=mix(vec3(.155,.071,.057),vec3(.905,.631,.307),float(abs(rim-1.24)<.021||abs(rim-1.36)<.015));
       paint*=.96+grit*.32;
     }else if(roof){
       paint=mix(vec3(.87,.75,.54),vec3(.27,.135,.055),smoothstep(1.26,1.31,max(width,l)));
       if(kind>1.05)lamp=(1.-smoothstep(.14,.17,length(local)))+.38*exp(-dot(local,local)*3.);
     }else{
       vec2 p=vec2(uv.x*19.,uv.y*13.);
       float flower=abs(sin(p.x)+.72*cos(p.y)+.21*cos(p.x*3.)*sin(p.y*2.));
       paint=mix(vec3(.57,.356,.199),vec3(.87,.677,.419),.48+.52*smoothstep(.14,.28,flower));
       float panel=abs(fract(uv.x*1.59)-.5);
       if(y<1.02||y>h-.22){
         paint=vec3(.34,.151,.079)*(.69+.46*grain(uv*vec2(53.,3.)));
         if(y<.16||y>.90&&y<1.01||panel>.406)paint*=1.44;
         if(abs(y-.96)<.022||abs(y-h+.16)<.01)paint=vec3(.86,.59,.24);
       }
       // Damp wallpaper peels at the edges of spreading stains.
       float leak=rough(uv*vec2(2.,.72))+.14*low+.07*grit;
       float damage=smoothstep(.713,.738,leak);
       paint*=1.-.5*smoothstep(.57,.79,leak);
       if(y>1.02)paint=mix(paint,vec3(.34,.285,.193)*(.65+.33*low+.41*grit),damage);
     }
     energy=.09+.93*energy;
     paint*=vec3(1.13,.95,.84);bulb=vec3(1.19,.84,.43);
   }else if(building<3.5){
     float concrete=.37+.18*grit+.22*low-.105*seam2(uv*vec2(.36,.65),.01);
     paint=vec3(.81,.89,.91)*concrete;
     if(floorFace){
       float bay=abs(mod(uv.x+5.6,11.2)-5.6);
       float paintLine=bay>3.35&&abs(l-1.34)<.055||abs(bay-3.41)<.049?1.:0.;
       if(width<.064&&l<.72&&bay<1.)paintLine=1.;
       paint=mix(paint*.70,vec3(.94,.77,.43),paintLine*(.45+.55*low));
       float wet=smoothstep(.49,.69,low)*.62+.082;
       vec2 screen=gl_FragCoord.xy/resolution;
       vec3 reflection=texture2D(mirrorMap,vec2(screen.x,1.-screen.y)+.006*vec2(grit,low-.5)).rgb;
       return mix(paint*occ*energy*.67,reflection,wet*.68);
     }else if(roof){
       if(kind>1.05)lamp=(1.-smoothstep(.078,.091,width))*(1.-smoothstep(.85,.88,l))+.16*exp(-12.*width*width-2.*l*l);
       bulb=vec3(.91,.97,1.06);
     }else{
       if(y<.26)paint*=.28;
       if(y>1.01&&y<1.53){
         paint=vec3(.85,.485,.061);
         if(y<1.22&&fract((uv.x-y)*2.)>.49)paint*=.11;
       }
     }
     energy=.042+pow(max(energy,0.),1.63)*.73;
   }else if(building<4.5){
     if(floorFace){
       paint=vec3(.31,.33,.31)*(1.-.57*seam2(uv*vec2(13.,4.),.12));
       if(width>1.28)paint=vec3(.72,.425,.115);
     }else if(roof){
       paint=vec3(.21,.175,.16)*(1.-.65*seam2(uv*vec2(4.,.3),.102));
       if(kind>1.05)lamp=1.-smoothstep(.143,.17,length(local))+.19*exp(-dot(local,local)*4.);
     }else{
       vec2 p=uv*vec2(2.4,5.2);p.x+=mod(floor(p.y),2.)*.5;
       paint=mix(vec3(.66,.235,.104)*(.61+.5*hash(floor(p))),vec3(.42,.36,.295),seam2(p,.044));
       if(y<.58)paint=vec3(.29,.29,.255);
     }
     paint*=vec3(1.2,.86,.65);bulb=vec3(1.22,.56,.13);
   }else{
     vec2 p=uv*(floorFace?vec2(4.,.72):vec2(1.64,.37));
     if(floorFace)p.y+=.5*mod(floor(p.x),3.);
     float wood=(.68+.34*hash(floor(p))+.31*grain(uv*vec2(83.,3.)))*(1.-seam2(p,.021)*.68);
     paint=(floorFace?vec3(.53,.25,.095):vec3(.35,.173,.094))*wood;
     if(roof){
       paint=vec3(.41,.48,.36)*wood;
       if(kind>1.05)lamp=1.-smoothstep(.08,.116,l+.11*width)*smoothstep(.0,.08,l)+.15*exp(-l*l*6.);
     }else if(!floorFace&&mod(y,.62)<.035)paint=vec3(.71,.44,.17);
     bulb=vec3(.72,1.,.71);
   }
   if(kind>8.5){
     paint=kind<9.5?vec3(.28,.24,.195):kind<10.5?vec3(.68,.212,.095):kind<11.5?vec3(.78,.52,.21):vec3(1.,.79,.45);
     if(building==3.&&kind<9.5)paint=vec3(.31,.35,.36);
     if(kind>11.5)lamp=1.47;
     if(kind>12.5){
       lamp=0.;paint=vec3(.94,.84,.67)*(.94-.46*step(.59,grain(uv*vec2(16.,132.))));
     }
   }
   vec3 result=paint*age*energy*occ;
   result+=bulb*lamp*live;
   if(kind>3.5&&kind<4.5){
     float seam=1.40-abs(mod(uv.x+1.4,2.8)-1.4);
     result+=vec3(.74,.34,.066)*(exp(-seam*13.)+float(seam<.018||y<.042));
   }
   return result;
 }
`
