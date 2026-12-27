import '@fontsource/gilda-display';import '@fontsource-variable/hanken-grotesk';
import * as THREE from 'three';import Lenis from 'lenis';import {works} from './data.js';
const $=(s,r=document)=>r.querySelector(s),root=document.documentElement;root.dataset.on=1;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;

// ---- a closer look: the same words and screens as the collection card
let lenis=null;const D=$('#detail');
function detail(id){const a=$('#w-'+id);$('.in',D).innerHTML=`<div class="shot" tabindex="0" role="region" aria-label="Screens">${$('.shot',a).innerHTML.replace('loading="lazy"','')}</div><div class="txt"><h2>${$('h3',a).textContent}</h2><p class="kind">${$('.kind',a).innerHTML}</p>${$('.more',a).innerHTML}</div>`;D.setAttribute('aria-label',$('h3',a).textContent);D.showModal();D.scrollTop=0;lenis?.stop();}
D.addEventListener('close',()=>lenis?.start());D.addEventListener('click',e=>{if(e.target===D||e.target.closest('.close'))D.close();});D.setAttribute('data-lenis-prevent','');
document.querySelectorAll('#collection article').forEach(a=>{const b=document.createElement('button');b.type='button';b.innerHTML=$('h3',a).innerHTML;$('h3',a).replaceChildren(b);b.onclick=()=>detail(a.id.slice(2));});
document.addEventListener('click',e=>{const m=e.target.closest('[data-more]');if(m)detail(m.dataset.more);});

// ---- the career dial: short hand on the first month of a job, long hand on the last
{const jobs=[...document.querySelectorAll('.years li')],h=$('.hand.h'),m=$('.hand.m'),sp=$('.span'),yr=$('.year'),mo=[...document.querySelectorAll('.months text')],A=[0,0],now=new Date();
  const near=(a,b)=>b+Math.round((a-b)/360)*360;
  const turn=li=>{jobs.forEach(j=>j.classList.toggle('on',j===li));const d=li.dataset,open=d.last==='now',late=open&&now.getFullYear()>+d.year;let f=+d.first||12,t=open?(late?12:now.getMonth()+1):+d.last||12;const full=!d.first||late;if(late)f=12;
    A[0]=near(A[0],f*30);A[1]=near(A[1],t*30);h.style.transform=`rotate(${A[0]}deg)`;m.style.transform=`rotate(${A[1]}deg)`;
    sp.style.strokeDasharray=full?'360 0':`${Math.max((t-f)*30,2)} 360`;sp.style.transform=`rotate(${(full?0:f*30)-90}deg)`;yr.textContent=late?now.getFullYear():d.year;mo.forEach((x,i)=>x.classList.toggle('on',full||(i+1>=f&&i+1<=t)));};
  turn(jobs[0]);const io=new IntersectionObserver(E=>E.forEach(x=>x.isIntersecting&&turn(x.target)),{rootMargin:'-58% 0px -41% 0px'});jobs.forEach(j=>io.observe(j));}

{const im=$('.dial image'),io=new IntersectionObserver(([x])=>{if(x.isIntersecting){im.setAttribute('href',im.dataset.href);io.disconnect();}},{rootMargin:'250% 0px'});io.observe($('.dial'));}

const still=matchMedia('(prefers-reduced-motion:reduce)').matches||new URLSearchParams(location.search).has('list');
if(!still)start().catch(e=>{console.error(e);root.classList.remove('watch');});

