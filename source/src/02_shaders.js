// ---------- shaders ----------
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
`;

const GLSL_FIELD = `
uniform highp sampler2D uField;uniform vec4 uFR;uniform vec2 uFN;
vec4 fTex(ivec2 p){return texelFetch(uField,clamp(p,ivec2(0),ivec2(uFN)-1),0);}
vec4 fieldAt(vec2 xz){vec2 g=(xz-uFR.xy)/uFR.z;vec2 i0=floor(g),f=g-i0;ivec2 a=ivec2(i0);
 return mix(mix(fTex(a),fTex(a+ivec2(1,0)),f.x),mix(fTex(a+ivec2(0,1)),fTex(a+ivec2(1,1)),f.x),f.y);}
bool inField(vec2 xz){vec2 g=(xz-uFR.xy)/uFR.z;return g.x>=0.&&g.y>=0.&&g.x<=uFN.x-1.&&g.y<=uFN.y-1.;}
bool inPlat(vec2 xz){return xz.x>=-24.&&xz.x<=24.&&xz.y>=-22.&&xz.y<=20.;}
float groundH(vec2 xz){return inPlat(xz)?-0.6:fieldAt(xz).x;}
`;
const VS_MAIN = `#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec2 aU;layout(location=4) in float aM;
uniform mat4 uVP,uModel,uLVP;uniform float uFlut,uTime,uWind;
out vec3 vW,vN,vC;out vec2 vU;out float vM;out vec4 vL;out float vLZ;out vec3 vO,vON;
void main(){vec3 P=aP;vO=aP;vON=aN;
if((abs(aM-13.)<.5||abs(aM-37.)<.5)&&dot(uModel[3].xyz,uModel[3].xyz)<1e-6){float hgt=1.;float ph=P.x*0.37+P.z*0.29;
 float k=(0.015+uWind*0.07)*hgt*(abs(aM-37.)<.5?0.35:1.);P+=vec3(sin(uTime*1.3+ph)+0.4*sin(uTime*3.1+ph*2.7),0.3*sin(uTime*2.2+ph*1.3),cos(uTime*1.1+ph*0.8))*k;}
if(uFlut>0.&&(abs(aM-10.)<.5||abs(aM-19.)<.5)){float e=max(abs(aU.x-.5),abs(aU.y-.5))*2.;float edge=smoothstep(.3,1.,e)*(1.-aU.y*.6);
 P+=aN*uFlut*edge*(0.012*sin(uTime*9.+aU.x*6.+aU.y*4.)+0.008*sin(uTime*14.7+aU.x*11.));}
vec4 w=uModel*vec4(P,1.);vW=w.xyz;vN=mat3(uModel)*aN;vC=aC;vU=aU;vM=aM;
vL=uLVP*vec4(w.xyz+normalize(vN)*0.022,1.);gl_Position=uVP*w;vLZ=1.+gl_Position.w;}`;

const VS_SHADOW = `#version 300 es
layout(location=0) in vec3 aP;uniform mat4 uLVP,uModel;out float vY;void main(){vec4 w=uModel*vec4(aP,1.);vY=w.y;gl_Position=uLVP*w;}`;
const FS_SHADOW = `#version 300 es
precision mediump float;in float vY;uniform float uCut;out vec4 o;void main(){if(vY>uCut)discard;o=vec4(1);}`;

const FS_MAIN = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vW,vN,vC;in vec2 vU;in float vM;in vec4 vL;in float vLZ;in vec3 vO,vON;out vec4 o;uniform sampler2D uDet,uBoard,uKolam,uPaintTex;uniform vec4 uKolamR;uniform float uDetail;uniform vec3 uWallO,uWallI,uRoofT;
uniform sampler2DShadow uShadow;uniform float uOff,uSeason,uLogK;uniform vec4 uTint;uniform float uCut,uPaint,uHi,uSmSize,uLExt,uTime,uWind,uDap,uNight,uRain,uFog,uSkyExp,uLampFl;
uniform vec3 uSun,uSunC,uSky,uAmb,uCam;uniform vec3 uLampP[6],uLampC[6];
uniform vec3 uTop,uHor,uCloud,uFar,uMid,uNear,uMist;uniform vec3 uShTint,uShHue,uLitHue,uRimC;uniform float uToon,uShTintK,uRim,uArc,uGhost;uniform vec3 uSplash[4];uniform vec4 uPond;
${GLSL_NOISE}${GLSL_FIELD}
vec3 sky(vec3 p){
 vec2 q=vec2(p.x,p.y);float t=uTime;
 vec3 col=mix(uHor,uTop*0.8,pow(smoothstep(0.,12.,q.y),0.7));
 {vec3 d=normalize(vec3(cos(p.z),(q.y-1.4)/10.,sin(p.z)));float sd=max(dot(d,uSun),0.);
  col+=uSunC*(pow(sd,6.)*0.10+pow(sd,60.)*0.25)*(1.-uNight);           // warm glow round the sun
  col+=uSunC*smoothstep(0.9993,0.9997,sd)*2.0*(1.-uRain)*(1.-uNight);  // the sun's disc
  if(d.y>0.0){vec2 cp=d.xz/(d.y+0.12)*1.6;vec2 dr=vec2(t,t*0.4)*(0.004+uWind*0.012);
   float c1=fbm(cp*0.9+dr),c2=fbm(cp*2.1+dr*1.6+3.1),c=c1*0.72+c2*0.28;
   float cov=0.50-0.12*uFog-0.2*uRain;float a=smoothstep(cov,cov+0.18,c)*smoothstep(0.0,0.18,d.y);
   float lit=clamp(0.55+(fbm(cp*0.9+dr+uSun.xz*0.25)-c1)*-3.,0.,1.);   // lit tops, darker bellies
   vec3 cc=mix(uCloud*vec3(0.78,0.76,0.92),uCloud*1.08+uSunC*0.10,lit);cc+=uSunC*pow(sd,4.)*0.18*(1.-c);
   col=mix(col,cc,a*0.9);}}
 float cl=fbm(q*vec2(0.07,0.22)+vec2(t*0.006,0.));
 col=mix(col,uCloud,smoothstep(0.55,0.8,cl)*smoothstep(1.6,3.,q.y)*smoothstep(7.,4.,q.y)*0.5);
 if(uNight>0.){float s=step(0.996,h21(floor(q*36.)));col+=s*uNight*0.9*smoothstep(2.5,6.,q.y);}
 float f1=3.0+1.8*fbm(vec2(q.x*0.09,1.))+0.45*fbm(vec2(q.x*0.45,3.));
 if(q.y<f1) col=mix(uFar*(0.92+0.12*fbm(q*vec2(0.6,1.4))),col,0.2+0.5*uFog);
 float f2=1.6+1.3*fbm(vec2(q.x*0.15,5.))+0.35*fbm(vec2(q.x*0.9,7.));
 if(q.y>f2) col=mix(col,uMist,exp(-(q.y-f2)*1.3)*0.45);
 if(q.y<f2) col=mix(uMid*(0.8+0.35*fbm(q*vec2(1.4,2.6))),col,0.12+0.65*uFog);
 float f3=0.3+1.0*fbm(vec2(q.x*0.3,9.))+0.4*fbm(vec2(q.x*2.3,11.));
 if(q.y>f3) col=mix(col,uMist,exp(-(q.y-f3)*2.2)*0.35);
 if(q.y<f3){float tr=fbm(q*vec2(2.8,4.2));vec3 nc=uNear*(0.65+0.7*tr);nc+=uSunC*0.025*smoothstep(0.55,0.78,tr);col=mix(nc,col,0.04+0.75*uFog);}
 if(uRain>0.){vec2 r=vec2(q.x*26.+q.y*2.5,q.y*1.2+t*9.);float s=step(0.982,h21(floor(r*vec2(1.,3.5))));col=mix(col,uMist*0.75,0.3*uRain);col+=s*0.12*uRain;}
 return col*uSkyExp;
}
// the air: height fog that pools low, valley mist that drifts, and distance turning things blue-grey
vec3 atmos(vec3 col,vec3 P){
 vec3 rd=P-uCam;float d=length(rd);rd/=max(d,1e-3);if(d<6.)return col;
 float a=0.0002+uFog*0.005+uRain*0.002,b=0.018;
 float h0=uCam.y+0.6,ry=rd.y;
 float hf=a*exp(-h0*b)*(abs(ry)>1e-3?(1.-exp(-d*ry*b))/(ry*b):d);           // height fog, integrated along the ray
 float mist=0.;if(min(uCam.y,P.y)<-45.&&d>40.)for(int i=0;i<3;i++){vec3 p=uCam+rd*d*(0.25+0.3*float(i));
  float band=smoothstep(-48.,-95.,p.y)*smoothstep(-175.,-120.,p.y);
  mist+=band*smoothstep(0.35,0.75,fbm(p.xz*0.006+vec2(uTime*0.004*(1.+uWind*3.),0.)))*d*0.33;}
 mist*=0.0026+uFog*0.006;
 float sd=max(dot(rd,uSun),0.);
 vec3 air=mix(uHor,mix(uHor,uTop,0.35),0.4)*uSkyExp*0.30;air+=uSunC*pow(sd,8.)*0.10;   // sky light scattered toward you
 vec3 mc=mix(uMist,uHor,0.4)*uSkyExp*0.34+uSunC*0.03;
 float fa=1.-exp(-hf);col=mix(col,air,clamp(fa,0.,0.92));
 col=mix(col,mc,clamp(1.-exp(-mist),0.,0.85));
 float ap=(1.-exp(-max(d-80.,0.)*0.0010))*(1.-0.5*smoothstep(0.,0.5,rd.y));   // far ridges fade into layered blue haze
 col=mix(col,air*vec3(0.72,0.86,1.25)*(1.05-0.2*uNight),ap*0.55);
 return col;}
float dab(vec3 w,vec3 n){ // oriented brush dabs in world space (painted look)
 vec2 p=abs(n.y)>.6?w.xz:abs(n.x)>.6?w.zy:w.xy;p*=5.;vec2 id=floor(p);float a=h21(id)*3.1416;
 vec2 f=p-id;float best=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j);float ra=h21(id+o)*3.1416;vec2 c=o+vec2(h21(id+o+7.),h21(id+o+3.))-f;
  vec2 q=mat2(cos(ra),-sin(ra),sin(ra),cos(ra))*c;float d=length(q*vec2(1.,2.6));float s=smoothstep(0.95,0.0,d)*(0.5+0.5*h21(id+o+11.));best=max(best,s);}
 return best;}
vec3 fabricDab(vec3 col,vec2 uv,float sc){float s=fbm(uv*sc);float t=fbm(uv*sc*2.3+5.);return col*(0.8+0.32*s)*(0.94+0.1*t);}
// ---- surface detail: one tileable texture of bumps (rg slope, b height, a mottling), sampled from three sides at several sizes ----
struct TP{float h;float c;vec3 n;};
TP tri(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(4.));w/=(w.x+w.y+w.z);
 vec4 x=texture(uDet,p.zy*s),y=texture(uDet,p.xz*s),z=texture(uDet,p.xy*s);TP o;
 o.h=x.b*w.x+y.b*w.y+z.b*w.z;o.c=x.a*w.x+y.a*w.y+z.a*w.z;
 vec2 a=x.rg*2.-1.,b=y.rg*2.-1.,c=z.rg*2.-1.;o.n=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;return o;}
vec3 matCol(int m,vec3 c,vec2 uv,vec3 w,vec3 n,out float emit){
 emit=0.;
 if(m==40||m==44){vec3 col=mix(c*0.45,c*1.45,uv.y);col*=0.9+0.2*n2(w.xz*0.35);                 // grass and rice blades: dark roots, light tips
  if(m==44){if(uSeason>0.5&&uSeason<1.5)col=mix(col,vec3(0.36,0.27,0.07)*(0.6+0.6*uv.y),0.75);}
  else{if(uSeason>0.5&&uSeason<1.5)col*=vec3(1.3,1.05,0.7);if(uSeason>1.5)col=mix(col,vec3(0.12,0.1,0.055)*(0.6+0.7*uv.y),0.5);if(uSeason<0.5)col*=vec3(0.9,1.1,0.95);}
  return col;}
 if(m==41)return c;
 if(m==50){float h=uv.x*6.;vec3 rb=clamp(vec3(abs(h-3.)-1.,2.-abs(h-2.),2.-abs(h-4.)),0.,1.);if(h21(gl_FragCoord.xy)>0.45*sin(uv.y*3.14)*sin(uv.x*3.14)+0.2)discard;emit=1.;return rb*0.6;}
 if(m==49)return texture(uPaintTex,vec2(uv.x,1.-uv.y)).rgb*0.85;
 if(m==47){vec4 t=texture(uBoard,vec2(uv.x,1.-uv.y));return mix(c,t.rgb*0.9,t.a);}   // whiteboard ink
 if(m==45){float vein=smoothstep(0.08,0.0,abs(uv.x-.5));return c*(0.8+0.45*uv.y)*(1.+0.25*vein)*(0.9+0.2*n2(w.xz*3.));}
 if(m==42){float lf=abs(fract(uv.y*13.)-.5);return c*(0.65+0.75*uv.y)*(0.85+0.3*step(lf,0.25));}
 if(m==43){return c*(0.7+0.55*fbm(vec2(uv.x*9.,uv.y*0.7)))*(0.85+0.3*smoothstep(0.,2.,uv.y));}
 if(m==25){vec2 q=uv*vec2(7.,7.);float a=step(0.62,fract(q.x)),b=step(0.62,fract(q.y)),a2=step(0.9,fract(q.x*0.5)),b2=step(0.9,fract(q.y*0.5));
  vec3 col=vec3(0.84,0.76,0.62);col=mix(col,vec3(0.62,0.24,0.18),max(a,b)*0.75);col=mix(col,vec3(0.48,0.16,0.12),a*b*0.6+max(a2,b2)*0.4);
  return fabricDab(col,uv,9.);}
 if(m==26){float seam=smoothstep(0.03,0.0,abs(fract(uv.x)-.5)-0.47);return fabricDab(c,uv,4.)*mix(1.,0.8,seam);}
 if(m==27){return fabricDab(c,uv,5.)*(0.92+0.12*smoothstep(0.2,0.9,uv.y));}
 if(m==28){return fabricDab(c,uv,14.);}
 if(m==29){float rowH=0.3;float r=floor(uv.y/rowH);float fy=fract(uv.y/rowH);float tw=0.24;float u=uv.x+mod(r,2.)*tw*0.5;float tid=floor(u/tw);float fx=fract(u/tw);
  float prof=sin(fx*3.1416);float tint=0.82+0.3*h21(vec2(tid,r));vec3 col=vec3(0.50,0.20,0.11)*tint;col=mix(col,vec3(0.48,0.32,0.2),smoothstep(0.55,0.85,fbm(uv*0.6))*0.5);
  col*=0.55+0.55*prof;col*=mix(0.45,1.,smoothstep(0.,0.18,fy));col*=0.9+0.2*fbm(uv*vec2(8.,3.));return col;}
 if(m==33){vec2 p=w.xz;vec3 col=mix(vec3(0.17,0.07,0.035),vec3(0.25,0.12,0.06),fbm(p*0.45));col=mix(col,vec3(0.3,0.24,0.18),step(0.8,n2(p*13.))*0.5);col*=c;
  col*=0.82+0.3*fbm(p*5.+3.);col=mix(col,vec3(0.06,0.09,0.035),smoothstep(0.62,0.8,fbm(p*0.9+7.))*0.55);return col;}
 if(m==34){return c;}
 if(m==38){float s=fbm(vec2(uv.x*9.,uv.y*1.5-uTime*2.4));float s2=fbm(vec2(uv.x*23.,uv.y*3.-uTime*3.6));emit=0.;return mix(vec3(0.55,0.68,0.7),vec3(1.0,1.0,0.98),smoothstep(0.35,0.75,s*0.6+s2*0.5));}
 if(m==36){float f=fract(uv.y/0.32);float ring=smoothstep(0.,0.05,f)*smoothstep(1.,0.95,f);return c*(0.84+0.22*fbm(uv*vec2(25.,2.)))*mix(0.55,1.,ring)*(0.9+0.15*sin(uv.x*40.));}
 if(m==37||m==39){vec2 p=w.xz*0.35+w.y*0.25;vec3 col=c*(0.62+0.55*fbm(p));col=mix(col,c*vec3(1.4,1.35,0.8),step(0.72,n2(p*6.))*0.4);
  if(m==39){vec2 r=w.xz*vec2(3.,9.);col*=0.85+0.25*sin(r.x+sin(r.y)*0.5);col=mix(col,vec3(0.55,0.42,0.12)*(0.8+0.4*fbm(p*3.)),step(0.5,uSeason)*step(uSeason,1.5));}
  if(uSeason>0.5&&uSeason<1.5&&m==37)col=mix(col,col*vec3(1.6,1.25,0.5),0.25*step(0.6,fbm(p*0.7)));
  if(uSeason>1.5)col=mix(col,vec3(lum(col))*vec3(1.05,1.0,0.9),0.3);return col;}
 if(m==35){vec2 p=abs(n.y)>.5?w.xz:abs(n.x)>.5?w.zy:w.xy;vec2 g=p/vec2(0.4,0.2);float row=floor(g.y);g.x+=mod(row,2.)*0.5;vec2 id=floor(g),f=fract(g);
  float e=min(min(f.x,1.-f.x)*0.4,min(f.y,1.-f.y)*0.2);vec3 col=vec3(0.50,0.22,0.12)*(0.8+0.3*h21(id))*(0.85+0.25*fbm(p*4.));
  col*=1.-step(0.72,n2(p*30.))*0.45;col=mix(col,vec3(0.12,0.16,0.07),smoothstep(0.62,0.85,fbm(p*0.7+2.))*0.4*smoothstep(0.6,-0.2,w.y));col*=mix(0.45,1.,smoothstep(0.004,0.018,e));return col;}
 if(m==30||m==32){vec2 p=abs(n.y)>.5?w.xz:abs(n.x)>.5?w.zy:w.xy;float sc=m==32?vec2(0.23,0.075).x:0.5;vec2 g=m==32?p/vec2(0.23,0.075):p/0.5;
  float row=floor(g.y);g.x+=mod(row,2.)*0.5;vec2 id=floor(g),f=fract(g);float e=min(min(f.x,1.-f.x)*(m==32?0.23:0.5),min(f.y,1.-f.y)*(m==32?0.075:0.5));
  vec3 base=m==32?vec3(0.62,0.38,0.24):vec3(0.60,0.54,0.46);vec3 col=base*(0.78+0.34*h21(id))*(0.86+0.24*fbm(p*3.));
  col=mix(col,col*vec3(0.75,0.82,0.6),smoothstep(0.6,0.85,fbm(p*0.8+3.))*0.5);col*=mix(0.5,1.,smoothstep(0.004,0.02,e));if(m==30&&c.r<0.5)col*=c*1.7;return col;}
 if(m==31){vec2 p=w.xz;float a=fbm(p*0.04),b=fbm(p*0.7+5.);vec3 col=mix(vec3(0.05,0.085,0.03),vec3(0.07,0.10,0.035),a);
  if(uSeason>0.5&&uSeason<1.5)col*=vec3(1.25,1.05,0.75);if(uSeason>1.5)col=mix(col,vec3(0.09,0.085,0.05),0.45);if(uSeason<0.5)col*=vec3(0.92,1.08,0.95);col=mix(col,vec3(0.13,0.12,0.07),smoothstep(0.7,0.9,b)*0.25);
  col*=0.93+0.12*fbm(p*5.);return col;}
 if(m==1){float pw=0.17;float id=floor(uv.y/pw);float fy=fract(uv.y/pw);float off=h21(vec2(id,3.1))*7.;float u=uv.x+off;
  float seg=floor(u/1.9);float fu=fract(u/1.9);float tint=0.8+0.38*h21(vec2(id,seg));
  float g=fbm(vec2(u*1.2,uv.y*20.+id*3.));float ln=fbm(vec2(u*0.5,uv.y*80.));
  vec3 col=c*tint*(0.74+0.46*g)*(0.88+0.24*ln);
  float seam=smoothstep(0.,0.07,fy)*smoothstep(1.,0.93,fy);float butt=smoothstep(0.,0.005,fu)*smoothstep(1.,0.995,fu);
  col*=mix(0.3,1.,seam*butt);
  col=mix(col,col*1.3+0.015,smoothstep(0.6,0.82,fbm(w.xz*1.6+w.y))*0.45);return col;}
 if(m==2){vec2 p=abs(n.x)>.5?w.zy:abs(n.z)>.5?w.xy:w.xz;
  float a=fbm(p*1.2),b=fbm(p*5.+7.),s=fbm(vec2(p.x*7.,p.y*0.7));
  vec3 col=c*(0.78+0.34*a)*(0.92+0.14*b);
  col=mix(col,c*vec3(0.8,0.7,0.56),smoothstep(0.55,0.8,a)*0.6);col*=0.93+0.1*s;
  col=mix(col,vec3(0.40,0.30,0.21),smoothstep(0.76,0.86,fbm(p*2.1+3.))*0.5);
  col=mix(col,col*0.8,smoothstep(0.3,0.,p.y)*0.6);return col;}
 if(m==3||m==24){float g=fbm(vec2(uv.x*1.4,uv.y*15.));float r=sin(uv.y*50.+g*9.)*.5+.5;
  vec3 col=c*(0.72+0.38*g)*(0.86+0.2*r);col*=0.88+0.22*fbm(uv*vec2(.8,3.));return col;}
 if(m==4){float L=1.3;float u=uv.x;vec3 col=c;float e=min(u,L-u);
  if(e<0.30){if(e>0.05&&e<0.085)col=vec3(0.80,0.72,0.55);else if(e>0.105&&e<0.125)col=vec3(0.60,0.22,0.12);
   else if(e>0.145&&e<0.18)col=vec3(0.80,0.72,0.55);else if(e>0.205&&e<0.218)col=vec3(0.60,0.22,0.12);}
  float ss=min(uv.y,1.6-uv.y);if(ss>0.03&&ss<0.05)col=mix(col,vec3(0.78,0.70,0.52),0.7);
  col*=0.93+0.07*sin(uv.x*520.)*sin(uv.y*520.);col*=0.84+0.24*fbm(uv*6.);return col;}
 if(m==5){float v=uv.y,u=uv.x;float L=1.6,W=1.15;float ev=min(v,L-v),eu=min(u,W-u);
  vec3 col=vec3(0.66,0.50,0.33)*(0.84+0.22*fbm(uv*18.));
  if(ev<0.40){float k=floor(ev/0.04);float t=fract(ev/0.04);float km=mod(k,5.);
   col=km<.5?vec3(0.55,0.15,0.10):km<1.5?vec3(0.80,0.70,0.52):km<2.5?vec3(0.20,0.30,0.42):km<3.5?vec3(0.70,0.44,0.17):vec3(0.42,0.12,0.12);
   if(km>1.5&&km<2.5){float z=abs(fract(u*8.)-.5)*2.;if(abs(t-z)<0.28)col=vec3(0.80,0.70,0.52);}
   col*=0.85+0.25*fbm(uv*25.);}
  else{vec2 q=vec2(u-W*.5,v-L*.5);float d=abs(q.x)*1.4+abs(q.y);if(abs(fract(d*3.)-.5)<0.05)col*=0.72;}
  if(eu<0.045)col=vec3(0.50,0.16,0.10);
  col*=0.9+0.12*sin(u*300.)*sin(v*300.);return col;}
 if(m==7)return c;
 if(m==8){emit=1.;return c;}
 if(m==9){return c*(0.82+0.24*fbm(uv*vec2(10.,40.)));}
 if(m==10){vec3 col=vec3(0.86,0.78,0.60)*(0.84+0.22*fbm(uv*9.));float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  col*=mix(0.65,1.,smoothstep(0.,0.07,edge));
  for(int i=0;i<6;i++){float fi=float(i);float cx=0.12+fi*0.15+0.03*sin(fi*3.);float hg=0.18+0.16*h21(vec2(fi,1.));float base=0.52+0.05*sin(fi*2.);
   float dx=abs(uv.x-cx);float top=base+hg-dx*1.5;if(uv.y>base&&uv.y<top)col=uv.x<cx?vec3(0.50,0.60,0.50):vec3(0.34,0.44,0.40);}
  float rv=abs(uv.y-(0.30+0.07*sin(uv.x*9.)+0.035*sin(uv.x*23.)));if(rv<0.017)col=mix(col,vec3(0.28,0.46,0.62),0.9);
  vec2 g=uv*vec2(16.,10.);vec2 id=floor(g);vec2 f=fract(g)-.5;if(h21(id)>0.68&&uv.y<0.5&&uv.y>0.08&&rv>0.05&&length(f)<0.3)col=vec3(0.30,0.46,0.26);
  if(edge>0.03&&edge<0.038)col*=0.55;return col;}
 if(m==11){float w1=sin(uv.x*95.),w2=sin(uv.y*95.);float k=step(0.,w1*w2);
  return c*(0.62+0.5*mix(abs(w1),abs(w2),k))*(0.88+0.24*fbm(uv*30.));}
 if(m==12){vec3 col=c*(0.88+0.16*fbm(uv*vec2(3.,9.)));float v=uv.y;
  if(v>0.09&&v<0.13)col=vec3(0.62,0.20,0.14);if(v>0.16&&v<0.175)col=vec3(0.62,0.20,0.14);if(v>0.20&&v<0.21)col=vec3(0.30,0.36,0.50);
  return col;}
 if(m==13){vec3 col=c*(0.75+0.5*uv.y);if(abs(uv.x-.5)<.035)col*=1.25;if(uSeason>0.5&&uSeason<1.5)col=mix(col,col*vec3(1.8,1.3,0.45),0.3*step(0.62,h21(floor(w.xz*3.))));if(uSeason>1.5)col=mix(col,vec3(lum(col)),0.25);return col;}
 if(m==14){vec3 col=vec3(0.62,0.52,0.38)*(0.85+0.2*fbm(uv*6.));
  float h1=length((uv-vec2(0.35,0.55))*vec2(1.,0.8)),h2=length((uv-vec2(0.65,0.6))*vec2(1.,0.8));
  if(h1<0.11||h2<0.12)col=vec3(0.30,0.20,0.14);if((uv.y<0.42&&abs(uv.x-0.35)<0.15)||(uv.y<0.46&&abs(uv.x-0.65)<0.16))col=vec3(0.36,0.30,0.24);return col;}
 if(m==15){vec3 col=c*(0.9+0.1*fbm(uv*20.));float ln=step(0.55,fract(uv.y*34.))*step(0.3,n2(vec2(uv.x*14.,floor(uv.y*34.)*3.)));
  if(uv.x>0.08&&uv.x<0.92&&uv.y>0.08&&uv.y<0.92)col*=1.-0.28*ln;return col;}
 if(m==16)return c*(0.8+0.3*fbm(uv*20.));
 if(m==17)return c*(0.82+0.28*fbm(uv*10.));
 if(m==18){emit=0.;return c;}
 if(m==19){vec3 col=vec3(0.86,0.80,0.66)*(0.9+0.12*fbm(uv*12.));float d=length(uv-vec2(0.5,0.62));
  if(abs(d-0.2)<0.02||(abs(uv.x-0.5)<0.015&&uv.y<0.45&&uv.y>0.15))col=vec3(0.35,0.42,0.30);return col;}
 if(m==20)return c*(0.78+0.3*sin(uv.x*180.+sin(uv.y*40.)*2.)*.5+0.15)*(0.9+0.2*fbm(uv*20.));
 if(m==21)return c*(0.8+0.28*fbm(uv*35.));
 if(m==22)return c*(0.78+0.3*fbm(uv*10.))+vec3(0.05,0.03,0.01)*smoothstep(0.6,0.8,fbm(uv*4.));
 if(m==23)return c*(0.9+0.12*fbm(uv*10.));
 return c*(0.9+0.15*fbm(w.xz*4.+w.y*3.));
}
void main(){
 if(vW.y>uCut)discard;

 int m=int(vM+.5);vec3 n=normalize(vN);vec3 V=normalize(uCam-vW);if(dot(n,V)<0.&&m!=40&&m!=44&&m!=42&&m!=45)n=-n;
 if(m==42&&abs(vU.x-.5)*2.>0.3&&fract(vU.y*13.)>0.62)discard;   // fern leaflets
 if(m==45&&abs(vU.x-.5)*2.>pow(sin(vU.y*3.1416),0.8))discard;     // leaf outline
 float crownK=1.;
 if(m==37&&!inPlat(vW.xz)&&(!inField(vW.xz)||vW.y>fieldAt(vW.xz).x+2.5)){   // the forest roof reads as separate rounded tree crowns
  float dist=length(vW-uCam);float amp=smoothstep(520.,140.,dist);
  vec2 g=vW.xz/6.5;vec2 gi=floor(g);float best=9.;vec2 bc=vec2(0);float bh=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=gi+vec2(i,j);vec2 cc=c+vec2(n2(c*1.7),n2(c*2.3+4.))*0.8+0.1;float dd=length(g-cc)*(0.8+0.4*n2(c*3.1));if(dd<best){best=dd;bc=cc;bh=n2(c*5.7);}}
  vec2 dvec=(g-bc);n=normalize(n+vec3(dvec.x,0.,dvec.y)*1.4*amp);
  crownK=mix(1.,(0.62+0.5*bh)*mix(1.,0.45,smoothstep(0.45,0.95,best)),amp);}
 if(m==6){vec3 dv=normalize(vW-uCam);float az=atan(dv.z,dv.x);float el=dv.y/max(length(dv.xz),0.05);vec3 q=vec3(az*12.,1.4+el*10.,az);o=vec4(sky(q),1.);return;}
 if(m==34){vec2 q=vW.xz*vec2(1.6,2.4)+vec2(uTime*0.55,0.);float e=0.04;float h0=fbm(q),hx=fbm(q+vec2(e,0)),hz=fbm(q+vec2(0,e));
  vec2 q2=vW.xz*5.+vec2(uTime*1.3,uTime*0.2);float g0=n2(q2),gx=n2(q2+vec2(e,0)),gz=n2(q2+vec2(0,e));
  n=normalize(vec3(-(hx-h0)/e*0.06-(gx-g0)/e*0.015,1.,-(hz-h0)/e*0.06-(gz-g0)/e*0.015));}
 float emit;vec3 alb=matCol(m,vC,vU,vW,n,emit);alb*=crownK;
 if(m==2){bool outW=max(abs(vW.x),abs(vW.z))>8.4&&dot(n,normalize(vec3(vW.x,0.,vW.z)))>0.3;alb*=outW?uWallO:uWallI;}   // wall paint (Build → Paint)
 if(m==29&&vW.y>4.5)alb*=uRoofT;
 if(abs(vW.y-uKolamR.w)<0.03&&n.y>0.8){vec2 kq=(vW.xz-uKolamR.xy)/uKolamR.z;if(kq.x>0.&&kq.y>0.&&kq.x<1.&&kq.y<1.){vec4 kt=texture(uKolam,kq);alb=mix(alb,kt.rgb*0.9,kt.a);}}   // kolam on the courtyard
 float hgD=0.5,mosD=0.,wetD=0.;
 {int dk=(m==31||m==33||m==39)?1:(m==30||m==35||m==32||m==29||m==17)?2:(m==2)?3:(m==43)?5:0;
  if(m==37)dk=(inPlat(vW.xz)||!inField(vW.xz)||vW.y>fieldAt(vW.xz).x+2.5)?4:1;
  float dist=length(vW-uCam);
  if(dk>0&&uDetail>0.01&&dist<700.){
   vec3 op=vO,on=normalize(vON);float fk=smoothstep(14.,2.,dist);
   TP A=tri(op,on,0.09),B=tri(op,on,0.42),C=tri(op,on,1.8);TP F=TP(0.5,0.5,vec3(0));if(fk>0.)F=tri(op,on,6.);
   float hg=A.h*.5+B.h*.35+C.h*.15;hgD=hg;
   float bump=dk==2?1.2:dk==1?0.55:dk==3?0.25:dk==4?1.0:0.5;
   float cK=dk==3?0.:1.;vec3 dn=(A.n*.85+B.n*.65+C.n*.45*smoothstep(60.,12.,dist)*cK+F.n*.5*fk*cK)*bump*uDetail;
   n=normalize(n+dn*smoothstep(500.,80.,dist));
   float k=uDetail;
   if(dk==1){alb*=mix(1.,(0.5+1.0*hg)*mix(1.,0.72+0.56*F.h,fk),k);alb=mix(alb,alb*vec3(1.3,1.12,0.68),smoothstep(0.55,0.78,B.c*0.7+A.c*0.5)*0.4*k);}
   if(dk==2){alb*=mix(1.,0.42+1.15*hg,k);alb*=1.-0.22*smoothstep(0.22,0.05,C.h)*k;
    mosD=smoothstep(0.55,0.9,n.y)*smoothstep(0.45,0.72,B.c*0.6+A.c*0.5)*k*(m==29&&vW.y<4.?0.:1.)*(inPlat(vW.xz)&&max(abs(vW.x),abs(vW.z))<9.2&&vW.y<4.?0.:1.)*(m==29?1.6:1.);
    alb=mix(alb,vec3(0.045,0.085,0.03)*(0.6+0.8*C.h),mosD*0.7);}
   if(dk==3){alb*=mix(1.,0.82+0.36*hg,k);
    float rg=max(abs(vW.x),abs(vW.z));if(rg>8.4&&abs(n.y)<0.3&&dot(n,normalize(vec3(vW.x,0.,vW.z)))>0.4){   // rain streaks down the outside walls
     float st=smoothstep(0.5,0.78,fbm(vec2((vW.x+vW.z)*5.,vW.y*0.3)))*(0.6+0.4*smoothstep(0.4,0.7,B.c));alb*=1.-0.28*st*k;}float damp=smoothstep(0.9,0.05,vW.y+0.6)*step(9.,max(abs(vW.x),abs(vW.z)));alb=mix(alb,alb*vec3(0.62,0.6,0.5),damp*smoothstep(0.3,0.6,B.c)*k);}
   if(dk==4){alb*=mix(1.,0.5+1.1*hg,k);}
   if(dk==1||dk==2){float pd=length(vW.xz-uPond.xy);wetD=smoothstep(uPond.z+1.6,uPond.z+0.3,pd)*smoothstep(uPond.w+0.5,uPond.w+0.05,vW.y);alb*=1.-0.42*wetD;}   // dark, wet stones and mud at the waterline
   if(dk==5){alb*=mix(1.,0.55+0.9*C.h,k);}
  }}alb=mix(alb,uTint.rgb,uTint.a);if(uOff>.5&&(emit>.5||m==18)){emit=0.;alb*=m==8?0.05:0.35;}
 float dk=dab(vW,n)*(uPaint+0.55*uArc*smoothstep(70.,20.,length(vW-uCam)))*(m==2?0.55:1.);alb*=0.94+0.12*dk;alb=mix(alb,alb*vec3(1.07,0.98,0.9),dk*0.25*uPaint);
 if(emit>.5){o=vec4(alb*(0.4+uLampFl*3.2),1.);return;}
 vec3 lp=vL.xyz/vL.w*.5+.5;float sh=0.;
 if(lp.z>1.||lp.x<0.||lp.x>1.||lp.y<0.||lp.y>1.)sh=1.;else{vec2 ts=vec2(1.5/uSmSize);
  for(int i=0;i<2;i++)for(int j=0;j<2;j++)sh+=texture(uShadow,vec3(lp.xy+(vec2(i,j)-.5)*ts,lp.z-0.0008));sh/=4.;}
 vec2 lq=vL.xy/vL.w*uLExt;float t=uTime*(0.25+uWind*1.2);
 float dp=fbm(lq*1.3+vec2(sin(t*.7),cos(t*.53))*0.1*(0.3+uWind));
 float ringD=max(abs(vW.x),abs(vW.z));float dap=mix(1.,smoothstep(0.40,0.58,dp),uDap*(1.-smoothstep(9.6,11.5,ringD))*(m==29?0.:1.));
 float ndl=dot(n,uSun);float bn=(n2(vW.xz*2.1+vW.y*1.3)-.5)*0.14;   // light falls off in soft painted bands with brushy edges
 float diff=mix(smoothstep(-0.02,0.3,ndl),smoothstep(-0.02+bn,0.08+bn,ndl)*0.6+smoothstep(0.38+bn,0.5+bn,ndl)*0.4,uToon);
 float lit=sh*dap*diff;
 float under=0.;if(!inPlat(vW.xz)&&inField(vW.xz)){vec4 F=fieldAt(vW.xz);under=smoothstep(0.3,0.8,F.y)*step(vW.y,F.z-1.5);}
 lit*=mix(1.,smoothstep(0.6,0.78,fbm(vW.xz*0.22+vec2(uTime*0.015,0.)))*0.85,under);     // deep forest: only flecks of sun reach the floor
 vec3 sun=uSunC*lit*mix(vec3(1),uLitHue,uArc);
 float ring=max(abs(vW.x),abs(vW.z));float roofY=ring>7.?8.8-1.175*(ring-7.):8.8-0.8*(7.-ring);
 float indoor=step(ring,9.15)*step(vW.y,roofY-0.05)*smoothstep(2.6,3.6,ring);
  vec3 fill=uSky*(0.5+0.3*n.y)*mix(1.,0.4,indoor);
 vec3 amb=mix(uAmb*vec3(1.2,0.85,0.58),uAmb*vec3(0.72,0.66,0.62),n.y*.5+.5);
 float ao=1.-0.5*under;
 vec3 lamp=vec3(0),ll=vec3(0,1,0);float dl=9.;vec3 lampC=vec3(0);
 for(int i=0;i<6;i++){vec3 tl=uLampP[i]-vW;float d=length(tl);vec3 l=tl/d;lamp+=uLampC[i]*(max(dot(n,l),0.)*.8+.2)/(1.+d*d*2.2);if(d<dl){dl=d;ll=l;lampC=uLampC[i];}}
 vec3 col=alb*(sun*(0.42+0.58*indoor)+(fill+amb)*ao*mix(vec3(1),uShHue*0.92,uArc*0.85)+lamp*(1.+uArc*0.35));   // Arcane: cool, deeper fill; warm lamps glow a bit more
 float fres=pow(1.-max(dot(n,V),0.),3.);
 col+=alb*fres*(uSunC*0.05+uSky*0.12+lampC*0.04)*ao;
 {float gls=(m==47)?0.4:(m==29)?0.55:(m==1)?0.3:(m==30||m==35||m==32)?0.12:(m==13||m==40||m==42)?0.28:(m==17)?0.2:(m==4||m==5||m==12||m==21||m==25)?0.0:0.06;
  gls=max(gls,uRain*0.5*(1.-indoor)*step(0.3,n.y)*(m==34?0.:1.))+mosD*0.1+wetD*0.5;   // wet in the rain
  if(gls>0.01){vec3 hv=normalize(uSun+V);col+=uSunC*pow(max(dot(n,hv),0.),mix(8.,80.,gls))*gls*lit*0.8;
   col+=(uSky*0.45+uSunC*0.02)*pow(1.-max(dot(n,V),0.),3.)*gls*0.7*ao;}}       // a sheen of sky at grazing angles
 if(m==16||m==18){vec3 hv=normalize(uSun+V);col+=uSunC*pow(max(dot(n,hv),0.),40.)*0.5*lit+lampC*pow(max(dot(n,normalize(ll+V)),0.),30.)*0.4/(1.+dl*dl*3.);}
 if(m==18)col+=c18(alb);
 if(m==40||m==44||m==42||m==45)col+=alb*uSunC*(0.06+0.45*pow(max(dot(-V,uSun),0.),4.))*sh*vU.y*(1.-under*0.7);   // light glowing through blades
 col=mix(col,col*mix(uShTint,uShHue,uArc),(1.-lit)*(uShTintK+0.3*uArc)*(1.-indoor*0.5*(1.-uArc*0.6)));     // shadows turn cool (teal/violet by time of day), not grey
 if(uArc>0.01){float lc=dot(col,vec3(.299,.587,.114));col=max(mix(vec3(lc),col,1.+uArc*(0.1+0.28*(1.-lit))),0.);}   // Arcane: rich, saturated shadows
 col+=alb*(uSky*0.5+uSunC*0.06)*pow(fres,1.5)*uRim*(1.-indoor);                 // a soft rim of sky light on silhouettes
 col+=uRimC*pow(fres,1.4)*uArc*(0.3+0.7*lit)*(1.-indoor*0.6);                  // Arcane: coloured edge light (gold, teal, magenta by time of day)
 if(uRain>0.05&&indoor<0.5&&n.y>0.8&&(m==31||m==33||m==30||m==35||m==1)){float pm=smoothstep(0.6,0.7,fbm(vW.xz*0.45+3.))*smoothstep(0.85,0.97,n.y)*min(1.,uRain);
  col*=1.-0.3*min(1.,uRain);vec3 r=reflect(-V,vec3(0.,1.,0.)+vec3(sin(vW.x*9.+uTime*3.),0.,cos(vW.z*8.+uTime*2.7))*0.02);vec3 skyc=mix(uHor,uTop,clamp(r.y*2.,0.,1.))*uSkyExp*0.32;
  col=mix(col,skyc,pm*0.75);}
 if(m==34){vec3 r=reflect(-V,n);float fw=0.1+0.9*pow(1.-max(dot(n,V),0.),4.);vec3 skyc=mix(uHor,uTop,clamp(r.y*2.,0.,1.))*uSkyExp*0.3;
  // painted water: how deep it looks, light nets near the edge, foam where it meets the bank, streaks where it flows
  float dep=1.5;vec2 fl=vec2(1,0);
  if(!inPlat(vW.xz)&&inField(vW.xz)){float g0=fieldAt(vW.xz).x;dep=clamp(vW.y-g0+0.15,0.,3.);
   vec2 gr=vec2(fieldAt(vW.xz+vec2(3,0)).x-fieldAt(vW.xz-vec2(3,0)).x,fieldAt(vW.xz+vec2(0,3)).x-fieldAt(vW.xz-vec2(0,3)).x);fl=length(gr)>0.02?-normalize(gr):vec2(0.7,0.7);}
  vec3 shallow=vec3(0.16,0.30,0.26),deep=vec3(0.03,0.08,0.10);vec3 wc=mix(shallow,deep,smoothstep(0.1,1.6,dep))*(uSunC*0.12*sh+uSky*0.55+uAmb*0.3);
  col=wc;
  vec2 cq=vW.xz*1.3+vec2(uTime*0.25,uTime*0.18);vec2 ci=floor(cq);float cm=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=ci+vec2(i,j);vec2 pp=c+0.5+0.4*sin(uTime*0.8+6.28*vec2(h21(c),h21(c+3.)));cm=min(cm,length(cq-pp));}
  col+=uSunC*smoothstep(0.32,0.5,cm)*0.05*sh*(1.-smoothstep(0.2,1.2,dep));        // sun nets in the shallows
  float s1=fbm(vec2(dot(vW.xz,fl)*0.8-uTime*1.6,dot(vW.xz,vec2(-fl.y,fl.x))*5.));
  col+=vec3(0.7,0.75,0.75)*uSkyExp*0.06*smoothstep(0.62,0.78,s1)*step(1.,length(fl));
  float foam=smoothstep(0.35,0.0,dep)*smoothstep(0.35,0.65,fbm(vW.xz*vec2(4.,5.)+vec2(uTime*0.4,0.)));
  foam+=smoothstep(0.64,0.8,fbm(vW.xz*vec2(3.,7.)+vec2(uTime*0.9,0.)))*0.3;
  for(int i=0;i<4;i++){float ag=uTime-uSplash[i].z;if(ag<0.||ag>4.)continue;float dd=length(vW.xz-uSplash[i].xy);float rr=ag*0.9;
   fw+=sin((dd-rr)*16.)*smoothstep(0.35,0.,abs(dd-rr))*exp(-ag*0.9)*0.35;}            // rings spreading from a splash
  col=mix(col,skyc,clamp(fw,0.,1.)*0.75)+uSunC*pow(max(dot(r,uSun),0.),150.)*2.5*sh;
  col=mix(col,vec3(0.78,0.82,0.8)*(uSkyExp*0.35+uSunC.g*0.08*sh),clamp(foam,0.,1.)*0.7);}
 col=atmos(col,vW);
 col+=uHi*vec3(0.5,0.34,0.1)*(0.15+fres*1.5);
 if(uGhost>0.5){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.)discard;col=mix(col,vec3(1.,.8,.45)*1.3,.5);}   // placing preview: see-through ghost
 o=vec4(col,1.);
}`.replace('if(m==18)col+=c18(alb);', 'if(m==18)col+=alb*lampC*0.35/(1.+dl*dl*4.);');

