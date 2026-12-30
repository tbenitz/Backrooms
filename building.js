// Measurements are in metres. The coordinates of the original diffuse
// photographs are folded to stay inside their 512px square at all distances.
export const extraFinish=`
 uniform sampler2D sheet,letters;
 vec3 samplePhoto(float key,vec2 p){
   vec2 corner=vec2(mod(key,4.),floor(key*.25));
   vec2 st=corner*.25+.003+.244*mirrorUV(p);
   return texture2D(sheet,st).rgb;
 }
 vec3 addition(float kind,vec3 v,vec3 n,vec2 uv,float h,vec2 local,float low,float high,float occ,vec3 eye){
   float b=building,y=v.y;
   bool ground=kind<.5,ceiling=kind>.5&&kind<1.5;
   vec2 a=abs(local);
   float live=kind>1.15?weak:1.;
   float wear=rough(uv);
   float energy=ceiling?high:ground?low:mix(low,high,clamp(v.y/h,.0,1.));
   float occlusion=(1.-occ*(ground?.55:.21));
   if(!ground&&!ceiling)occlusion*=.68+.32*smoothstep(.0,.43,min(y,h-y));
   float lamp=0.;
   vec3 glow=vec3(1.,.978,.851),wall=vec3(.65,.62,.51);
   if(b==6.){
     wall=ground?samplePhoto(0.,uv*.47)*vec3(1.49,1.49,1.28):
       samplePhoto(4.,uv*.39)*(ceiling?vec3(1.22,1.23,1.16):vec3(1.35,1.204,.746));
     if(!ground&&!ceiling&&y<.154)wall=vec3(.22,.235,.194);
     if(ceiling)wall*=1.-.38*seam2(uv*vec2(1.42857,.71429),.02);
     if(ceiling&&kind>1.05){
       lamp=(1.-smoothstep(.105,.132,abs(a.x-.159)))*(1.-smoothstep(.53,.61,a.y));
       lamp+=.18*exp(-dot(a,a)*3.);
     }
   }else if(b==7.){
     wall=samplePhoto(1.,uv*.38)*vec3(2.04,1.78,1.58);
     if(ground){
       wall=samplePhoto(2.,uv*.51)*vec3(1.18,1.26,1.35);
       if(abs(v.x)<1.34)wall=samplePhoto(0.,uv*.5)*vec3(.79,1.24,1.72);
       if(abs(abs(v.x)-1.273)<.025)wall=vec3(.97,.689,.298);
     }else if(ceiling){
       wall*=.68;
       if(kind>1.05)lamp=1.-smoothstep(.158,.172,length(a))+.39*exp(-dot(a,a)*2.);
     }else if(abs(y-.87)<.014||abs(y-2.19)<.017)wall=vec3(.95,.687,.392);
     glow=vec3(1.22,.876,.502);
   }else if(b==8.){
     if(ground){
       wall=samplePhoto(2.,uv*.41)*vec3(1.055,1.245,1.45)*(1.-.29*seam2(uv*1.42857,.008));
       if(a.x>1.31&&a.y<.61)wall=vec3(.903,.603,.102);
     }else if(ceiling)wall=samplePhoto(6.,uv*.3)*.37;
     else{
       wall=vec3(.922,.947,.882)*tile(uv*vec2(.62,1.),4.5);
       if(abs(y-1.46)<.221)wall*=vec3(.153,.468,.638);
       if(y<.24)wall*=.247;
     }
     glow=vec3(.77,.949,1.12);
     if(ceiling&&kind>1.05)lamp=(1.-smoothstep(.086,.1,a.x))*(1.-smoothstep(1.15,1.19,a.y));
   }else if(b==9.){
     if(ground)wall=samplePhoto(5.,uv*.43)*vec3(1.093,1.135,1.04);
     else{
       wall=vec3(.843,.782,.612)*tile(uv,3.22);
       if(y<1.35||abs(y-2.19)<.155)wall*=vec3(.29,.91,.982);
       if(abs(y-1.29)<.029)wall=vec3(.897,.245,.107);
       if(ceiling)wall=samplePhoto(4.,uv*.37)*1.23;
     }
     if(ceiling&&kind>1.05)lamp=1.-smoothstep(.315,.332,length(a));
   }else if(b==10.){
     if(ground){
       wall=samplePhoto(7.,uv*.438);
       wall*=.93+.18*cos(v.x*.5+v.z*.5)-.21*seam2(uv*.355,.043);
     }else if(y<1.18)wall=samplePhoto(10.,uv*.325);
     else{
       vec2 p=uv*vec2(.71429,.35714);
       float iron=seam2(p,.027);
       wall=mix(vec3(.207,.46,.301),vec3(.822,.961,.837),smoothstep(.32,.71,wear));
       wall=mix(wall,vec3(.101,.16,.141),iron);
       if(ceiling)lamp=(.23+.44*wear)*(1.-iron);
     }
     energy=.234+.773*energy;glow=vec3(.81,1.,.931);
   }else if(b==11.){
     wall=ground?samplePhoto(3.,uv*.32)*1.45:samplePhoto(6.,uv*vec2(.42,.182));
     if(!ground)wall*=1.-.39*seam2(uv*vec2(.354,.4),.008);
     else if(a.x>1.33)wall=vec3(.896,.693,.215);
     if(ceiling&&kind>1.05)lamp=1.-smoothstep(.19,.211,length(a));
     wall*=vec3(.631,.86,1.048);glow=vec3(.625,.918,1.161);
   }else if(b==12.){
     if(ground){
       wall=samplePhoto(2.,uv*.48)*vec3(1.34,1.67,1.87);
       if(a.x>1.17)wall*=vec3(.31,.682,.62);
     }else{
       wall=samplePhoto(4.,uv*.32)*vec3(1.25,1.38,1.41);
       if(ceiling)wall*=1.-.41*seam2(uv*1.42857,.015);
       if(y<1.367)wall*=vec3(.519,.799,.731);
       if(abs(y-1.027)<.060||y<.136)wall=vec3(.168,.28,.25);
     }
     glow=vec3(.774,1.,.953);
     if(ceiling&&kind>1.05)lamp=1.-smoothstep(.31,.34,max(a.x,a.y*.53));
   }else if(b==13.){
     if(ground)wall=samplePhoto(11.,uv*.64)*vec3(.84,.82,.78);
     else if(ceiling)wall=vec3(.15,.169,.19);
     else wall=samplePhoto(11.,uv*.6)*(.55+.31*sin(uv.x*22.))+.041;
     wall*=.84;
     float glowScreen=(1.-smoothstep(0.,16.,length(v.xz-vec2(0.,-10.))));
     wall+=glowScreen*vec3(.122,.187,.232)*(.94+.034*sin(clock*3.8));
     if(ground&&a.x>1.34)wall+=vec3(.338,.142,.044);
     energy=.39+.72*energy;
     if(ceiling&&kind>1.05)lamp=1.-smoothstep(.069,.08,length(a));
     glow=vec3(.93,.576,.223);
   }else if(b==14.){
     wall=ground?samplePhoto(2.,uv*.514)*1.33:samplePhoto(4.,uv*.387)*1.26;
     if(ground)wall*=tile(uv,1.785);
     else if(y>2.26&&y<2.86)wall*=vec3(.09,.533,.32);
     if(ceiling){
       wall*=1.-.43*seam2(uv*vec2(.71429,1.42857),.018);
       if(kind>1.05)lamp=(1.-smoothstep(.09,.10,a.x))+.111*exp(-a.x*a.x*3.);
     }
     energy=.151+energy;
   }else{
     wall=ground?samplePhoto(9.,uv*.358):samplePhoto(8.,uv*.329);
     wall*=vec3(1.026,.887,.651)*(.83+.33*wear);
     if(!ground)wall*=.62+.38*smoothstep(.0,1.08,y);
     energy=.07+.888*energy;glow=vec3(1.04,.57,.204);
     if(ceiling&&kind>1.05)lamp=1.-smoothstep(.118,.143,length(a));
   }
   if(kind>=9.){
     lamp=0.;
     if(kind<14.5)wall=vec3(.156,.159,.174);
     else if(kind<15.5)wall=vec3(.22,.355,.426)*(.98+.07*sin(y*714.));
     else if(kind<16.5)wall=vec3(.307,.149,.066)*(.71+.55*grain(uv*vec2(4.,38.)));
     else if(kind<17.5)wall=vec3(.92,.914,.864);
     else if(kind<18.5){wall=vec3(.65,.336,.108);lamp=.94;}
     else if(kind<19.5)wall=vec3(.712,.148,.08);
     else if(kind<20.5)wall=vec3(.705,.707,.701)*(.59+.35*abs(n.z)+.19*wear);
     else if(kind<21.5)wall=vec3(.978,.576,.079);
     else if(kind<22.5){wall=vec3(.966,.912,.79);lamp=1.;}
     else if(kind<23.5)wall=vec3(.092,.412,.235)*(.53+.77*wear);
     else if(kind<25.5)wall=vec3(.075,.167,.19)+.099*smoothstep(.89,1.,cos(dot(uv,vec2(1.8,4.8))));
     else if(kind<26.5){
       float edge=length((v.xy-vec2(0.,4.88))*vec2(.073,.21));
       return vec3(.701,.815,.911)*(1.-.33*edge)*(.97+.015*sin(clock*11.));
     }else if(kind<29.5){
       wall=(b==12.?vec3(.291,.655,.631):vec3(.695,.075,.053))*(.67+.29*cos(uv.x*21.));
     }else if(kind<30.5){
       return texture2D(letters,clamp(vec2(v.x/4.24+.5,(3.373-y)/.46*.25),vec2(0.),vec2(1.,.249))).rgb;
     }else if(kind>32.5){
       wall=kind<33.5?vec3(.194,.378,.044):kind<34.5?vec3(.344,.548,.139):vec3(.087,.255,.052);
       wall*=.72+.56*max(0.,n.y)+.22*wear;
     }else if(kind<31.5){
       wall=vec3(.587,.377,.216)*(.89+.073*sin(y*22.)+.14*wear);
     }else{
       float s=abs(v.x)>5.?6.84:2.81;
       float tab=abs(v.x)>5.?2.:v.x>0.?3.:1.;
       return texture2D(letters,vec2(clamp((v.x-sign(v.x)*s)/1.22+.5,0.,1.),(tab+clamp((3.26-y)/.43,.01,.99))*.25)).rgb;
     }
     energy=max(energy,.32);
   }
   vec3 result=wall*occlusion*energy*(.882+.205*wear)+glow*live*lamp;
   if(kind>3.5&&kind<4.5){
     float seam=1.4-abs(mod(uv.x+1.4,2.8)-1.4);
     result+=vec3(.83,.385,.053)*(exp(-seam*12.)+float(seam<.024||y<.04));
   }
   return result;
 }
`
