// node tools/shoot.mjs <out> <w> <h> <stop,stop,...>   stops: numbers, sN (shop N dwell), wall, turn, on, full, end
import {chromium} from 'playwright-core';import fs from 'node:fs';
const [,,out,w='1440',h='900',list='0']=process.argv;fs.rmSync('shots/'+out,{recursive:true,force:true});fs.mkdirSync('shots/'+out,{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,hasTouch:+w<600,isMobile:+w<600})).newPage();const errs=[];p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(m.text().slice(0,700)));p.on('pageerror',e=>errs.push('PAGE '+e.message));
const t0=Date.now();await p.goto(process.env.URL||'http://localhost:5190/');await p.waitForFunction(()=>document.documentElement.dataset.ready,{timeout:40000}).catch(()=>errs.push('not ready'));console.log('ready ms',Date.now()-t0);await p.waitForTimeout(1700);
let n=0;for(const s of list.split(',')){const t=await p.evaluate(s=>{const S=__s,m=/^s(\d+)$/.exec(s);const t=m?S.at[+m[1]]+.35:s in S.seq?S.seq[s]:s==='end'?S.seq.T:+s;S.lenis.scrollTo(t*S.vh(),{immediate:true,force:true});return t},s);await p.waitForTimeout(650);await p.screenshot({path:`shots/${out}/${String(n++).padStart(2,'0')}-${s}.png`});}
console.log('T',await p.evaluate(()=>[__s.seq.T,JSON.stringify(__s.renderer.info.render),__s.renderer.info.memory.textures]).catch(()=>''));console.log([...new Set(errs)].join('\n')||'no console errors');await b.close();