async function start(){
  const canvas=$('#c'),stage=$('#stage'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  renderer.debug.checkShaderErrors=new URLSearchParams(location.search).has('debug');root.classList.add('watch');history.scrollRestoration='manual';
  await document.fonts.load('400 40px "Gilda Display"','Sayed 123');
  const [{watch,S,layerZ,DIAL},{lens}]=await Promise.all([import('./watch.js'),import('./lens.js')]);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,240),W=watch(renderer,innerWidth<700),U=W.U,N=works.length,Lz=lens(renderer,U);cam.rotation.order='YXZ';
  scene.add(W.back,W.balance,W.face,W.shell,W.hands,W.glass,...W.layers.map(l=>l.g));

  // ---- the journey, in screens of scroll
  const DW=1.05,TR=.95,at=works.map((_,i)=>1.55+i*(DW+TR)),last=at.at(-1)+DW,seq={swap:last+.30,open:last+1.05,shut:last+1.45,closed:last+2.75,set:last+3.0,T:last+3.7};
  const DD=11.5,FZ=layerZ(N-1)-80,GAP=1.75;let vh=1,tall=false,keys=[],table=[],HD=15,FD=27;const STEP=1/64;
  const key=(t,p,l,hold)=>{const d=[l[0]-p[0],l[1]-p[1],l[2]-p[2]];return{t,hold,v:[...p,Math.atan2(-d[0],-d[2]),Math.atan2(d[1],Math.hypot(d[0],d[2]))]};};
  let dpr=Math.min(devicePixelRatio,innerWidth<700?1.8:1.5);
  function layout(){const w=stage.clientWidth,h=stage.clientHeight,a=w/h;tall=a<1.08;const need=tall?7.3:13.3,tn=clamp(need/(2*a*DD),.3,1.1);
    const wide=x=>x/(2*tn*a),high=y=>y/(2*tn),hd=Math.max(wide(tall?9.9:15.6),tall?0:high(9.6));
    const cy=tall?-3.4:0,k=[key(0,[0,tall?2.6:2.7,hd],[0,tall?2.6:2.7,0],1),key(.62,[0,.35,4.2],[0,-.1,-8]),key(.86,[tall?.6:.9,tall?-.4:0,-3.5],[tall?0:.8,tall?-1.5:0,-20])];
    works.forEach((_,i)=>{const z=layerZ(i),s=i%2?1:-1,q=i%2?-1:1;
      if(i){const p=layerZ(i-1),x=tall?-q*.3:q*1.35;k.push(key(at[i]-TR*.60,[x,tall?-3.9:.1,p+.2],[x*.6,tall?-3.6:0,p-9]));}
      k.push(key(at[i],[-s*.25,cy+.1,z+DD+.4],[0,cy,z],1),key(at[i]+DW,[s*.1,cy-.05,z+DD-.7],[0,cy,z],1));});
    const c=[0,DIAL[1],FZ],fd=Math.max(wide(tall?18.6:0),high(tall?0:18.6)),side=tall?0:wide(1)*0-1*(fd*2*tn*a)*.165,od=tall?Math.max(50,fd*1.5):40;
    k.push(key(last+.30,[tall?-.3:-1.35,tall?-3.6:.2,layerZ(N-1)-1],[tall?0:2,0,FZ+30]),key(seq.open,[od*.74,c[1]+od*.30,FZ+od*.62],c),key(seq.shut,[od*.68,c[1]+od*.27,FZ+od*.68],c),key(mix(seq.shut,seq.closed,.62),[od*.42+side,c[1]+od*.17,FZ+od*.98],[side*.6,c[1],FZ]),key(seq.set,[side,c[1]+(tall?-1.2:0),FZ+fd],[side,c[1]+(tall?-1.2:0),FZ],1),key(seq.T,[side,c[1]+(tall?-1.2:0),FZ+fd*.985],[side,c[1]+(tall?-1.2:0),FZ],1));
    keys=k;k.forEach((q,i)=>{const A=k[Math.max(i-1,0)],B=k[Math.min(i+1,k.length-1)];q.m=q.hold?[0,0,0,0,0]:q.v.map((_,j)=>(B.v[j]-A.v[j])/(B.t-A.t));});
    vh=h;root.style.setProperty('--ride',seq.T*vh+h+'px');W.arrange(tall);
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);U.uRes.value.set(canvas.width,canvas.height);Lz.size(canvas.width,canvas.height);HD=hd;FD=fd;cam.fov=2*Math.atan(tn)*180/Math.PI;cam.aspect=a;cam.updateProjectionMatrix();
    {const n=Math.ceil(seq.T/STEP)+2,A=Array.from({length:n},(_,i)=>raw(Math.min(i*STEP,seq.T))),K=Array.from({length:23},(_,i)=>Math.exp(-(((i-11)/5.5)**2))),W0=K.reduce((a,b)=>a+b);table=A.map((_,i)=>A[0].map((_,c)=>{let v=0;K.forEach((k,q)=>{v+=k*A[clamp(i+q-11,0,n-1)][c];});return v/W0;}));}
    // the two printed lines sit on the dial, between the name and the open heart
    $('.cap.hero').style.top=(.5-(2.92-2.7+(tall?.1:0))/(2*tn*hd))*100+'%';root.style.setProperty('--print',clamp(h*.62/(2*tn*hd),15,30)+'px');}
  function raw(t){let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;const a=keys[i],b=keys[i+1],d=b.t-a.t,u=clamp((t-a.t)/d),u2=u*u,u3=u2*u;return a.v.map((v,j)=>(2*u3-3*u2+1)*v+(u3-2*u2+u)*d*a.m[j]+(-2*u3+3*u2)*b.v[j]+(u3-u2)*d*b.m[j]);}
  const pose=t=>{const x=clamp(t/STEP,0,table.length-1.001),i=Math.floor(x),f=x-i;return table[i].map((v,j)=>v+(table[i+1][j]-v)*f);};

  // ---- words, and one jewel for every project
  $('#caps').innerHTML=works.map((w,i)=>`<section class="cap work ${i%2?'l':'r'}"><h2>${w.name}</h2><p class="kind">${w.kind}</p><p class="line">${w.line}</p><p class="go"><button type="button" data-more="${w.id}">Look closer</button>${w.url?`<a href="${w.url}" target="_blank" rel="noopener">Visit live</a>`:w.links?`<a href="${w.links[0][1]}" target="_blank" rel="noopener">${w.links[0][0]}</a>`:'<span class="soon">Live site: working on it</span>'}</p></section>`).join('');
  const hero=$('.cap.hero'),end=$('.cap.end'),C=[...document.querySelectorAll('.cap.work')];
  const jw=$('#jewels');jw.innerHTML=works.map((w,i)=>`<button type="button" data-go="${at[i]+.3}" aria-label="${w.name}"><span>${w.name}</span></button>`).join('');const B=[...jw.children];
  lenis=new Lenis({lerp:.085,wheelMultiplier:.85});
  const go=y=>lenis.scrollTo(y,{duration:clamp(Math.abs(y-lenis.scroll)/vh*.3,1.4,3.6)});
  document.addEventListener('click',e=>{const g=e.target.closest('[data-go]'),o=e.target.closest('[data-to]');if(g){e.preventDefault();go(+g.dataset.go*vh);}else if(o){e.preventDefault();go(Math.min($(o.dataset.to).getBoundingClientRect().top+lenis.scroll,document.body.scrollHeight-innerHeight));}});
  const ptr={x:0,y:0},sm={x:0,y:0};addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){ptr.x=e.clientX/innerWidth*2-1;ptr.y=1-e.clientY/innerHeight*2;}},{passive:true});

  const show=(el,o)=>{if(el._o!==o){el._o=o;el.style.opacity=o;el.style.setProperty('--in',1-o);el.classList.toggle('on',o>.02);}};
  let ts=0,ly=0,prev=performance.now(),fr=0,sum=0,slow=0;
  function frame(now){const dt=Math.min(now-prev,100);prev=now;lenis.raf(now);if(D.open)return;const y=lenis.scroll;root.classList.toggle('moved',y>.3*vh);root.classList.toggle('past',y>(seq.T+.9)*vh);
    // the camera follows the scroll on a second spring, so a wheel click becomes a glide; real jumps stay jumps
    const g=clamp(y/vh,0,seq.T);if(Math.abs(y-ly)>.8*vh)ts=g;else{ts+=(g-ts)*(1-Math.exp(-dt/85));if(Math.abs(g-ts)<1e-4)ts=g;}ly=y;
    if(y<(seq.T+1.02)*vh)render(ts,now/1000,dt);
    fr++;sum+=dt;if(fr===50){if(sum/50>24&&dpr>.75){if(++slow>1){if(dpr>1.01)dpr=Math.max(1,dpr*.8);else if(Lz.dof)Lz.dof=false;else dpr=Math.max(.75,dpr*.85);layout();slow=0;}}else slow=0;fr=sum=0;}}
  function render(t,time,dt=16){
    const f=Math.min(1,dt*.004);sm.x+=(ptr.x-sm.x)*f;sm.y+=(ptr.y-sm.y)*f;
    const p=pose(t),fin=t>seq.swap,shut=ss(seq.shut,seq.closed,t);
    cam.position.set(p[0]+sm.x*.12,p[1]+sm.y*.08,p[2]);cam.rotation.set(p[4]+sm.y*.008,p[3]-sm.x*.012,0);
    U.uT.value=time;U.uLt.value.set(sm.x*.32+Math.sin(time*.23)*.05,sm.y*.22+Math.cos(time*.19)*.04);
    const hz=1-ss(.5,1.1,t),fz=ss(seq.swap-.02,seq.swap+.42,t);U.uFog.value.set(mix(mix(13,20,hz),70,fz),mix(mix(31,46,hz),170,fz));
    W.run(time,t*1.5);W.clock(ss(seq.closed-.45,seq.set+.05,t),time);
    // sixteen layers: in place along the way, then stacked and closed
    W.layers.forEach((l,i)=>{if(!fin){const z=layerZ(i),d=p[2]-z;l.g.visible=d>-1.5&&d<U.uFog.value.y+1;l.g.position.set(0,0,z);l.g.scale.setScalar(1);const o=ss(26.5,18,d);l.screen.visible=o>.01;l.screen.scale.setScalar(Math.max(o,.01));l.part(ss(10.4,3.2,d));}
      else{const e=ss(.02*(N-1-i),.55+.02*(N-1-i),shut),z=FZ-1.0+mix((N/2-i)*GAP-2,(N/2-i)*.05-.55,e);l.g.visible=shut<.995;l.g.position.set(0,DIAL[1],z);l.g.scale.setScalar(.72);l.screen.visible=false;l.part(0);}});
    const a=ss(.35,.8,shut),fc=fin?FZ+mix(17,0,a):0,sh=fin?FZ+mix(-19,0,ss(0,.6,shut)):0,hn=ss(.6,1,shut);
    W.face.visible=fin||p[2]>-.2;W.face.position.set(DIAL[0],DIAL[1],fc);W.shell.visible=W.face.visible;W.shell.back.visible=fin;W.glass.visible=fin||p[2]>1.4;W.glass.position.set(0,DIAL[1],fin?FZ+mix(34,.42,ss(.68,1,shut)):.42);W.shell.position.set(0,DIAL[1],sh);W.hands.visible=fin;W.hands.position.set(0,DIAL[1],FZ+mix(26,.12,hn));
    const dodge=ss(.42,.80,t);W.balance.visible=fin||t<1.5;W.balance.position.set(fin?0:-5.2*dodge,fin?0:-.38*(1-dodge),fin?mix(FZ+13,FZ-.55,a):-2.2-2.5*dodge);
    const k=Math.round((Z0()-p[2]+DD)/S);for(let j=-1;j<3;j++)W.load(k+j);
    W.layers.forEach((l,i)=>{const u=l.mat.uniforms.uF.value;if(l.ready&&l.fade<1)l.fade=Math.min(1,l.fade+dt*.002);u.z=l.fade;const n=works[i].n-1;u.y=n?n*clamp((t-at[i]-.02)/(DW-.06))*.9999:0;});
    show(hero,1-ss(.06,.3,t));show(end,ss(seq.closed+.05,seq.set+.1,t));
    let on=-1;C.forEach((el,j)=>{show(el,ss(at[j]-.24,at[j]+.08,t)*(1-ss(at[j]+DW-.06,at[j]+DW+.22,t)));if(Math.abs(t-at[j]-DW/2)<(DW+TR)/2)on=j;});
    if(root._on!==on){root._on=on;B.forEach((b,j)=>j===on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));}
    root.classList.toggle('bare',t>last+.4||t<.7);
    // focus rides from one project to the next; the light follows it
    let fz2=0;if(!fin){fz2=mix(0,layerZ(0),ss(.3,1.25,t));for(let i=1;i<N;i++)fz2=mix(fz2,layerZ(i),ss(at[i]-TR*.97,at[i]-TR*.42,t));}
    const wide_=ss(seq.swap-.2,seq.swap+.2,t)*(1-ss(seq.closed-.5,seq.set,t));if(fin)Lz.focus.set(Math.hypot(p[0],p[1]-DIAL[1],p[2]-FZ),mix(4,26,wide_),1.5,0);else Lz.focus.set(Math.max(p[2]-fz2,3),mix(2.3,3.2,hz),1.75,0);
    const sr=fin?mix(12,26,wide_):11;Lz.shadow(scene,[W.back,W.glass,W.face.dial],0,fin?DIAL[1]:mix(0,DIAL[1],hz),fin?FZ:(t<.9?-1:fz2-1),sr,fin?60:26);
    Lz.render(scene,cam,time);
  }
  const Z0=()=>layerZ(0);
  layout();addEventListener('resize',layout);W.load(0);renderer.setRenderTarget(Lz.main);await renderer.compileAsync(scene,cam);render(0,0);renderer.setAnimationLoop(frame);
  if(import.meta.env.DEV)window.__s={W,scene,cam,U,draw:(t,ms)=>render(t,ms/1000),seq,at,lenis,renderer,Lz,vh:()=>vh};
  root.dataset.ready='1';
}
