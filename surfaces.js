import {finishes} from './finishes.js?v=3'
export const building={value:0},passMirror={value:0},mirrorMap={value:null},waterline={value:0}
export const wake={value:new T.Vector3(0,0,21)},oldWake={value:new T.Vector3(0,0,21)},resolution={value:new T.Vector2()}
import * as T from './lib/three.js?v=3'
import {field,spill} from './light.js?v=3'
import {N,S} from './layout.mjs?v=3'
export const clock={value:0},torch={value:0},green={value:new T.Vector3()},weak={value:1},dip={value:1},palette={value:0}
const vertex=`
 varying vec3 v;
 varying vec2 st;
 #ifdef ITEMS
 attribute vec4 paint;
 varying vec4 base;
 varying vec3 norm;
 #endif
 void main(){
   v=(modelMatrix*vec4(position,1.)).xyz;st=uv;
   #ifdef ITEMS
   base=paint;norm=mat3(modelMatrix)*normal;
   #endif
   gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`
// Low-frequency ageing and fine paper fibres. Repeatable, mipmapped detail.
function grainMap(){
 let s=7931
 const n=256,bytes=new Uint8Array(n*n*4)
 for(let i=0;i<bytes.length;i++){
  s=(Math.imul(1664525,s)+1013904223)>>>0;bytes[i]=s>>>24
 }
 const tex=new T.DataTexture(bytes,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
 return tex
}
const noise=grainMap()
export function surface(mode,tex,maps=[]){
 const uniforms={building,passMirror,mirrorMap,waterline,wake,oldWake,resolution,clock,torch,green,weak,dip,palette,atlas:{value:tex},field:{value:field},spill:{value:spill},noiseMap:{value:noise},
   rug:{value:maps[3]},trim:{value:maps[2]},tiles:{value:maps[4]}}
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:vertex,
 defines:mode===4?{ITEMS:1,MODE:mode}:{MODE:mode},fragmentShader:`
 uniform float clock,torch,weak,dip,palette;
 uniform vec3 green;
 uniform sampler2D atlas,field,spill,noiseMap,rug,trim,tiles;
 varying vec3 v;
 varying vec2 st;
 #ifdef ITEMS
 varying vec4 base;
 varying vec3 norm;
 #endif
 vec2 mirrorUV(vec2 p){return abs(fract(.5*p)*2.-1.);}
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec4 lightAt(vec2 p){return texture2D(field,p/${(N*S).toFixed(2)}+.5);}
 ${finishes}
 void main(){
   if(passMirror>.5&&v.y<waterline+.002)discard;
   vec3 eye=(viewMatrix*vec4(v,1.)).xyz;
   float d=length(eye);
   vec3 c;
   float shine=1.;
   vec3 n=normalize(cross(dFdx(v),dFdy(v)));
   #if MODE == 5
      c=texture2D(atlas,st).rgb*(.41+lightAt(v.xz).r)+.038;
   #elif MODE < 3
    vec2 a=abs(v.xz);
    if(max(a.x,a.y)>12.82)discard;
    if(v.y>.015&&v.y<2.55&&((a.x>12.1&&a.y<1.05)||(a.y>12.05&&abs(v.x-2.8)<1.05)))discard;
    #if MODE == 0
      c=texture2D(atlas,st).rgb*1.19+vec3(.048,.038,.019);
    #elif MODE == 1
      c=vec3(.39,.34,.13);
    #else
      c=vec3(1.,.995,.86);shine=.0;
    #endif
    float patchAmount=1.-smoothstep(1.,8.,length(v.xz-vec2(3.,2.)));
    c*=1.-patchAmount*(1.-weak)*.8;
   #else
    vec4 irradiance=lightAt(v.xz+n.xz*.39);
    float fault=irradiance.b*(1.-weak);
    float light=.136+.99*sqrt(irradiance.r)*(1.-fault*.85);
    float high=.092+1.01*sqrt(irradiance.g)*(1.-fault);
    #if MODE == 4
      vec3 normal=normalize(norm);
      float diff=max(0.,dot(normal,normalize(vec3(.31,.89,.26))));
      float edge=pow(1.-abs(dot(normal,normalize(cameraPosition-v))),3.);
      c=base.rgb*(light*(.62+.46*diff)+.04)*vec3(1.,.93,.74)+vec3(edge*.12*light);
      vec3 halfDir=normalize(normalize(cameraPosition-v)+vec3(.18,1.,.33));
      float glint=pow(max(0.,dot(normal,halfDir)),22.);
      vec2 grain=texture2D(noiseMap,vec2(v.x+v.z,v.y)*.13).rg;
      c=c*(.935+.09*grain.r)+(.06+.07*grain.g)*glint*light;
      c*=.58+.42*smoothstep(.0,.34,v.y);
      c+=base.rgb*base.a*(.91+.09*sin(clock*22.+v.y*450.));
      if(base.a>.35)c+=vec3(.08*hash(vec2(floor(v.y*150.),floor(clock*18.))));
      if(building==1.)c*=vec3(.885,1.,1.2);
      if(building==3.)c*=vec3(.67,.76,.94);
      if(abs(base.a-.52)<.003){
        float roll=fract(clock*.37-v.y*1.67);
        c*=.83+.13*hash(floor(gl_FragCoord.xy)+floor(clock*20.))+.11*cos(v.y*750.);
        c+=.16*smoothstep(.91,1.,roll);
      }
    #else
      float kind=st.x;
      float height=max(st.y,2.7);
      float y=clamp(v.y/height,0.,1.);
      vec2 uv=abs(n.y)>.7?v.xz:vec2(v.x+v.z,v.y);
      float fibres=texture2D(noiseMap,uv*.86).r-.5;
      float grime=texture2D(noiseMap,uv*.019).g*.42+texture2D(noiseMap,uv*.005).b*.58;
      float stain=max(0.,grime-.56);
      vec2 local=mod(v.xz+1.4,2.8)-1.4;
      if(building>.5&&(kind<5.5||kind>8.5)){
        c=otherRoom(kind,v,n,uv,height,local,light,high,irradiance.a,eye);
        if(kind<.5&&building==1.)shine=.38;
      }else if(kind<.5){
        vec2 tap=vec2(.103,.68)+mirrorUV(uv/7.)*vec2(.394,.231);
        c=texture2D(rug,tap).rgb*vec3(1.48,1.47,1.38)+vec3(.046,.038,.02);
        float nap=texture2D(noiseMap,uv*.19).b-.5;
        c*=1.+fibres*.45+nap*.13-stain*.36;
        c*=light*(1.-.53*irradiance.a);
        c+=vec3(.076,.067,.029)*high*(1.-abs(eye.y/d));
      }else if(kind<1.5){
        vec2 cell=mod(uv+.35,.70)-.35;
        float border=max(abs(cell.x),abs(cell.y));
        float aa=min(.026,.44*max(fwidth(uv.x),fwidth(uv.y)));
        float line=smoothstep(.337-aa,.342+aa,border);
        vec2 coords=vec2(.355,.443)+cell*.047;
        c=texture2D(tiles,coords).rgb*1.27+vec3(.122,.101,.07);
        c*=.93+fibres*.17-stain*.45;
        c*=.95-.47*line+.11*sin(190.*border)*line;
        c*=(.46*light+.60*high+.10)*(1.-.35*irradiance.a);
        float spot=max(abs(local.x),abs(local.y));
        if(kind>1.05){
          float live=kind>1.15?weak:1.;
          vec3 bulb=vec3(1.,.99,.826)*(1.07-.14*pow(spot/.35,6.));
          bulb*=.986+.014*sin(local.x*117.);
          c=mix(c,bulb*live+.08*(1.-live),1.-smoothstep(.302-aa,.313+aa,spot));
          c+=vec3(.15,.136,.067)*live*exp(-dot(local,local)*1.8);
          shine=step(.33,spot);
        }
      }else if(kind>5.5){
        // Concrete stairwell, worn brass nosings and a warm guide strip.
        c=vec3(.29,.25,.19)*(.43+.21*grime+.15*fibres);
        if(kind>6.5)c=vec3(.89,.46,.09);
        if(kind>7.5){c=vec3(.016,.011,.004);shine=.0;}
      }else{
        float u=v.x+v.z;
        vec2 paper=vec2(.019,.535)+mirrorUV(vec2(u/1.82,v.y/2.4))*vec2(.136,.20);
        c=texture2D(atlas,paper).rgb*vec3(1.24,1.23,1.25);
        if(kind>2.5&&kind<3.5){
          c=texture2D(trim,vec2(.862,.794)+mirrorUV(vec2(v.y/2.12,u/1.28))*vec2(.103,.078)).rgb*1.24;
        }
        c*=1.016-.24*stain+.094*fibres;
        c*=1.-.13*stain*(1.-smoothstep(.14,1.05,v.y));
        float strip=abs(fract(u*1.9)-.5);
        c*=1.-.064*smoothstep(.49,.5,strip);
        // Stained trim, thin highlights, and dust trapped at the seams.
        if(v.y<.196){
          c=vec3(.395,.34,.14)*(.84+.15*grime);
          if(v.y>.136)c*=1.27;
          if(abs(v.y-.123)<.008||abs(v.y-.182)<.009)c*=.52;
          if(v.y<.028)c*=.55;
        }
        c*=.73+.27*smoothstep(.14,.58,v.y);
        c*=.66+.34*smoothstep(0.,.18,1.-y);
        c*=mix(light,high*1.16,smoothstep(.15,.94,y));
        c*=1.-.23*irradiance.a;
        if(kind>3.5&&kind<4.5){
          float seam=abs(mod(u+1.4,2.8)-1.4);
          c+=vec3(.38,.156,.021)*exp(-abs(1.4-seam)*9.);
          if(seam>1.38||v.y<.031)c+=vec3(.78,.4,.09);
          if(abs(seam-1.19)<.012)c*=.4;
        }
      }
      vec2 phosphor=texture2D(spill,(v.xz+n.xz*.32)/${(N*S).toFixed(2)}+.5).rg;
      float dy=v.y-phosphor.y*2.;
      c+=vec3(.046,.23,.21)*phosphor.x*(.96+.04*sin(clock*12.))/(1.+dy*dy*1.3);
    #endif
   #endif
   float beam=1.-smoothstep(.125,.36,length(normalize(eye).xy));
   c+=torch*beam*(.65*c+vec3(.385,.36,.28))*shine/(1.+.042*d*d);
   c+=vec3(.04,.48,.25)*exp(-1.15*distance(v,green));
   c*=mix(vec3(1.),vec3(.88,.967,1.13),palette);
   vec3 haze=building==1.?vec3(.46,.701,.752):building==3.?vec3(.071,.093,.118):building==4.?vec3(.22,.115,.056):vec3(.105,.093,.055);
   c=mix(c,haze,smoothstep(6.,building==1.?47.:40.,d));
   c=c*dip+vec3((hash(gl_FragCoord.xy+floor(clock*14.))-.5)*.019);
   gl_FragColor=vec4(c,1.);
 }`})
}
