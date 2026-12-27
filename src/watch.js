import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { works, me } from './data.js';

export const S = 15, Z0 = -24, PW = 6.4, PH = 4, DIAL = [0, 3.4], R = 7.2;   // layer spacing, first layer, screen size, dial centre and radius
export const layerZ = i => Z0 - S*i;
const TAU = Math.PI*2;

// ---- light: one photographic studio, written as a function, reflected by every part
const COMMON = `
precision highp sampler2DShadow;
uniform sampler2DShadow uShM;uniform mat4 uShP;uniform vec2 uShR;uniform vec2 uLt,uFog,uRes;uniform sampler2D uEnv;uniform float uT;varying vec3 vL,vNl,vW,vX,vY,vN;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float ns(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y);}
float shade(vec3 N){vec3 q=(uShP*vec4(vW+N*uShR.y,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>.999)return 1.;float s=0.,t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
  for(int i=0;i<7;i++){float r=sqrt((float(i)+.5)/7.)*uShR.x*(1.+.0*q.z),a=float(i)*2.39996+t;s+=textureLod(uShM,vec3(q.xy+r*vec2(cos(a),sin(a)),q.z-.0006),0.);}return s/7.;}
vec3 bg(){vec2 u=gl_FragCoord.xy/uRes-vec2(.5,.52);return mix(vec3(.018,.062,.046),vec3(.0035,.0115,.009),smoothstep(0.,.92,length(u*vec2(max(uRes.x/uRes.y,.8),1.))));}
vec3 env(vec3 d,float r){d.xy-=uLt*max(d.z,0.);d/=abs(d.x)+abs(d.y)+abs(d.z);vec2 u=d.z>=0.?d.xy:(1.-abs(d.yx))*vec2(d.x>=0.?1.:-1.,d.y>=0.?1.:-1.);u=clamp(u*.5+.5,.002,.998);return textureLod(uEnv,vec2((u.x+(r<.11?0.:r<.3?1.:2.))/3.,u.y),0.).rgb;}
vec3 fan(vec3 N,vec3 G,vec3 V,float s,float r){vec3 a=vec3(0.);float w=0.;for(int j=-3;j<=3;j++){float x=float(j)/3.,k=exp(-x*x*1.8);a+=k*env(reflect(-V,normalize(N+G*x*s)),r);w+=k;}return a/w;}
vec3 finish(vec3 c){c=c*(1.+c*.10)/(1.+c*.24);return mix(c,bg(),smoothstep(uFog.x,uFog.y,length(cameraPosition-vW)));}
`;
// the studio, photographed once at three softnesses
const STUDIO = `uniform vec2 uLt;varying vec2 v;
float bx(vec2 p,vec2 b,float r){vec2 a=1.-smoothstep(b-r,b+r,abs(p));return a.x*a.y;}
vec3 env(vec3 d,float r){
  vec3 c=mix(vec3(.012,.022,.018),vec3(.17,.20,.19),smoothstep(-.7,.95,d.y))+vec3(.10,.105,.10)*smoothstep(-.1,.7,d.z);
  if(d.z>.03){vec2 p=d.xy/d.z-uLt;vec2 k=p-vec2(-.62,.52);c+=vec3(2.05,1.96,1.80)*bx(k,vec2(.50,.36),r)*(.62+.38*clamp(.5-k.x*.9+k.y*.7,0.,1.));c*=1.-.55*bx(p-vec2(.12,.30),vec2(.13,.75),r+.05);vec2 q=mat2(.94,-.34,.34,.94)*p;c+=vec3(.95,1.02,1.06)*bx(q-vec2(.62,0.),vec2(.10,1.5),r);}
  if(d.y>.04){vec2 q=d.xz/d.y;c+=vec3(1.35,1.32,1.25)*bx(q-vec2(uLt.x,.35),vec2(1.1,.42),r);}
  if(abs(d.x)>.04){vec2 q=d.yz/abs(d.x);c+=(d.x<0.?vec3(1.15,1.1,1.02):vec3(.42,.52,.52))*bx(q-vec2(.1,.25),vec2(1.,.22),r);}
  return c;
}
void main(){float t=floor(v.x*3.);vec2 u=vec2(fract(v.x*3.),v.y)*2.-1.;vec3 d=vec3(u,1.-abs(u.x)-abs(u.y));if(d.z<0.)d.xy=(1.-abs(d.yx))*vec2(d.x>=0.?1.:-1.,d.y>=0.?1.:-1.);gl_FragColor=vec4(env(normalize(d),t<.5?.06:t<1.5?.145:.45),1.);}`;
const VS = `varying vec3 vL,vNl,vW,vX,vY,vN;varying vec2 vUv;
void main(){vL=position;vNl=normal;vUv=uv;mat3 m=mat3(modelMatrix);vX=normalize(m*vec3(1,0,0));vY=normalize(m*vec3(0,1,0));vN=normalize(m*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const METAL = `${COMMON}
uniform vec3 uCol;
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c;if(dot(N,V)<0.)N=-N;float face=step(.92,abs(vNl.z)),nv=max(dot(N,V),0.),px=fwidth(vL.x)+fwidth(vL.y);
  #if FIN==1
  if(face>.5){float l=length(vL.xy);vec2 r=vL.xy/max(l,.001);float g=(ns(l*46.)-.5)+(ns(l*130.)-.5)*.8,fd=smoothstep(.05,.008,px);vec3 G=vX*r.x+vY*r.y;c=fan(normalize(N+G*g*.035*fd),G,V,.58,.13)*(1.+g*.16*fd);}else c=env(reflect(-V,N),.07);
  #elif FIN==2
  if(face>.5){vec2 p=mat2(.82,.57,-.57,.82)*vL.xy;float k=p.x/.62,f=fract(k)-.5;float a=ns(length(vec2(f*2.2,fract(p.y*.0+.5)))*20.+p.y*26.);vec3 A=normalize(vX*.82+vY*.57);c=fan(normalize(N+A*f*.62),A,V,.20,.14)*(1.+(a-.5)*.13*smoothstep(.06,.01,px));c*=mix(.74,1.,smoothstep(.5,.44,abs(f)));}else c=env(reflect(-V,N),.07);
  #elif FIN==3
  if(face>.5){vec2 q=vL.xy/.42,b=floor(q),o=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=q-(b+vec2(float(x),float(y))+.5);if(length(e)<.74)o=e;}float l=length(o);vec2 r=o/max(l,.001);c=fan(N,vX*r.x+vY*r.y,V,.55,.16)*(.86+.22*smoothstep(.74,.2,l))*(1.+(ns(l*24.)-.5)*.14);}else c=env(reflect(-V,N),.07);
  #elif FIN==5
  vec2 r5=vL.xy/max(length(vL.xy),.001);vec3 T5=vY*r5.x-vX*r5.y,G5=normalize(cross(N,T5));float g5=ns(vL.z*95.)-.5;c=fan(normalize(N+G5*g5*.05),G5,V,.34,.12)*(1.+g5*.16);
  #elif FIN==6
  if(face>.5){float g=(ns(vL.x*70.+vn(vL.xy*vec2(3.,.5)))-.5)+(ns(vL.x*170.)-.5)*.6;c=fan(normalize(N+vX*g*.05),vX,V,.46,.12)*(1.+g*.16*smoothstep(.05,.01,px));}else c=env(reflect(-V,N),.06);
  #else
  vec2 w=vec2(vn(vL.xy*2.3+vL.z)-.5,vn(vL.xy*2.3+17.+vL.z)-.5);c=env(reflect(-V,normalize(N+(vX*w.x+vY*w.y)*.022)),.055+.05*vn(vL.xy*7.));
  #endif
  float sh=shade(N);c*=mix(vec3(.22,.25,.24),vec3(1.),sh);
  vec3 F=mix(uCol,vec3(1.),pow(1.-nv,5.)*.8);c*=F;
  #ifdef RUBY
  float in_=pow(nv,1.5);c=c*.20+vec3(.46,.004,.030)*(.22+.9*in_*in_)+vec3(.9,.05,.09)*pow(max(dot(N,normalize(vec3(.5,-.6,.6))),0.),3.)*.55+env(reflect(-V,N),.05)*.10;
  #endif
  gl_FragColor=vec4(finish(c),1.);
  #include <colorspace_fragment>
}`;
const DIALF = `${COMMON}
uniform sampler2D uName,uSoft;uniform float uHand;
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c;if(abs(vNl.z)<.92){c=env(reflect(-V,N),.08)*vec3(.86,.60,.47);}else{
  float l=length(vL.xy),a=atan(vL.y,vL.x);vec2 r=vL.xy/max(l,.001);N=normalize(N+(vX*r.x+vY*r.y)*(.05*l/7.2+.30*smoothstep(6.1,7.25,l)));vec3 G=normalize(-vX*r.y+vY*r.x);
  float g=ns(a*180.+40.)*.6+ns(a*420.+90.)*.4-.5;vec3 s=fan(normalize(N+G*g*.05),G,V,.80,.22);
  vec3 grn=mix(vec3(.020,.150,.098),vec3(.006,.040,.028),smoothstep(1.5,7.3,l));
  c=grn*(.28+s*1.5*(1.+g*.16))+env(reflect(-V,N),.05)*.034;c*=1.+(vn(vL.xy*60.)-.5)*.05*smoothstep(.02,.004,fwidth(vL.x));
  float w=fwidth(l),m=a/6.28318*60.,mf=abs(fract(m+.5)-.5)/60.*6.28318*l,big=step(abs(fract(m/5.+.5)-.5)*5.,.5);
  float tr=smoothstep(w,0.,mf-mix(.012,.028,big))*smoothstep(0.,w,l-6.52)*smoothstep(0.,w,6.80-l);c=mix(c,vec3(.72,.70,.62),tr*.9);
  vec2 q=(vL.xy-vec2(0.,1.631))/vec2(8.7,2.209)+.5;
  if(q.x>.001&&q.x<.999&&q.y>.001&&q.y<.999){vec2 e=vec2(1./2048.,1./520.);
    float sh=texture2D(uSoft,q+vec2(-7.,14.)*e).r;c*=1.-.72*sh;
    float k=texture2D(uName,q).r;if(k>.01){vec2 d=vec2(texture2D(uSoft,q+vec2(e.x*2.,0.)).r-texture2D(uSoft,q-vec2(e.x*2.,0.)).r,texture2D(uSoft,q+vec2(0.,e.y*2.)).r-texture2D(uSoft,q-vec2(0.,e.y*2.)).r);
      vec3 n=normalize(N-(vX*d.x+vY*d.y)*4.2);vec3 t=env(reflect(-V,n),.20)*vec3(.95,.93,.88)+.30;c=mix(c,t,smoothstep(.25,.75,k));}}
  }
  c*=mix(vec3(.24,.30,.27),vec3(1.),shade(N));
  gl_FragColor=vec4(finish(c),1.);
  #include <colorspace_fragment>
}`;
const PRINT = `${COMMON}
uniform sampler2D uMap;uniform vec3 uF;uniform float uLit;varying vec2 vUv;
vec3 fr(vec2 u,float k){return texture2D(uMap,vec2(u.x,1.-(1.-clamp(u.y,.001,.999)+k)/uF.x)).rgb;}
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float k=floor(uF.y),f=uF.y-k;vec3 c=fr(vUv,k);
  if(f>.6&&k+1.<uF.x){float e=(vUv.x*.8+(1.-vUv.y)*.35)/1.15,q=smoothstep(.62,1.,f)*1.3-.15,m=smoothstep(e-.012,e+.012,q);c=mix(c,fr(vUv,k+1.),1.-(1.-m));}
  c=mix(vec3(.01,.03,.024),c*uLit,uF.z);c+=env(reflect(-V,N),.05)*.022;c*=mix(.72,1.,shade(N));
  gl_FragColor=vec4(finish(c),1.);
  #include <colorspace_fragment>
}`;
const LEATHER = `${COMMON}
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=g+vec2(h1(dot(i+g,vec2(1.,57.))),h1(dot(i+g,vec2(1.,57.))+31.))-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}return smoothstep(0.,.32,sqrt(b)-sqrt(a));}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec2 p=vL.xy*vec2(7.,6.);float px=fwidth(p.x)+fwidth(p.y),fd=smoothstep(1.1,.25,px),e=.09,h=cell(p),dx=cell(p+vec2(e,0.))-h,dy=cell(p+vec2(0.,e))-h;N=normalize(N-(vX*dx+vY*dy)*.55*fd);
  float sp=vL.x/(3.6-.018*max(abs(vL.y)-1.,0.)),gr=smoothstep(.10,.0,abs(abs(sp)-.86));
  vec3 L=normalize(vec3(-.40,.62,.68));vec3 c=vec3(.050,.021,.012)*mix(.62,1.,mix(.8,h,fd))*(1.-.45*gr)*(.22+1.75*max(dot(N,L),0.));c+=env(reflect(-V,N),.45)*(.018+.10*pow(1.-max(dot(N,V),0.),4.));
  vec2 q=vec2((abs(sp)-.86)*3.6,(fract(vL.y*1.55)-.5)/1.55);float cp=length(vec2(q.x,max(abs(q.y)-.17,0.))),st=smoothstep(.052,.036,cp);
  c*=1.-.6*smoothstep(.12,.04,cp);c=mix(c,vec3(.46,.37,.25)*(.45+.9*clamp(.6-q.x*9.,0.,1.)),st*step(.3,vNl.z));
  c*=mix(.32,1.,shade(normalize(vN)));gl_FragColor=vec4(finish(c),1.);
  #include <colorspace_fragment>
}`;
const GLASS = `${COMMON}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float nv=abs(dot(N,V)),f=.022+.75*pow(1.-nv,4.);vec3 c=env(reflect(-V,N),.05);gl_FragColor=vec4(c*mix(vec3(.55,.62,1.),vec3(1.),f)*f,1.);
  #include <colorspace_fragment>
}`;

export function watch(renderer, small) {
  const U = { uLt:{value:new THREE.Vector2()}, uFog:{value:new THREE.Vector2(13,34)}, uRes:{value:new THREE.Vector2(1,1)}, uT:{value:0}, uShM:{value:null},uShP:{value:new THREE.Matrix4()},uShR:{value:new THREE.Vector2(.007,.05)} };
  {const rt=new THREE.WebGLRenderTarget(1536,512,{type:THREE.HalfFloatType,depthBuffer:false}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{uLt:{value:new THREE.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:STUDIO,depthTest:false}));q.frustumCulled=false;const sc=new THREE.Scene();sc.add(q);renderer.setRenderTarget(rt);renderer.render(sc,new THREE.Camera());renderer.setRenderTarget(null);U.uEnv={value:rt.texture};}
  const metal = (rgb, fin=0, ruby) => new THREE.ShaderMaterial({ uniforms:{...U,uCol:{value:new THREE.Vector3(...rgb)}}, vertexShader:VS, fragmentShader:METAL, defines:{FIN:fin,...(ruby?{RUBY:1}:{})}, side:THREE.DoubleSide });
  const ST=[.84,.86,.86], RG=[.94,.60,.44], BL=[.055,.13,.50];
  const M = { steel:metal(ST), index:metal([1.9,1.86,1.74]), steelC:metal(ST,1), steelG:metal(ST,2), steelP:metal([.74,.77,.76],3), rose:metal(RG), roseC:metal(RG,1), roseG:metal(RG,2), blue:metal(BL), blueC:metal(BL,1), ruby:metal([.8,.1,.15],0,true), steelB:metal(ST,5), steelS:metal(ST,6), roseS:metal(RG,6), dark:metal([.02,.03,.03]) };
  const print = (tex,n=1,lit=1) => new THREE.ShaderMaterial({ uniforms:{...U,uMap:{value:tex},uF:{value:new THREE.Vector3(n,0,1)},uLit:{value:lit}}, vertexShader:VS, fragmentShader:PRINT });

  // ---- shapes
  const seg = small?28:44;
  const ext = (s,d,b=.04,cs=seg) => { const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:cs});g.translate(0,0,-d/2);return toCreasedNormals(g,.5); };
  const circ = (r,x=0,y=0) => { const p=new THREE.Path();p.absarc(x,y,r,0,TAU,true);return p; };
  const poly = (pts,C=THREE.Shape) => new C(pts.map(([r,a])=>new THREE.Vector2(r*Math.cos(a),r*Math.sin(a))));
  const MOD=.285,TD=.205,RR=8.32,count=(r,inner)=>Math.round(TAU*(inner?r+TD/2:r-TD/2)/MOD);   // tooth pitch, depth, ring radius
  const PROF=[[.20,0],[.29,.42],[.37,.82],[.50,1],[.63,.82],[.71,.42],[.80,0]];
  const teeth = (n,r,d,hook=0) => { const o=[],p=TAU/n;for(let i=0;i<n;i++){const a=i*p;if(hook)o.push([r-d,a],[r-d*.93,a+p*.30],[r-d*.60,a+p*hook*.80],[r,a+p*hook],[r-d*.04,a+p*(hook+.09)],[r-d*.55,a+p*(hook+.06)]);else for(const [u,h] of PROF)o.push([r-d+d*h,a+u*p]);}return o; };
  const spokes = (s,n,h,q,w,tw=0) => { w*=.72; for(let i=0;i<n;i++){const a0=i*TAU/n,a1=a0+TAU/n,o=[],e=Math.asin(w/2/q),f=Math.asin(Math.min(.95,w/2/h)),K=14;for(let k=0;k<=K;k++)o.push([q,a0+e+(a1-a0-2*e)*k/K]);for(let k=1;k<6;k++){const r=q+(h-q)*k/6;o.push([r,a1-Math.asin(w/2/r)+tw*Math.sin(k/6*Math.PI)]);}for(let k=K;k>=0;k--)o.push([h,a0+f+(a1-a0-2*f)*k/K]);for(let k=5;k>0;k--){const r=q+(h-q)*k/6;o.push([r,a0+Math.asin(w/2/r)+tw*Math.sin(k/6*Math.PI)]);}s.holes.push(poly(o,THREE.Path));} };
  const mesh = (g,m,p,x=0,y=0,z=0) => { const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p?.add(o);return o; };
  const lathe = (pts,n=seg) => { const g=new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),n);g.rotateX(Math.PI/2);return g; };
  const gJ=lathe([[.10,.02],[.14,.10],[.30,.16],[.44,.13],[.50,.02],[.50,-.05]]),gCh=lathe([[.50,.05],[.52,.12],[.70,.12],[.76,.05],[.76,-.08]]),gSc=lathe([[0,.10],[.40,.10],[.47,.05],[.47,-.1]]),gSk=lathe([[.46,-.02],[.50,-.02],[.62,.035],[.66,.03],[.66,-.05]]);
  const half=new THREE.Shape(),sa=Math.asin(.065/.45);half.absarc(0,0,.45,sa,Math.PI-sa,false);half.closePath();const gHf=ext(half,.10,.028,18),gFl=new THREE.CircleGeometry(.45,24);
  const jewel = (p,r,x=0,y=0,z=0,m=M.rose) => { const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(r);mesh(gJ,M.ruby,g);mesh(gCh,m,g);p.add(g);return g; };
  const screw = (p,r,x,y,z,a=.6) => { const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(r);mesh(gSk,M.steel,g);const h=new THREE.Group();h.rotation.z=a;g.add(h);mesh(gFl,M.dark,h,0,0,.0);mesh(gHf,M.blueC,h,0,0,.05);mesh(gHf,M.blueC,h,0,0,.05).rotation.z=Math.PI;p.add(g);return g; };
  const spiral = (r0,r1,turns,w,n) => { const p=[];for(let i=0;i<=n;i++){const u=i/n,a=u*turns*TAU,r=r0+(r1-r0)*u;p.push(new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),0));}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),n,w,4); };

  // ---- parts. spin: turns per unit of winding
  const spin=[],planets=[],pairs=[],cache={};const turn=(o,k)=>{spin.push([o,k,o.rotation.z]);return o;};const once=(k,f)=>cache[k]||=f();
  function wheel(p,{r=3.4,n=count(r),sp=5,m=M.roseC,w=.42,t=.13,tw=0,x=0,y=0,z=0,k=1,hub=.8}){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);
    mesh(once(['w',r,n,sp,w,tw,hub]+'',()=>{const s=poly(teeth(n,r,TD));if(sp)spokes(s,sp,hub,r-TD-.24*Math.min(1,r/2.4),w,tw);else s.holes.push(circ(.2));return ext(s,t,.028);}),m,g);
    mesh(once('boss'+hub,()=>lathe([[hub*.52,.0],[hub*.55,.10],[hub*.80,.10],[hub*.86,.05],[hub*.86,-.05]])),m===M.roseC?M.rose:M.steel,g,0,0,t*.6);
    const pn=Math.max(8,Math.round(hub*13));mesh(once('pin'+hub,()=>ext(poly(teeth(pn,hub*.74,hub*.16)),.55,.025)),M.steel,g,0,0,-.42);jewel(g,hub*.50,0,0,t*.6+.07);if(k)turn(g,k*3.4/r);g.n=n;return g;}
  const rings=[0,1].map(()=>null);
  function ringGear(p,i){const N=count(RR,true),g=once('ring',()=>{const s=new THREE.Shape();s.absarc(0,0,9.05,0,TAU);const o=[],q=TAU/N;for(let j=0;j<N;j++)for(const [u,h] of (small?[[.24,0],[.40,.85],[.60,.85],[.76,0]]:[[.22,0],[.34,.7],[.50,1],[.66,.7],[.78,0]]))o.push([RR+TD-TD*h,(j+u)*q]);s.holes.push(poly(o.reverse(),THREE.Path));return ext(s,.26,.045,small?64:110);});const o=mesh(g,i%2?M.steelC:M.roseC,p,0,0,-1.5);turn(o,(i%2?-1:1)*.30);o.n=N;return o;}
  const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
  const parts = {
    barrel(p){const s=new THREE.Shape();s.absarc(0,0,3.5,0,TAU);s.holes.push(circ(3.15));mesh(ext(s,.7,.06),M.steel,p);const b=new THREE.Shape(poly(teeth(count(3.9),3.9,TD)).getPoints());b.holes.push(circ(3.3));mesh(ext(b,.14,.03),M.roseC,p,0,0,-.4);mesh(new THREE.CircleGeometry(3.2,seg),M.steelC,p,0,0,-.3);turn(mesh(spiral(.75,3.0,8,.075,small?260:460),M.blue,p,0,0,.1),.25);mesh(ext(poly(teeth(16,.72,.14)),.6,.03),M.steel,p);jewel(p,.6,0,0,.34);},
    great(p){wheel(p,{r:3.75,sp:5,tw:.22});},
    bridge(p){const o=[];for(let i=0;i<140;i++){const a=i/140*TAU;o.push([3.25*(1+.17*Math.cos(3*a+.6)+.06*Math.cos(2*a)),a]);}const s=poly(o);const J=[[2.5,1.0,.62],[-2.3,1.9,.5],[-1.7,-2.4,.62],[2.0,-2.3,.44]];J.forEach(([x,y,r])=>s.holes.push(circ(r*.74,x,y)));mesh(ext(s,.34,.09),M.steelG,p);J.forEach(([x,y,r])=>jewel(p,r,x,y,.12));[[3.3,-.4],[-3.0,.1],[.3,3.0],[.2,-3.0]].forEach(([x,y],i)=>screw(p,.5,x*.92,y*.92,.27,i));},
    third(p){wheel(p,{r:3.7,sp:4,m:M.steelC,w:.5});},
    escape(p){const s=poly(teeth(20,3.7,.85,.62));spokes(s,4,.75,2.45,.4);const g=new THREE.Group();p.add(g);mesh(ext(s,.18,.04),M.steelC,g);jewel(g,.55,0,0,.14);turn(g,-1);},
    rotor(p){const g=new THREE.Group();p.add(g);const s=new THREE.Shape();s.absarc(0,0,3.8,.05,Math.PI-.05,false);s.lineTo(-.7,-.15);s.absarc(0,0,.75,Math.PI+.2,-.2,false);s.holes.push(poly([...Array(17).keys()].map(k=>[2.5,.35+k/16*.85]).concat([...Array(9).keys()].map(k=>[1.15,1.05-k/8*.5])),THREE.Path),poly([...Array(17).keys()].map(k=>[2.5,1.94+k/16*.85]).concat([...Array(9).keys()].map(k=>[1.15,2.59-k/8*.5])),THREE.Path));mesh(ext(s,.34,.07),M.roseG,g);jewel(g,.95,0,0,.2,M.steel);turn(g,.8);const b=new THREE.Shape();b.absarc(0,0,3.6,0,TAU);b.holes.push(circ(3.3));mesh(ext(b,.12,.03),M.steelC,p,0,0,-.5);},
    ratchet(p){const g=new THREE.Group();p.add(g);const s=poly(teeth(48,3.6,.34,.8));s.holes.push(circ(.3));mesh(ext(s,.24,.06),M.steelC,g);const r=new THREE.Shape();r.absarc(0,0,2.3,0,TAU);r.holes.push(circ(2.12));mesh(ext(r,.06,.02),M.rose,g,0,0,.16);screw(g,1.5,0,0,.21);turn(g,.6);},
    perlage(p){const s=new THREE.Shape();s.absarc(0,0,3.8,0,TAU);const H=[[-2.2,1.9,.6],[2.4,1.6,.44],[1.8,-2.3,.62],[-2.4,-1.8,.4]];H.forEach(([x,y,r])=>s.holes.push(circ(r*.74,x,y)));mesh(ext(s,.3,.09),M.steelP,p);H.forEach(([x,y,r])=>jewel(p,r,x,y,.1));[0,1,2,3,4,5].forEach(i=>screw(p,.42,3.3*Math.cos(i*TAU/6+.2),3.3*Math.sin(i*TAU/6+.2),.25,i));},
    date(p){const t=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#ece6d8';g.fillRect(0,0,w,w);g.translate(w/2,w/2);g.fillStyle='#14201b';g.font='62px "Gilda Display"';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<31;i++){g.save();g.rotate(i/31*TAU);g.fillText(i+1,0,-w*.437);g.restore();}});
      const s=new THREE.RingGeometry(2.85,3.75,120);const o=mesh(s,print(t,1,.86),p,0,0,.13);const b=new THREE.Shape();b.absarc(0,0,3.85,0,TAU);b.holes.push(poly(teeth(62,2.8,-.22).reverse(),THREE.Path));const q=mesh(ext(b,.12,.03),M.steelC,p);turn(o,-.2);turn(q,-.2);wheel(p,{r:2.3,sp:4,z:-.5,k:.5});},
    moon(p){const t=canvasTex(1024,1024,(g,w)=>{const b=g.createRadialGradient(w/2,w/2,60,w/2,w/2,w/2);b.addColorStop(0,'#1c3a8c');b.addColorStop(1,'#0a1540');g.fillStyle=b;g.fillRect(0,0,w,w);g.fillStyle='#f0d9b8';let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<120;i++){const a=rnd()*TAU,r=60+rnd()*430,q=1+rnd()*3.4;g.beginPath();g.arc(w/2+r*Math.cos(a),w/2+r*Math.sin(a),q,0,TAU);g.fill();}for(const x of[-1,1]){const cx=w/2+x*285,m=g.createRadialGradient(cx-40,w/2-40,10,cx,w/2,130);m.addColorStop(0,'#ffeeda');m.addColorStop(.7,'#ecc3a0');m.addColorStop(1,'#c98f6c');g.fillStyle=m;g.beginPath();g.arc(cx,w/2,125,0,TAU);g.fill();}});
      const o=mesh(new THREE.CircleGeometry(3.5,seg*2),print(t),p,0,0,.1);const s=poly(teeth(count(3.85),3.85,TD));s.holes.push(circ(3.4));const q=mesh(ext(s,.18,.04),M.rose,p);turn(o,.3);turn(q,.3);jewel(p,.7,0,0,.14,M.steel);},
    pair(p){const a=wheel(p,{r:2.9,sp:5,m:M.steelC,x:-.9,y:.7,tw:-.25}),f=-.76,D=2.9+1.75-TD*.88;const b=wheel(p,{r:1.75,sp:4,m:M.roseC,x:-.9+D*Math.cos(f),y:.7+D*Math.sin(f),k:0,w:.3,hub:.55});pairs.push([a,b,f]);},
  };
  const order=['barrel','great','bridge','third','rotor','perlage','escape','ratchet','date','great','moon','pair','bridge','third','perlage','rotor'];

  // ---- the balance: the only part that beats
  const balance=new THREE.Group();const bal=new THREE.Group();balance.add(bal);
  {const s=new THREE.Shape();s.absarc(0,0,1.56,0,TAU);spokes(s,3,.22,1.36,.17);mesh(ext(s,.20,.045,72),M.rose,bal);const gs=new THREE.CylinderGeometry(.07,.07,.13,14);for(let i=0;i<14;i++){const a=(i+.5)/14*TAU,q=mesh(gs,M.rose,bal,1.61*Math.cos(a),1.61*Math.sin(a),0);q.rotation.z=a-Math.PI/2;}mesh(lathe([[.0,.16],[.16,.16],[.22,.10],[.22,-.1]]),M.steel,bal);}
  const hair=mesh(spiral(.24,.98,13,.0085,small?360:760),M.blue,balance,0,0,.17);
  {const s=new THREE.Shape();s.moveTo(.30,.16);s.absarc(0,0,.34,.5,Math.PI+.62,false);s.bezierCurveTo(.1,-.55,.50,-1.2,.62,-2.05);s.lineTo(1.85,-2.05);s.bezierCurveTo(1.45,-1.4,.95,-.5,.30,.16);s.holes.push(circ(.20));const c=mesh(ext(s,.12,.04),M.steelG,balance,0,0,.42);jewel(balance,.30,0,0,.44);screw(balance,.38,1.06,-1.42,.50,.9);c.renderOrder=1;}
  {const s=new THREE.Shape();s.absarc(0,0,2.9,0,TAU);const H=[[-1.1,1.05,.34],[1.25,.85,.24]];H.forEach(([x,y,r])=>s.holes.push(circ(r*.74,x,y)));mesh(ext(s,.12,.03),M.steelP,balance,0,0,-.62);H.forEach(([x,y,r])=>jewel(balance,r,x,y,-.62));}

  // ---- sixteen layers, each carrying one project
  const L=new THREE.TextureLoader(),blank=new THREE.DataTexture(new Uint8Array([6,16,13,255]),1,1);blank.needsUpdate=true;
  const rr=(w,h,r,C=THREE.Shape)=>{const s=new C();s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,-h+r,r,-Math.PI/2,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,Math.PI/2);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,Math.PI/2,Math.PI);s.lineTo(-w,-h+r);s.absarc(-w+r,-h+r,r,Math.PI,Math.PI*1.5);return s;};
  const fs=rr(PW/2+.17,PH/2+.17,.2);fs.holes.push(rr(PW/2,PH/2,.05,THREE.Path));const gF=ext(fs,.22,.07,8),gP=new THREE.PlaneGeometry(PW,PH);
  const layers=works.map((w,i)=>{const g=new THREE.Group(),halo=new THREE.Group(),screen=new THREE.Group();g.add(halo,screen);halo.position.z=-.95;const s=i%2?1:-1;parts[order[i]](halo,s);ringGear(g,i);
    const ring=g.children.find(o=>o.n);const pl=(r,sp,m,hub)=>{const o=wheel(g,{r,sp,m,k:0,w:.32,hub,z:-1.5});planets.push({o,ring,r,phi:0});return planets.at(-1);};const alt=i%3;
    const far=pl(alt?1.9:2.2,alt===1?0:4,i%2?M.roseC:M.steelC,.55),near=pl(1.55,alt?3:0,i%2?M.steelC:M.roseC,.48);
    const mat=print(blank,w.n,1);mat.uniforms.uF.value.z=0;mesh(gP,mat,screen,0,0,.02);mesh(gF,M.steel,screen);
    return {g,halo,screen,far,near,mat,s,fade:0};});

  // ---- dial, case, hands
  const nameTex=b=>{const c=document.createElement('canvas');c.width=2048;c.height=520;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,520);const N=me.name.toUpperCase();let z=330;do{g.letterSpacing=z*.035+'px';g.font=`400 ${z}px "Gilda Display"`;z-=3;}while(g.measureText(N).width>1960);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';if(b)g.filter=`blur(${b}px)`;g.fillText(N,1024+z*.017,215);g.font='400 58px "Gilda Display"';g.letterSpacing='22px';g.fillText('DHAKA',1035,436);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;};
  const dialMat=new THREE.ShaderMaterial({uniforms:{...U,uName:{value:nameTex(0)},uSoft:{value:nameTex(5)}},vertexShader:VS,fragmentShader:DIALF});
  const face=new THREE.Group(),shell=new THREE.Group(),hands=new THREE.Group();
  {const s=new THREE.Shape();s.absarc(0,0,R,0,TAU);s.holes.push(circ(1.95,0,-DIAL[1]));face.dial=mesh(ext(s,.12,.03,110),dialMat,face);const q=lathe([[1.80,-.12],[1.84,.12],[1.96,.16],[2.08,.10],[2.10,0]],96);mesh(q,M.rose,face,0,-DIAL[1],.05);
   const bar=(w,l)=>{const g=new THREE.BufferGeometry(),a=w/2,b=l/2,h=.17,k=.06,P=[[-a,-b,0],[a,-b,0],[a,b,0],[-a,b,0],[0,-b+k,h],[0,b-k,h]],F=[[0,4,5],[0,5,3],[1,2,5],[1,5,4],[0,1,4],[3,5,2]],v=[];F.forEach(f=>f.forEach(i=>v.push(...P[i])));g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();return g;};
   const b1=bar(.24,1.05),b2=bar(.2,1.05);for(let i=0;i<12;i++){const a=i*TAU/12,x=Math.sin(a),y=Math.cos(a);for(const d of i?[0]:[-.17,.17]){const o=mesh(i?b1:b2,M.index,face,x*5.82+d,y*5.82,.06);o.rotation.z=-a;}}
   mesh(lathe([[R-.05,.02],[R+.10,.62]],small?96:160),M.steelB,shell);mesh(lathe([[R+.10,.62],[R+.20,.74],[R+.42,.80],[R+.66,.74],[R+.98,.36],[R+1.02,.24]],small?96:160),M.steel,shell);mesh(lathe([[R+1.02,.24],[R+1.10,.18],[R+1.12,-.2],[R+1.08,-.75],[R+.9,-1.3]],small?96:160),M.steelB,shell);shell.back=mesh(new THREE.CircleGeometry(R+.6,64),M.steelP,shell,0,0,-1.25);
   const lug=new THREE.Shape();lug.moveTo(-.55,-1.2);lug.lineTo(.62,-1.2);lug.bezierCurveTo(.60,0,.50,.9,.36,1.35);lug.quadraticCurveTo(.2,1.62,-.32,1.5);lug.closePath();const gl=ext(lug,.62,.15);for(const x of[-1,1])for(const y of[-1,1]){const o=mesh(gl,M.steelS,shell,x*4.28,y*7.95,-.42);o.scale.set(x,y,1);o.rotation.x=-y*.10;}
   const st=new THREE.PlaneGeometry(2,44,28,40);{const p=st.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),y=p.getY(i)+22,w=3.6-.018*Math.max(y-1,0);p.setX(i,u*w);p.setZ(i,.42*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),5)),.6)-.0016*y*y);p.setY(i,y);}st.computeVertexNormals();}const lm=new THREE.ShaderMaterial({uniforms:{...U},vertexShader:VS,fragmentShader:LEATHER,side:THREE.DoubleSide});mesh(st,lm,shell,0,7.55,-.75);mesh(st,lm,shell,0,-7.55,-.75).rotation.z=Math.PI;
   for(const y of[-1,1]){const b=mesh(new THREE.CylinderGeometry(.16,.16,7.6,20),M.steelB,shell,0,y*8.55,-.62);b.rotation.z=Math.PI/2;}
   const cr=new THREE.CylinderGeometry(.70,.70,.82,80,1);{const p=cr.attributes.position;for(let i=0;i<p.count;i++){const j=i%81;if(j%2){p.setX(i,p.getX(i)*.93);p.setZ(i,p.getZ(i)*.93);}}cr.computeVertexNormals();}mesh(new THREE.CylinderGeometry(.42,.42,.5,24),M.steel,shell,R+1.2,0,-.35).rotation.z=Math.PI/2;const c=mesh(cr,M.steel,shell,R+1.72,0,-.35);c.rotation.z=Math.PI/2;
   const hand=(w,l,b)=>{const g=new THREE.BufferGeometry(),h=.09,P=[[0,l,0],[w,b,0],[0,-b*.9,0],[-w,b,0],[0,b,h]],F=[[0,3,4],[0,4,1],[1,4,2],[3,2,4]],v=[];F.forEach(f=>f.forEach(i=>v.push(...P[i])));g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();return g;};
   hands.h=mesh(hand(.36,3.7,.8),M.steel,hands,0,0,.10);hands.m=mesh(hand(.28,5.6,.9),M.steel,hands,0,0,.26);
   const sc=new THREE.Shape();sc.moveTo(-.022,6.3);sc.lineTo(.022,6.3);sc.lineTo(.05,-1.6);sc.lineTo(-.05,-1.6);sc.closePath();hands.s=mesh(ext(sc,.03,0),M.rose,hands,0,0,.44);mesh(gSc,M.rose,hands,0,0,.46).scale.setScalar(.6);}
  const glass=mesh(lathe([[0,.62],[2,.60],[4,.54],[5.6,.44],[6.7,.30],[R,.16],[R+.08,.02]],96),new THREE.ShaderMaterial({uniforms:{...U},vertexShader:VS,fragmentShader:GLASS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));glass.renderOrder=5;

  const back=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{uRes:U.uRes},depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform vec2 uRes;${COMMON.match(/vec3 bg\(\).*\n/)[0]}void main(){gl_FragColor=vec4(bg(),1.);\n#include <colorspace_fragment>\n}`}));back.frustumCulled=false;back.renderOrder=-1;

  const asked=new Set();
  const load=i=>{if(i<0||i>=works.length||asked.has(i))return;asked.add(i);const u=`./work/${works[i].id}.webp`,use=t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;renderer.initTexture(t);layers[i].mat.uniforms.uMap.value=t;layers[i].ready=true;};
    // pictures are decoded away from the main thread
    fetch(u).then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(m=>{const t=new THREE.Texture(m);t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;use(t);}).catch(()=>L.load(u,use));};
  function arrange(tall){layers.forEach((l)=>{const {halo,screen,far,near,s}=l,x=tall?0:s*2.5;const put=(p,a)=>{p.phi=a;const d=RR+TD*.86-p.r;p.o.position.set(d*Math.cos(a),d*Math.sin(a),-1.5);};put(far,tall?Math.PI/2-s*.72:s>0?.74:Math.PI-.74);put(near,tall?Math.PI/2+s*.78:s>0?-.68:Math.PI+.68);
    // the layer opens like a door as you reach it
    l.part=o=>{const a=o*(tall?7.6:6.2),b=o*(tall?6.6:4.6);screen.position.x=tall?0:x+s*a;screen.position.y=tall?a:0;screen.rotation.y=tall?0:-s*(.10+.30*o);screen.rotation.x=tall?.5*o:0;halo.position.x=tall?0:x+s*b;halo.position.y=tall?b:0;halo.position.z=-.95-1.9*o;};l.part(0);});}
  // time: every wheel turns with the scroll, and steps with the beat
  function run(time,wind){const n=time*3,f=n-Math.floor(n),e=Math.min(1,f*2.6),beat=(Math.floor(n)+e*e*(3-2*e))*.03;spin.forEach(([o,k,a])=>{o.rotation.z=a+k*(wind+beat);});planets.forEach(({o,ring,phi})=>{o.rotation.z=phi-TAU/o.n*(.5+(phi-ring.rotation.z)*ring.n/TAU);});pairs.forEach(([a,b,f])=>{b.rotation.z=f+Math.PI-TAU/b.n*(.5-(f-a.rotation.z)*a.n/TAU);});bal.rotation.z=Math.sin(time*9)*1.9;const b=1+Math.sin(time*9)*.07;hair.scale.set(b,b,1);}
  function clock(p,time){const d=new Date(),s=d.getSeconds()+Math.floor(d.getMilliseconds()/125)/8,m=d.getMinutes()+s/60,h=d.getHours()%12+m/60,A=x=>-x*TAU;hands.h.rotation.z=A(h/12)*p+A(10/12+9/720)*(1-p);hands.m.rotation.z=A(m/60)*p+A(9/60)*(1-p);hands.s.rotation.z=A(s/60)*p+A(35/60)*(1-p);}
  return {U,M,layers,balance,face,shell,hands,glass,back,load,arrange,run,clock};
}