const VS_QUAD = `#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 vUv;
void main(){vec2 p=P[gl_VertexID];vUv=p*.5+.5;gl_Position=vec4(p,0,1);}`;

const FS_FINAL = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;
uniform sampler2D uScene,uDepth,uBloom,uShafts,uAO;uniform float uAOk;uniform vec3 uCam,uSun,uSunC;uniform vec2 uRes;
uniform float uStroke,uGrain,uSat,uExpo,uBloomI,uTime,uWarm,uMotes,uFlash,uContr,uBW,uBars,uInk,uSharp;uniform vec3 uShT,uHiT,uLift;
${GLSL_NOISE}
// log depth: precise from 6 cm to 3 km, no fighting between near-coplanar surfaces far away
uniform float uLogK,uNear,uFar;uniform mat4 uInvVP;
float linD(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 wpos(vec2 uv,float w){vec4 a=uInvVP*vec4(uv*2.-1.,-1.,1.);a/=a.w;vec4 b=uInvVP*vec4(uv*2.-1.,1.,1.);b/=b.w;return mix(a.xyz,b.xyz,clamp((w-uNear)/(uFar-uNear),0.,1.));}

vec3 lic(vec2 uv){ // smear the painted image along its edges: brush strokes
 if(uStroke<0.05)return texture(uScene,uv).rgb;
 vec2 tx=1./uRes;
 #define LL(o) log(1.+lum(texture(uScene,uv+(o)*tx).rgb))
 float a=LL(vec2(-1,1)),b=LL(vec2(0,1)),c=LL(vec2(1,1)),d=LL(vec2(-1,0)),f=LL(vec2(1,0)),g=LL(vec2(-1,-1)),h=LL(vec2(0,-1)),k=LL(vec2(1,-1));
 vec2 gr=vec2(c+2.*f+k-a-2.*d-g,a+2.*b+c-g-2.*h-k);float gl=length(gr);
 vec2 px=uv*uRes;float wob=(n2(px*0.015)-.5)*1.2;
 vec2 t=gl>0.02?vec2(-gr.y,gr.x)/gl:vec2(cos(0.8+wob),sin(0.8+wob));
 t=mat2(cos(wob*.5),-sin(wob*.5),sin(wob*.5),cos(wob*.5))*t;
 float len=uStroke*(1.5+2.5*n2(px*0.04+7.));vec3 acc=texture(uScene,uv).rgb;float W=1.;
 for(int i=1;i<=4;i++){float fi=float(i)/4.*len,wi=1.-float(i)/5.;acc+=texture(uScene,uv+t*fi*tx).rgb*wi;acc+=texture(uScene,uv-t*fi*tx).rgb*wi;W+=2.*wi;}
 vec3 col=acc/W;
 vec2 q=vec2(dot(px,t),dot(px,vec2(-t.y,t.x)));float st=n2(q*vec2(0.09,0.55))-.5;
 return col*(1.+st*0.14*uStroke);
}
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);}
void main(){
 vec2 uv=vUv;vec3 col=lic(uv);
 {vec2 tx=1./uRes;vec3 cE=texture(uScene,uv+vec2(tx.x,0)).rgb,cW=texture(uScene,uv-vec2(tx.x,0)).rgb,cN=texture(uScene,uv+vec2(0,tx.y)).rgb,cS=texture(uScene,uv-vec2(0,tx.y)).rgb;
  float lc=lum(col),lE=lum(cE),lW=lum(cW),lN=lum(cN),lS=lum(cS);float lo=min(lc,min(min(lE,lW),min(lN,lS))),hi=max(lc,max(max(lE,lW),max(lN,lS)));
  float ctr=(hi-lo)/max(hi,0.08);
  // edge smoothing (FXAA-style): blend along the edge so stair-stepped silhouettes don't crawl or flicker as you move
  if(ctr>0.12){vec2 d=abs(lN-lS)>abs(lE-lW)?vec2(tx.x,0):vec2(0,tx.y);vec3 ea=(texture(uScene,uv+d*0.75).rgb+texture(uScene,uv-d*0.75).rgb)*.5;col=mix(col,ea,clamp((ctr-0.12)*1.6,0.,0.55));}
  vec3 bl=(cE+cW+cN+cS)*.25;col=max(col+(col-bl)*uSharp*(1.-smoothstep(0.1,0.35,ctr)),vec3(0));}   // gentle crispness on surfaces, not on edges
 col*=mix(1.,texture(uAO,uv).r,uAOk);
 // ink lines on silhouettes: where the distance jumps
 if(uInk>0.01){vec2 tx=1./uRes;float z=linD(texture(uDepth,uv).r);
  float z1=linD(texture(uDepth,uv+vec2(tx.x,0)).r),z2=linD(texture(uDepth,uv-vec2(tx.x,0)).r),z3=linD(texture(uDepth,uv+vec2(0,tx.y)).r),z4=linD(texture(uDepth,uv-vec2(0,tx.y)).r);
  float e=max(max(abs(z1-z),abs(z2-z)),max(abs(z3-z),abs(z4-z)))/max(z,0.1);float ink=smoothstep(0.06,0.16,e)*smoothstep(60.,8.,z)*(0.7+0.3*n2(uv*uRes*0.08));
  col=mix(col,col*vec3(0.32,0.25,0.28),ink*uInk);}
 vec3 sh=texture(uShafts,uv).rgb;col+=sh;
 // dust motes drifting in the light
 vec2 px=uv*uRes;vec2 mc=floor((px+vec2(sin(uTime*.3+px.y*.01)*6.,uTime*-5.))/3.);
 col+=vec3(1.,.85,.6)*step(0.9975,h21(mc))*clamp(lum(sh)*4.-0.1,0.,1.)*uMotes*1.5;
 col+=texture(uBloom,uv).rgb*uBloomI;
 col*=uExpo*(1.+uFlash);
 col=aces(col);
 col*=mix(vec3(1),vec3(1.07,1.0,0.86),uWarm);
 float L=lum(col);col=mix(vec3(L),col,uSat);
 col=col*0.95+vec3(0.03,0.015,0.008);
 col=pow(clamp(col,0.,1.),vec3(1./2.2));
 // colour grade: split toning, lift, contrast, black and white
 {float g=lum(col);col*=mix(uShT,uHiT,smoothstep(0.05,0.85,g));col+=uLift*(1.-col);col=(col-.5)*uContr+.5;g=lum(col);col=mix(col,vec3(g),uBW);}
 // canvas texture: fixed to the screen, so it never crawls
 float br=fbm(vec2(px.x*0.012+px.y*0.006,px.y*0.05))-.5;float pa=fbm(px*0.35)-.5;
 col*=1.+(br*0.06+pa*0.05)*uGrain*2.;
 vec2 q=uv-.5;col*=1.-dot(q,q)*0.55;
 col+=(h21(px)-.5)*uGrain*0.035;
 if(uBars>0.&&(uv.y<uBars||uv.y>1.-uBars))col=vec3(0);
 o=vec4(col,1);
}`;

// light shafts at half resolution: march toward the camera through the sun's shadow map (house, trees, windows)
const FS_SHAFT = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec2 vUv;out vec4 o;
uniform sampler2D uDepth;uniform sampler2DShadow uShadow;uniform mat4 uLVP;uniform vec3 uCam,uSun,uSunC;uniform vec2 uRes;
uniform float uSteps,uRays,uTime,uDap,uLExt,uWind,uFog,uIndoor;
${GLSL_NOISE}
// log depth: precise from 6 cm to 3 km, no fighting between near-coplanar surfaces far away
uniform float uLogK,uNear,uFar;uniform mat4 uInvVP;
float linD(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 wpos(vec2 uv,float w){vec4 a=uInvVP*vec4(uv*2.-1.,-1.,1.);a/=a.w;vec4 b=uInvVP*vec4(uv*2.-1.,1.,1.);b/=b.w;return mix(a.xyz,b.xyz,clamp((w-uNear)/(uFar-uNear),0.,1.));}

float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}
void main(){
 if(uRays<0.01||dot(uSunC,vec3(1))<0.02){o=vec4(0);return;}
 float w=min(linD(texture(uDepth,vUv).r),40.);vec3 wp=wpos(vUv,w);vec3 rd=wp-uCam;float len=length(rd);rd/=max(len,1e-4);
 float stp=len/uSteps,jit=ign(gl_FragCoord.xy),acc=0.,t=uTime*(0.25+uWind*1.2);
 for(int i=0;i<32;i++){if(float(i)>=uSteps)break;vec3 p=uCam+rd*stp*(float(i)+jit);
  vec4 lp=uLVP*vec4(p,1.);vec3 l=lp.xyz/lp.w*.5+.5;if(l.x<0.||l.y<0.||l.x>1.||l.y>1.)continue;float s=texture(uShadow,vec3(l.xy,l.z-0.001));
  vec2 lq=(lp.xy/lp.w)*uLExt;vec2 qq=lq*1.3+vec2(sin(t*.7),cos(t*.53))*0.1*(0.3+uWind);float dp=0.5*n2(qq)+0.25*n2(qq*2.03+vec2(1.7,9.2))+0.19;
  float rg=max(abs(p.x),abs(p.z));float inside=step(rg,9.)*step(2.6,rg);
  acc+=s*mix(1.,smoothstep(0.40,0.58,dp),uDap)*mix(0.05+0.2*uFog,1.,inside);}
 acc*=stp;float ph=0.3+0.7*pow(max(dot(rd,uSun),0.),3.);
 o=vec4(uSunC*acc*ph*uRays*0.03,1.);
}`;
// depth-aware blur of the half-res shafts (hides the step dither)
// soft shadowing in corners and creases, at half resolution, from the depth buffer
const FS_SSAO = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uDepth;uniform mat4 uVP;uniform vec2 uRes;uniform float uRad,uTime,uSamp;
uniform float uLogK,uNear,uFar;uniform mat4 uInvVP;
float linD(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 wpos(vec2 uv,float w){vec4 a=uInvVP*vec4(uv*2.-1.,-1.,1.);a/=a.w;vec4 b=uInvVP*vec4(uv*2.-1.,1.,1.);b/=b.w;return mix(a.xyz,b.xyz,clamp((w-uNear)/(uFar-uNear),0.,1.));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}
void main(){
 float w=linD(texture(uDepth,vUv).r);if(w>120.){o=vec4(1);return;}
 vec2 e=1./uRes;vec3 p=wpos(vUv,w),px=wpos(vUv+vec2(e.x,0),linD(texture(uDepth,vUv+vec2(e.x,0)).r)),py=wpos(vUv+vec2(0,e.y),linD(texture(uDepth,vUv+vec2(0,e.y)).r));
 vec3 n=normalize(cross(px-p,py-p));vec3 cam=wpos(vUv,uNear);if(dot(n,cam-p)<0.)n=-n;
 vec3 t=normalize(abs(n.y)<0.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);
 float R=uRad*(0.6+w*0.02),occ=0.,a0=ign(gl_FragCoord.xy)*6.2832;
 for(int i=0;i<12;i++){if(float(i)>=uSamp)break;float fi=(float(i)+0.5)/uSamp;float a=a0+float(i)*2.39996;float r=sqrt(fi);
  vec3 d=(t*cos(a)*r+b*sin(a)*r)*0.85+n*(0.25+0.75*(1.-fi));vec3 q=p+d*R*fi;
  vec4 c=uVP*vec4(q,1.);if(c.w<=0.)continue;vec2 su=c.xy/c.w*.5+.5;if(su.x<0.||su.y<0.||su.x>1.||su.y>1.)continue;
  float sw=linD(texture(uDepth,su).r);float dz=c.w-sw;occ+=step(0.03*c.w*0.02+0.02,dz)*smoothstep(R*1.6,R*0.4,dz);}
 float ao=1.-occ/uSamp;o=vec4(vec3(pow(ao,1.6)),1);}`;

const FS_SHBLUR = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uTex,uDepth;uniform vec2 uTexel;
// log depth: precise from 6 cm to 3 km, no fighting between near-coplanar surfaces far away
uniform float uLogK,uNear,uFar;uniform mat4 uInvVP;
float linD(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 wpos(vec2 uv,float w){vec4 a=uInvVP*vec4(uv*2.-1.,-1.,1.);a/=a.w;vec4 b=uInvVP*vec4(uv*2.-1.,1.,1.);b/=b.w;return mix(a.xyz,b.xyz,clamp((w-uNear)/(uFar-uNear),0.,1.));}

void main(){float z0=linD(texture(uDepth,vUv).r);vec3 a=vec3(0);float W=0.;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 uv=vUv+vec2(i,j)*uTexel;float z=linD(texture(uDepth,uv).r);float w=exp(-float(i*i+j*j)*0.25)/(1.+abs(z-z0)/max(z0,0.1)*20.);a+=texture(uTex,uv).rgb*w;W+=w;}
 o=vec4(a/W,1);}`;
// bloom: a soft-knee bright pass, then a chain of 13-tap downsamples and tent upsamples (smooth, wide glow without flicker)
const FS_DOWN = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uTexel;uniform float uFirst;
vec3 S(vec2 o2){return texture(uTex,vUv+o2*uTexel).rgb;}
void main(){vec3 a=S(vec2(-2,-2)),b=S(vec2(0,-2)),c=S(vec2(2,-2)),d=S(vec2(-1,-1)),e=S(vec2(1,-1)),f=S(vec2(-2,0)),g=S(vec2(0,0)),h=S(vec2(2,0)),i=S(vec2(-1,1)),j=S(vec2(1,1)),k=S(vec2(-2,2)),l=S(vec2(0,2)),m=S(vec2(2,2));
 vec3 r=(d+e+i+j)*0.125+(a+b+f+g)*0.03125+(b+c+g+h)*0.03125+(f+g+k+l)*0.03125+(g+h+l+m)*0.03125;
 if(uFirst>0.5){float br=max(r.r,max(r.g,r.b));float sk=clamp(br-0.7,0.,0.6);sk=sk*sk/1.2;r*=max(sk,br-1.)/max(br,1e-4);r=min(r,vec3(40.));}
 o=vec4(r,1);}`;
const FS_UP = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uTexel;
vec3 S(vec2 o2){return texture(uTex,vUv+o2*uTexel).rgb;}
void main(){vec3 r=S(vec2(0,0))*4.+(S(vec2(-1,0))+S(vec2(1,0))+S(vec2(0,-1))+S(vec2(0,1)))*2.+S(vec2(-1,-1))+S(vec2(1,-1))+S(vec2(-1,1))+S(vec2(1,1));o=vec4(r/16.*0.9,1);}`;

const FS_DOF = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uScene,uDepth;uniform vec2 uRes;uniform float uK,uFocus,uMaxR;
uniform float uLogK,uNear,uFar;uniform mat4 uInvVP;
float linD(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 wpos(vec2 uv,float w){vec4 a=uInvVP*vec4(uv*2.-1.,-1.,1.);a/=a.w;vec4 b=uInvVP*vec4(uv*2.-1.,1.,1.);b/=b.w;return mix(a.xyz,b.xyz,clamp((w-uNear)/(uFar-uNear),0.,1.));}
float lin(vec2 uv){return linD(texture(uDepth,uv).r);}
float coc(float z){return min(uMaxR,uK*abs(z-uFocus)/max(z,0.01));}
void main(){
 float z0=lin(vUv),r0=coc(z0);vec3 c0=texture(uScene,vUv).rgb;
 vec3 acc=c0;float W=1.;float R=max(r0,0.);
 // let a blurred foreground spill over sharp background
 for(int i=0;i<6;i++){float a=float(i)*1.047;vec2 uv=vUv+vec2(cos(a),sin(a))*uMaxR*0.6/uRes;float z=lin(uv);if(z<z0)R=max(R,coc(z)*0.6);}
 if(R<0.6){o=vec4(c0,1);return;}
 for(int i=1;i<40;i++){float fi=float(i);float rr=sqrt(fi/40.)*R;float a=fi*2.39996;
  vec2 uv=vUv+vec2(cos(a),sin(a))*rr/uRes;float z=lin(uv);float cs=coc(z);
  float w=z<z0?smoothstep(rr-1.,rr+1.,cs*1.2+0.5):smoothstep(rr-1.,rr+1.,min(cs,r0)*1.2+0.5);
  acc+=texture(uScene,uv).rgb*w;W+=w;}
 o=vec4(acc/W,1);
}`;
// motion blur from camera movement: each pixel is smeared along the path it moved since the last frame
const FS_MB = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uScene,uDepth;uniform mat4 uPrevVP;uniform float uShutter;uniform vec2 uRes;
uniform float uLogK,uNear,uFar;uniform mat4 uInvVP;
float linD(float d){float z=d*2.-1.;return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear));}
vec3 wpos(vec2 uv,float w){vec4 a=uInvVP*vec4(uv*2.-1.,-1.,1.);a/=a.w;vec4 b=uInvVP*vec4(uv*2.-1.,1.,1.);b/=b.w;return mix(a.xyz,b.xyz,clamp((w-uNear)/(uFar-uNear),0.,1.));}
void main(){
 vec4 wp=vec4(wpos(vUv,linD(texture(uDepth,vUv).r)),1.);
 vec4 pp=uPrevVP*vec4(wp.xyz,1.);vec2 puv=pp.xy/pp.w*.5+.5;vec2 v=(vUv-puv)*uShutter;
 float l=length(v*uRes);if(l>uRes.y*0.06)v*=uRes.y*0.06/l;
 if(l<0.75){o=texture(uScene,vUv);return;}
 vec3 acc=vec3(0);for(int i=0;i<10;i++){float t=float(i)/9.-.5;acc+=texture(uScene,vUv+v*t).rgb;}
 o=vec4(acc/10.,1);
}`;

const FS_KUW = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uScene;uniform vec2 uRes;uniform float uBrush;
vec3 kuw(vec2 uv){
 int R=int(uBrush+.5);if(R<1)return texture(uScene,uv).rgb;
 vec2 tx=1./uRes;vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0);
 for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){vec3 c=texture(uScene,uv+vec2(i,j)*tx).rgb;c=c/(1.+c);vec3 c2=c*c;
  if(i<=0&&j<=0){m0+=c;s0+=c2;}if(i>=0&&j<=0){m1+=c;s1+=c2;}if(i<=0&&j>=0){m2+=c;s2+=c2;}if(i>=0&&j>=0){m3+=c;s3+=c2;}}
 float n=float((R+1)*(R+1));vec3 res;float best;vec3 mu,v;float sv;
 mu=m0/n;v=abs(s0/n-mu*mu);best=v.r+v.g+v.b;res=mu;
 mu=m1/n;v=abs(s1/n-mu*mu);sv=v.r+v.g+v.b;if(sv<best){best=sv;res=mu;}
 mu=m2/n;v=abs(s2/n-mu*mu);sv=v.r+v.g+v.b;if(sv<best){best=sv;res=mu;}
 mu=m3/n;v=abs(s3/n-mu*mu);sv=v.r+v.g+v.b;if(sv<best){best=sv;res=mu;}
 return res/max(1.-res,vec3(0.001));
}
uniform float uMixK;
void main(){vec3 a=texture(uScene,vUv).rgb;o=vec4(mix(a,kuw(vUv),uMixK),1);}`;

// one tileable detail texture, made at load: rg = slope, b = height, a = mottling
const FS_DETAIL = `#version 300 es
precision highp float;in vec2 vUv;out vec4 o;uniform float uN;
float hp(vec2 p,float per){p=mod(p,per);return fract(sin(dot(p,vec2(127.1,311.7))+per)*43758.5453);}
float tn(vec2 p,float per){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hp(i,per),hp(i+vec2(1,0),per),f.x),mix(hp(i+vec2(0,1),per),hp(i+vec2(1,1),per),f.x),f.y);}
float tf(vec2 uv,float per,int n){float a=.5,s=0.,pr=per;for(int i=0;i<6;i++){if(i>=n)break;s+=a*tn(uv*pr+float(i)*7.3,pr);pr*=2.;a*=.5;}return s/(1.-2.*a);}
float tw(vec2 uv,float per){vec2 p=uv*per,i=floor(p),f=p-i;float d=9.,d2=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y);vec2 q=vec2(x,y)+vec2(hp(c,per),hp(c+17.,per))-f;float l=dot(q,q);if(l<d){d2=d;d=l;}else if(l<d2)d2=l;}
 return sqrt(d2)-sqrt(d);}
