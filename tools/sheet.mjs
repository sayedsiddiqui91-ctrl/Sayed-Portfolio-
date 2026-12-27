import s from 'sharp';import fs from 'node:fs';
const [,,out,dir,re,w='480',h='300',c='4']=process.argv;const f=fs.readdirSync(dir).filter(x=>new RegExp(re).test(x)&&/\.(png|jpe?g|webp)$/.test(x)).sort();const W=+w,H=+h,C=+c;
const k=await Promise.all(f.map(async(n,i)=>({input:await s(dir+'/'+n).resize(W,H,{fit:'contain',position:'top',background:'#333'}).composite([{input:Buffer.from(`<svg width="${Math.min(W,150)}" height="18"><rect width="150" height="18"/><text x="3" y="14" fill="#ff0" font-size="13">${n}</text></svg>`),top:0,left:0}]).png().toBuffer(),left:(i%C)*W,top:Math.floor(i/C)*H})));
await s({create:{width:W*C,height:H*Math.ceil(f.length/C),channels:3,background:'#222'}}).composite(k).jpeg({quality:82}).toFile(out)
