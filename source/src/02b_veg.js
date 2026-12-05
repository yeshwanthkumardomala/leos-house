// ---------- vegetation drawn straight from the GPU: grass, rice, wildflowers, ferns and forest trunks ----------
// Nothing is stored per blade. Each instance is a cell of a grid locked to the world around the camera; a hash of
// the cell picks its jitter, size and kind, so blades never swim as you move. Where grass may grow comes from a
// top-down map of the ground rendered once at load; heights come from the terrain field.


const VS_VEG = `#version 300 es
precision highp float;
uniform mat4 uVP,uLVP;uniform vec3 uCam,uPl;uniform float uTime,uWind,uKind,uCell,uN,uR,uSeason,uPerInst;uniform vec2 uGC;
uniform sampler2D uOcc;uniform vec4 uOR;uniform highp sampler2D uCrown,uReed;uniform float uLPC,uReedOff;
out vec3 vW,vN,vC;out vec2 vU;out float vM;out vec4 vL;out float vLZ;out vec3 vO,vON;
${GLSL_FIELD}
const float BSD[9]=float[9](-1.,1.,1.,-1.,1.,-1.,-1.,1.,0.);const float BT[9]=float[9](0.,0.,.55,0.,.55,.55,.55,.55,1.);
const float QS[6]=float[6](-1.,1.,1.,-1.,1.,-1.);const float QT[6]=float[6](0.,0.,1.,0.,1.,1.);
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float hh3(vec2 p,float k){return fract(sin(dot(p,vec2(269.5,183.3))+k*17.13)*43758.5453);}
void kill(){vO=vec3(0);vON=vec3(0,1,0);gl_Position=vec4(2.,2.,2.,1.);vW=vec3(0);vN=vec3(0,1,0);vC=vec3(0);vU=vec2(0);vM=40.;vL=vec4(0);vLZ=1.;}
void emit(vec3 P,vec3 N,vec3 C,vec2 U,float m){vO=P;vON=N;vW=P;vN=N;vC=C;vU=U;vM=m;vL=uLVP*vec4(P+N*0.02,1.);gl_Position=uVP*vec4(P,1.);vLZ=1.+gl_Position.w;}
vec3 windAt(vec3 p,float k){float t=uTime;float g=sin(p.x*0.09+t*0.9)*sin(p.z*0.07+t*0.7)*0.5+0.5;            // rolling gusts
 float s=(0.18+uWind*1.4)*(0.35+0.65*g);return vec3(sin(t*1.7+p.x*0.6+p.z*0.3),0.,cos(t*1.3+p.z*0.5))*s*k*0.35+vec3(0.6,0.,0.35)*s*k*0.5;}
void main(){
 int inst=gl_InstanceID,vid=gl_VertexID;float N=uN;
 if(uKind>4.5){
  // ---- reeds: tall blades in clumps at the water's edge, some with brown cattail heads ----
  int ri=inst+int(uReedOff);vec4 R=texelFetch(uReed,ivec2(ri,0),0);float dr=length(R.xyz-uCam);if(dr>uR){kill();return;}
  int bl=vid/9,v=vid%9;float fb=float(bl);vec2 sd=vec2(float(inst)*0.7,fb*1.3);
  float a=hh(sd)*6.2832;vec3 P0=R.xyz+vec3(cos(a),0.,sin(a))*0.18*hh3(sd,1.)+vec3(0.,-0.05,0.);
  float H=(0.9+0.9*hh3(sd,2.))*R.w*smoothstep(uR,uR*0.75,dr);vec3 side=vec3(cos(a+1.57),0.,sin(a+1.57));
  vec3 lean=vec3(cos(a),0.,sin(a))*H*0.18+windAt(P0,H*0.9);
  if(bl==5&&hh3(sd,3.)<0.6){vec3 top=P0+vec3(0.,H*0.86,0.)+lean*0.74;vec2 q=vec2(QS[v%6],QT[v%6]);if(v>5){kill();return;}
   emit(top+side*q.x*0.03+vec3(0.,q.y*0.22,0.)+lean*0.1*q.y,normalize(cross(side,vec3(0,1,0))+vec3(0,0.3,0)),vec3(0.22,0.12,0.06),vec2(q.x*.5+.5,q.y),41.);return;}
  float t=BT[v],sd2=BSD[v];float wt=t<0.01?1.:t<0.9?0.6:0.;
  vec3 p=P0+side*sd2*0.05*wt+vec3(0.,H*t,0.)+lean*t*t;vec3 n=normalize(mix(normalize(cross(side,vec3(0,1,0)+lean)),vec3(0,1,0),0.4));
  emit(p,n,vec3(0.09,0.15,0.05)*(0.8+0.5*hh3(sd,4.)),vec2(sd2*.5+.5,t),40.);return;}
 if(uKind>3.5){
  // ---- small things on the ground: pebbles by the paths, clover, fallen leaves and mushrooms under the trees ----
  vec2 cell=floor(uGC/uCell)-floor(N*.5)+vec2(float(inst%int(N)),float(inst/int(N)));
  float h0=hh(cell),h1=hh3(cell,1.),h2=hh3(cell,2.),h3=hh3(cell,3.);vec2 base=(cell+vec2(h0,h1))*uCell;
  float d=length(base-uCam.xz);if(d>uR||(!inPlat(base)&&!inField(base))){kill();return;}
  vec4 oc=texture(uOcc,(base-uOR.xy)/uOR.zw);float y0=groundH(base);
  vec4 cp=uVP*vec4(base.x,y0+0.2,base.y,1.);if(cp.w<-1.||(cp.w>0.5&&(abs(cp.x)>cp.w*1.2+1.||abs(cp.y)>cp.w*1.2+1.))){kill();return;}
  float fade=smoothstep(uR,uR*0.7,d);
  int type=0;                                       // 1 pebble, 2 clover, 3 leaf litter, 4 mushroom
  if(oc.g>0.5){type=h2<0.55?3:h2<0.62?4:0;}
  else if(oc.r>0.1){float edge=1.-abs(oc.r*2.-1.);type=h2<edge*0.75?1:h2<edge*0.75+0.14?2:h2<edge*0.75+0.18?1:0;}
  if(type==0){kill();return;}
  vec3 P0=vec3(base.x,y0,base.y);
  if(type==1){ // a pebble: a squashed eight-sided stone
   int f=vid/3,c=vid%3;float s=(0.035+0.07*h3*h3)*fade*(1.+step(0.92,h3)*1.5);
   vec3 V[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,0.6,0),vec3(0,-0.3,0),vec3(0,0,1),vec3(0,0,-1));
   int F[24]=int[24](2,0,4, 2,4,1, 2,1,5, 2,5,0, 3,4,0, 3,1,4, 3,5,1, 3,0,5);
   float r=h0*6.2832;mat2 rot=mat2(cos(r),-sin(r),sin(r),cos(r));
   vec3 a=V[F[f*3]],b=V[F[f*3+1]],e=V[F[f*3+2]];vec3 n=normalize(cross(b-a,e-a));vec3 p=V[F[vid]]*vec3(1.+h1*0.6,1.,1.);
   p.xz=rot*p.xz;n.xz=rot*n.xz;
   emit(P0+p*s+vec3(0.,s*0.1,0.),normalize(n+vec3(0,0.5,0)),vec3(0.36,0.34,0.31)*(0.6+0.7*h1),vec2(0.5),30.);return;}
  if(type==2){ // clover: a few round leaves just above the ground
   if(vid>=18){kill();return;}int lf=vid/6,v=vid%6;float a=float(lf)*2.094+h0*6.;vec3 dir=vec3(cos(a),0.,sin(a));vec3 sd=vec3(-dir.z,0.,dir.x);
   vec2 q=vec2(QS[v],QT[v]);float s=0.06*fade*(0.8+0.5*h3);
   emit(P0+vec3(0.,0.05+0.02*h1,0.)+dir*q.y*s+sd*q.x*s*0.55+windAt(P0,0.02),vec3(0,1,0),vec3(0.06,0.16,0.045),vec2(q.x*.5+.5,q.y),45.);return;}
  if(type==3){ // fallen leaves lying flat, curled a little
   if(vid>=18){kill();return;}int lf=vid/6,v=vid%6;vec2 o=vec2(hh3(cell,10.+float(lf)),hh3(cell,20.+float(lf)))-.5;float a=hh3(cell,30.+float(lf))*6.2832;
   vec3 dir=vec3(cos(a),0.,sin(a)),sd=vec3(-dir.z,0.,dir.x);vec2 q=vec2(QS[v],QT[v]);float s=(0.09+0.06*h3)*fade;
   vec3 p=P0+vec3(o.x,0.02+0.03*q.y*q.y+0.01*float(lf),o.y)*vec3(uCell,1.,uCell)+dir*q.y*s+sd*q.x*s*0.42;
   float k=hh3(cell,40.+float(lf));vec3 lc=k<0.4?vec3(0.30,0.16,0.05):k<0.7?vec3(0.36,0.26,0.08):vec3(0.18,0.12,0.06);
   emit(p,vec3(0,1,0),lc,vec2(q.x*.5+.5,q.y),45.);return;}
  // a mushroom: a short stem and a round cap
  float s=(0.05+0.05*h3)*fade;vec2 q=vec2(QS[vid%6],QT[vid%6]);
  if(vid<12){float a=vid<6?0.:1.5708;vec3 sd=vec3(cos(a),0.,sin(a));emit(P0+sd*q.x*s*0.22+vec3(0.,q.y*s*1.4,0.),normalize(vec3(-sd.z,0.3,sd.x)),vec3(0.62,0.56,0.46),vec2(0.5),41.);return;}
  int c=vid-12;int sg=c/3,cv=c%3;float a0=float(sg)*1.5708,a1=a0+1.5708;
  vec3 top=P0+vec3(0.,s*1.9,0.);vec3 p=cv==0?top:top+vec3(cos(cv==1?a0:a1),-0.45,sin(cv==1?a0:a1))*s*0.9;
  vec3 cc=h1<0.5?vec3(0.55,0.18,0.08):vec3(0.62,0.48,0.30);
  emit(p,normalize(p-P0-vec3(0.,s*0.8,0.)),cc,vec2(0.5),41.);return;}
 if(uKind>2.5){
  // ---- real leaves round the nearby tree crowns: small cards that flutter, light glowing through them ----
  int ci=inst/int(uLPC),li=inst%int(uLPC);vec4 C=texelFetch(uCrown,ivec2(ci,0),0),K=texelFetch(uCrown,ivec2(ci,1),0);
  float dc=length(C.xyz-uCam);if(dc>uR){kill();return;}
  vec2 sd=vec2(float(ci)*1.31,float(li)*0.173);float a=hh(sd)*6.2832,zc=hh3(sd,1.)*2.-1.,rr=sqrt(1.-zc*zc);
  vec3 dir=vec3(cos(a)*rr,zc,sin(a)*rr);if(dir.y<-0.6&&hh3(sd,2.)<0.6){kill();return;}
  vec3 cp=C.xyz+dir*vec3(1.,K.w,1.)*C.w*(0.82+0.3*hh3(sd,3.));
  vec3 lt=normalize(cross(dir,vec3(hh3(sd,4.)-.5,1.,hh3(sd,5.)-.5)));vec3 lb=cross(dir,lt);
  float ra=hh3(sd,6.)*6.2832;vec3 ax=lt*cos(ra)+lb*sin(ra),ay=-lt*sin(ra)+lb*cos(ra);ay=normalize(ay-vec3(0.,0.7,0.));
  float L=(0.26+0.16*hh3(sd,7.))*smoothstep(uR,uR*0.7,dc);
  vec2 q=vec2(QS[vid%6],QT[vid%6]);
  vec3 sw=windAt(cp,0.14)+vec3(0.,sin(uTime*(5.+3.*hh3(sd,8.))+hh3(sd,9.)*30.)*0.018*(0.4+uWind),0.);
  vec3 p=cp+sw+ax*q.x*L*0.32+ay*q.y*L;
  vec3 nn=normalize(mix(normalize(cross(ax,ay)),dir,0.55));if(dot(nn,dir)<0.)nn=-nn;
  emit(p,nn,K.rgb*(0.85+0.7*hh3(sd,10.)),vec2(q.x*.5+.5,q.y),45.);return;}
 vec2 cell=floor(uGC/uCell)-floor(N*.5)+vec2(float(inst%int(N)),float(inst/int(N)));
 float h0=hh(cell),h1=hh3(cell,1.),h2=hh3(cell,2.),h3=hh3(cell,3.);
 vec2 base=(cell+vec2(h0,h1))*uCell;
 float d=length(base-uCam.xz);if(d>uR){kill();return;}
 if(!inPlat(base)&&!inField(base)){kill();return;}
 vec4 oc=texture(uOcc,(base-uOR.xy)/uOR.zw);
 float y0=groundH(base);
 // cull cells well outside the view
 vec4 cp=uVP*vec4(base.x,y0+0.4,base.y,1.);if(cp.w>0.5&&(abs(cp.x)>cp.w*1.25+2.||abs(cp.y)>cp.w*1.3+3.)){kill();return;}
 if(cp.w<-2.){kill();return;}
 float fade=smoothstep(uR,uR*0.72,d);
 if(uKind<0.5){
  // ---- grass, rice and wildflowers: four blades a cell (9 vertices each) ----
  float den=max(oc.r,oc.b),rice=step(oc.r,oc.b);
  if(h2>den*1.02*mix(1.,0.45,smoothstep(uR*0.45,uR,d))||den<0.05){kill();return;}   // thinner far away
  int bl=vid/9,v=vid%9;float fb=float(bl);
  float flower=step(h3,0.05)*(1.-rice)*step(2.5,fb);   // the last blade of a few cells is a flower head
  float a=hh3(cell,4.+fb)*6.2832;vec2 off=vec2(hh3(cell,7.+fb),hh3(cell,9.+fb))-.5;
  vec3 P0=vec3(base.x+off.x*uCell*0.9,y0-0.03,base.y+off.y*uCell*0.9);
  float H=(0.14+0.26*hh3(cell,11.+fb)*hh3(cell,12.+fb)+0.1*hh(floor(base*0.15)))*(rice>0.5?1.9:1.)*mix(0.35,1.,fade)*(0.75+0.5*den);
  if(uSeason>1.5)H*=0.8;
  vec3 side=vec3(cos(a),0.,sin(a)),fw=vec3(-side.z,0.,side.x);
  float w=(rice>0.5?0.024:0.055)*(0.8+0.4*hh3(cell,13.+fb))*mix(1.8,1.,fade);  // far blades get wider so they don't thin out to nothing
  // the tip leans: its own droop, the wind, and away from your feet
  vec3 lean=fw*(0.15+0.35*hh3(cell,15.+fb))*H+windAt(P0,H*1.6);
  vec2 pd=P0.xz-uPl.xz;float pl=length(pd);float push=(1.-smoothstep(0.25,1.1,pl))*step(abs(P0.y-uPl.y),1.2);
  lean+=vec3(pd/max(pl,1e-3),0.).xzy*push*H*1.1;lean.y=0.;H*=1.-0.55*push;
  if(flower>0.5){
   // a little star of petals on top of blade 1's stem
   vec3 top=P0+vec3(0.,H*1.05,0.)+lean*0.9;
   float pa=float(v/3)*2.094+a;vec3 c0=top,c1=top+vec3(cos(pa),0.18,sin(pa))*0.055,c2=top+vec3(cos(pa+1.0),0.18,sin(pa+1.0))*0.055;
   vec3 p=v%3==0?c0:v%3==1?c1:c2;
   float k=hh3(cell,21.);vec3 fc=k<0.3?vec3(0.95,0.93,0.85):k<0.55?vec3(1.0,0.78,0.18):k<0.8?vec3(0.92,0.45,0.62):vec3(0.62,0.48,0.95);
   emit(p,vec3(0,1,0),fc,vec2(0.5,1.),41.);return;}
  float t=BT[v],sd=BSD[v];
  float wt=t<0.01?1.:t<0.9?0.62:0.;
  vec3 p=P0+side*sd*w*0.5*wt+vec3(0.,H*t,0.)+lean*t*t;
  vec3 tg=normalize(vec3(0.,H,0.)+lean*2.*max(t,0.3));vec3 n=normalize(cross(side,tg));n=normalize(mix(n,vec3(0,1,0),0.55));
  vec3 gc=rice>0.5?vec3(0.15,0.22,0.06):vec3(0.06,0.11,0.035);gc*=0.75+0.5*hh3(cell,17.+fb);
  emit(p,n,gc,vec2(sd*.5+.5,t),rice>0.5?44.:40.);return;
 }
 if(uKind<1.5){
  // ---- ferns on the forest floor: six arching fronds (18 vertices each) ----
  float den=oc.g;if(h2>den*0.85||den<0.05){kill();return;}
  int fr=vid/18,v=vid%18,sg=v/6,q=v%6;float ff=float(fr);
  float a=ff*1.047+h0*6.2832+hh3(cell,ff)*0.4;vec3 dir=vec3(cos(a),0.,sin(a)),sd=vec3(-dir.z,0.,dir.x);
  float Lf=(0.55+0.55*h3)*mix(0.3,1.,fade);
  vec3 P0=vec3(base.x,y0-0.02,base.y);
  float tq=(float(sg)+QT[q])/3.,s=QS[q];
  vec3 c=P0+dir*Lf*tq+vec3(0.,sin(tq*2.4)*0.42*Lf*(0.8+0.4*hh3(cell,ff+3.)),0.)+windAt(P0,0.25)*tq;
  vec2 pd=P0.xz-uPl.xz;float pl=length(pd);c.y-=(1.-smoothstep(0.3,1.2,pl))*step(abs(P0.y-uPl.y),1.2)*0.25*tq;
  float wv=sin(tq*3.1416)*0.16*Lf+0.01;vec3 p=c+sd*s*wv;
  vec3 tg=normalize(dir+vec3(0.,cos(tq*2.4)*0.9,0.));vec3 n=normalize(mix(cross(tg,sd),vec3(0,1,0),0.4));if(n.y<0.)n=-n;
  vec3 fc=vec3(0.05,0.12,0.04)*(0.8+0.5*h1);
  emit(p,n,fc,vec2(s*.5+.5,tq),42.);return;
 }
 // ---- trunks under the forest roof: tapered six-sided poles from the ground up into the crowns ----
 vec4 F=fieldAt(base);if(F.y<0.55||h2>0.8){kill();return;}
 float top=F.z-0.6,ht=top-y0;if(ht<4.){kill();return;}
 int side=vid/12,v=vid%12,sg=v/6,q=v%6;
 float r=(0.16+0.16*h3)*mix(0.4,1.,fade);float a0=float(side)*1.0472,a1=a0+1.0472;
 float aa=QS[q]<0.?a0:a1,tt=(float(sg)+QT[q])*.5;
 float rr=r*(1.-0.6*tt)*(1.+0.6*smoothstep(0.12,0.,tt));vec3 lean=vec3(h0-.5,0.,h1-.5)*1.6;
 vec3 p=vec3(base.x,y0-0.2,base.y)+vec3(cos(aa)*rr,ht*tt,sin(aa)*rr)+lean*tt*tt;
 emit(p,vec3(cos(aa),0.,sin(aa)),vec3(0.13,0.10,0.08)*(0.8+0.4*h0),vec2(aa/6.2832,tt*ht),43.);
}`;

// top-down map of what covers the ground: grass may grow (r), forest floor (g), rice (b)
const FS_TOP = `#version 300 es
precision highp float;in vec3 vW,vN,vC;in vec2 vU;in float vM;in vec4 vL;out vec4 o;
${GLSL_FIELD}
void main(){int m=int(vM+.5);
 float gy=groundH(vW.xz);
 if((m==13||m==37||m==38)&&vW.y>gy+1.2)discard;   // see through tree crowns to the ground
 if(m==6)discard;
 float up=step(0.55,abs(normalize(vN).y));
 o=vec4(m==31?up:0.,m==37?1.:0.,m==39?1.:0.,1.);}`;
