// Faz a imagem que aparece quando o link de um texto é compartilhado. Rode de novo quando mudar um título: node capas.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const aqui = __dirname, b64 = (f, t) => `data:${t};base64,${fs.readFileSync(path.join(aqui, f)).toString('base64')}`;
const fonte = b64('publico/fonts/onest-latin-wght-normal.woff2', 'font/woff2'), anel = b64('img/anel.webp', 'image/webp'), peca = b64('img/peca.webp', 'image/webp');
const lista = []; for (const pasta of ['blog', 'paginas']) for (const f of fs.readdirSync(path.join(aqui, pasta)).filter((x) => x.endsWith('.md'))) {
  const t = fs.readFileSync(path.join(aqui, pasta, f), 'utf8'), pega = (k) => (t.match(new RegExp(`^${k}: (.+)$`, 'm')) || [])[1]; const c = pega('endereco') || `blog/${f.slice(0, -3)}`; lista.push([c.replace(/\//g, '-'), pega('titulo'), pasta === 'blog' ? 'Blog' : '']); }
lista.push(['blog', 'Modelos prontos e textos curtos para empresas de serviço', 'Blog']);
const pagina = (t, r) => `<style>@font-face{font-family:Onest;src:url(${fonte});font-weight:100 900}*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#f1f2f5;overflow:hidden;position:relative;font-family:Onest;color:#0b1020}
.a{position:absolute;left:800px;top:-90px;width:900px}.p{position:absolute;left:792px;top:392px;width:150px}.l{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:14px;font-size:30px;font-weight:600;letter-spacing:-.02em}.l i{font-style:normal;font-weight:500;color:#586074}
h1{position:absolute;left:72px;bottom:64px;margin:0;width:680px;font-weight:600;letter-spacing:-.04em;line-height:1.08;text-wrap:balance}</style>
<img class="a" src="${anel}"><img class="p" src="${peca}"><div class="l"><svg width="44" height="35" viewBox="50 40 530 415"><path fill="#0865FE" d="M280 48H410L190 450H55Z"/><path fill="#0865FE" fill-rule="evenodd" d="M470 130L570 450H258Z M418 220L480 380H309Z"/></svg>Growlift${r ? ` <i>${r}</i>` : ''}</div><h1 style="font-size:${t.length > 74 ? 52 : t.length > 54 ? 58 : 66}px">${t}</h1>`;
(async () => { const b = await chromium.launch(); fs.mkdirSync(path.join(aqui, 'capas'), { recursive: true });
  const um = async (l) => { const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); for (const [n, t, r] of l) { await p.setContent(pagina(t, r)); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(aqui, 'capas', n + '.jpg'), type: 'jpeg', quality: 82 }); } await p.close(); };
  await Promise.all([0, 1, 2, 3].map((k) => um(lista.filter((_, i) => i % 4 === k)))); await b.close(); console.log(lista.length, 'capas'); })();