float H(vec2 uv){float a=tf(uv,6.,6);float cell=smoothstep(0.,0.45,tw(uv,9.));float pit=smoothstep(0.06,0.,tw(uv,23.))*0.03;
 return clamp(a*0.85+cell*0.15-pit,0.,1.);}
void main(){vec2 uv=gl_FragCoord.xy/uN;float e=1./uN;
 float h=H(uv),hx=H(uv+vec2(e,0)),hy=H(uv+vec2(0,e));vec2 sl=vec2(h-hx,h-hy)*uN*0.008;
 float mo=tf(uv+3.7,4.,5);
 o=vec4(clamp(sl*.5+.5,0.,1.),h,mo);}`;

const VS_PT = `#version 300 es
layout(location=0) in vec4 aP;uniform mat4 uVP;uniform vec2 uRes;out float vA;out float vLZ;
void main(){gl_Position=uVP*vec4(aP.xyz,1.);vLZ=1.+gl_Position.w;float life=aP.w;vA=clamp(life,0.,1.)*(1.-life*.5);gl_PointSize=uRes.y*(0.06+0.08*(1.-life))/max(gl_Position.w,0.2);}`;
const FS_PT = `#version 300 es
precision highp float;in float vA;in float vLZ;out vec4 o;uniform vec3 uCol;uniform float uLogK;
void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.0,length(d))*vA*0.35;o=vec4(uCol*a,a);}`;
