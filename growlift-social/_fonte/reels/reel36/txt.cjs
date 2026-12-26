// Frase do começo (gancho.png) e da capa (gcapa.png): node txt.cjs <hanken.woff2>
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
const f=fs.readFileSync(process.argv[2]).toString('base64');
const h=(top,s)=>`<style>@font-face{font-family:HG;src:url(data:font/woff2;base64,${f});font-weight:100 900}body{margin:0;background:transparent}div{position:absolute;left:0;right:0;top:${top}px;text-align:center;color:#fff;font:700 ${s}px/1.16 HG;letter-spacing:-.015em;text-shadow:0 2px 20px rgba(0,0,0,.35)}</style><div>Todo casal já teve<br>essa briga.</div>`;
for(const [n,t,s] of [['gancho',165,88],['gcapa',1370,104]]){await p.setContent(h(t,s));await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:n+'.png',omitBackground:true})}await b.close()})()
