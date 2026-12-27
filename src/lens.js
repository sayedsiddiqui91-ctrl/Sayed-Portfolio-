// The camera: soft shadows from one key light, focus that follows the project, a little glow on the brightest metal.
import * as THREE from 'three';
const V='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const COC=`uniform sampler2D uD;uniform vec4 uF;float coc(vec2 u){float z=.1*240./(240.-texture2D(uD,u).r*239.9);float d=z-uF.x;return clamp((d>0.?max(d-uF.y,0.):min(d+uF.y*.8,0.))/z*uF.z,-1.,1.);}`;
const AA=`uniform sampler2D uC;uniform vec2 uP;float lm(vec3 c){return dot(sqrt(min(c,1.)),vec3(.3,.59,.11));}
vec3 aa(vec2 u){vec3 m=texture2D(uC,u).rgb;float M=lm(m),a=lm(texture2D(uC,u+uP*vec2(-.5,-.5)).rgb),b=lm(texture2D(uC,u+uP*vec2(.5,-.5)).rgb),c=lm(texture2D(uC,u+uP*vec2(-.5,.5)).rgb),d=lm(texture2D(uC,u+uP*vec2(.5,.5)).rgb),lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.022,hi*.07))return m;
  vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*uP;
  vec3 A=.5*(texture2D(uC,u+g*(1./3.-.5)).rgb+texture2D(uC,u+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(uC,u-g*.5).rgb+texture2D(uC,u+g*.5).rgb);float l=lm(B);return l<lo||l>hi?A:B;}`;
const pass=(f,u)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 v;'+f,uniforms:u,depthTest:false,depthWrite:false});
export function lens(renderer,U){
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sc=new THREE.Scene();quad.frustumCulled=false;sc.add(quad);
  const H={type:THREE.HalfFloatType},main=new THREE.WebGLRenderTarget(4,4,{type:THREE.UnsignedInt101111Type,format:THREE.RGBFormat,samples:0}),a=new THREE.WebGLRenderTarget(2,2,{...H,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),b=new THREE.WebGLRenderTarget(2,2,{...H,depthBuffer:false});
  main.depthTexture=new THREE.DepthTexture(4,4);
  const uF={value:new THREE.Vector4(12,2,1.7,0)},px={value:new THREE.Vector2()},uT={value:0},uP={value:new THREE.Vector2()};
  const down=pass(`${COC}uniform sampler2D uC;void main(){gl_FragColor=vec4(min(texture2D(uC,v).rgb,vec3(6.)),coc(v)*.5+.5);}`,{uC:{value:main.texture},uD:{value:main.depthTexture},uF});
  const blur=pass(`uniform sampler2D uA;uniform vec2 px;void main(){vec4 m=texture2D(uA,v);float cc=m.a*2.-1.,w=.02,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.9;vec3 c=m.rgb*w;float nr=0.;
    for(int i=0;i<15;i++){float r=sqrt((float(i)+.5)/15.),t=float(i)*2.39996+j;vec4 s=textureLod(uA,v+vec2(cos(t),sin(t))*r*px,2.1*abs(cc));float k=s.a*2.-1.,e=k>0.?min(k,max(cc,0.)):-k,q=smoothstep(r-.16,r+.04,e);c+=s.rgb*q;w+=q;nr+=step(k,-.02)*q;}
    gl_FragColor=vec4(c/w,clamp(nr/5.6,0.,1.));}`,{uA:{value:a.texture},px});
  const out=pass(`${COC}${AA}uniform sampler2D uA,uB;uniform float uT;void main(){vec3 c=aa(v);vec4 b=texture2D(uB,v);float k=coc(v);c=mix(c,b.rgb,max(smoothstep(.02,.22,abs(k)),b.a));
    vec3 g=max(textureLod(uA,v,3.).rgb-.92,0.)*.35+max(textureLod(uA,v,4.6).rgb-.80,0.)*.45;c+=g*vec3(1.,.97,.92);
    float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uT,vec2(.06711056,.00583715))))-.5;gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=n*.011;}`,{uC:{value:main.texture},uD:{value:main.depthTexture},uA:{value:a.texture},uB:{value:b.texture},uF,uT,uP});
  const plain=pass(`${AA}void main(){gl_FragColor=vec4(aa(v),1.);\n#include <colorspace_fragment>\n}`,{uC:{value:main.texture},uP});
  // the key light sees the scene first
  const SZ=1024,sh=new THREE.WebGLRenderTarget(SZ,SZ,{depthTexture:new THREE.DepthTexture(SZ,SZ)});sh.depthTexture.compareFunction=THREE.LessEqualCompare;sh.depthTexture.minFilter=sh.depthTexture.magFilter=THREE.LinearFilter;
  const lc=new THREE.OrthographicCamera(-1,1,1,-1,1,120),om=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false}),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),dir=new THREE.Vector3(-.40,.62,.68).normalize();
  U.uShM.value=sh.depthTexture;
  const draw=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);renderer.render(sc,cam);};
  const S={dof:true,main,focus:uF.value,
    size(w,h){main.setSize(w,h);uP.value.set(1/w,1/h);const x=Math.max(2,w>>1),y=Math.max(2,h>>1);a.setSize(x,y);b.setSize(x,y);px.value.set(.0155*h/w,.0155);},
    shadow(scene,hide,x,y,z,r,depth){lc.left=lc.bottom=-r;lc.right=lc.top=r;lc.far=depth*2;lc.position.set(x,y,z).addScaledVector(dir,depth);lc.lookAt(x,y,z);lc.updateProjectionMatrix();lc.updateMatrixWorld();U.uShP.value.copy(bias).multiply(lc.projectionMatrix).multiply(lc.matrixWorldInverse);U.uShR.value.set(.15/(2*r),.05*r/11);
      const v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);scene.overrideMaterial=om;renderer.setRenderTarget(sh);renderer.clear();renderer.render(scene,lc);scene.overrideMaterial=null;hide.forEach((o,i)=>o.visible=v[i]);},
    render(scene,c,time){renderer.setRenderTarget(main);renderer.render(scene,c);uT.value=Math.floor(time*24)%64*5.588;if(S.dof){draw(down,a);draw(blur,b);draw(out,null);}else draw(plain,null);}};
  return S;
}
