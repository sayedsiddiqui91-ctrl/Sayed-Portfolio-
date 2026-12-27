import { defineConfig } from 'vite';
import { works, me } from './src/data.js';
const e = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const links = s => [s.url && ['Visit the live site', s.url], ...(s.links||[])].filter(Boolean).map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${e(t)}</a>`).join('')||'<span class="soon">Live site: working on it</span>';
const card = s => `<article id="w-${s.id}"><div class="shot"><img src="./work/${s.id}.webp" width="1200" height="${750*s.n}" alt="Screens from ${e(s.name)}" loading="lazy" decoding="async"></div><h3>${e(s.name)}</h3><p class="kind">${e(s.kind)}</p><div class="more"><p class="line">${e(s.line)}</p><ul>${s.more.map(m=>`<li>${e(m)}</li>`).join('')}</ul><p class="links">${links(s)}</p></div></article>`;
const contact = `<a href="mailto:${me.email}">${me.email}</a><a href="mailto:${me.studioEmail}">${me.studioEmail}</a>${me.whatsapp?`<a href="https://wa.me/${me.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`:''}<a href="${me.cv}" download>Download my CV</a>`;
export default defineConfig({ base:'./', build:{ chunkSizeWarningLimit:900 }, plugins:[{ name:'works', transformIndexHtml:{order:'pre',handler:h=>h.replace('<!--works-->',works.map(card).join('\n')).replace('<!--contact-->',contact)} }] });
