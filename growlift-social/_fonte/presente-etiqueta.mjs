// Presente do story "Ache o controle" (dez/2026): folha A4 com 8 etiquetas para o técnico colar no aparelho.
//   node growlift-social/_fonte/presente-etiqueta.mjs
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const fonte = pathToFileURL(path.join(HERE, 'assets', 'fontes', 'hanken.woff2')).href;
const linha = (r) => `<div class="l"><b>${r}</b><i></i></div>`;
const et = `<div class="e"><h2>Precisou? Chama quem já conhece o seu aparelho.</h2>${linha('Empresa')}${linha('WhatsApp')}${linha('Serviço feito em')}${linha('Próxima revisão')}</div>`;
const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Etiqueta do aparelho</title><style>
@font-face{font-family:H;src:url(${fonte});font-weight:100 900}@page{size:A4;margin:0}
*{box-sizing:border-box}body{margin:0;width:794px;height:1122px;padding:34px 38px 0;font-family:H;color:#10151b;background:#fff}
header{height:104px}h1{font-size:28px;line-height:1.1;margin:0 0 8px;font-weight:850;letter-spacing:-.02em}header p{margin:0;font-size:14.5px;line-height:1.4;color:#39424c}
main{display:grid;grid-template-columns:1fr 1fr;gap:0}
.e{height:228px;border:1px dashed #9aa4ae;padding:18px 20px;margin:-1px 0 0 -1px}
h2{margin:0 0 6px;font-size:18px;line-height:1.15;font-weight:850;color:#0865fe;text-wrap:balance}
.l{display:flex;align-items:flex-end;gap:8px;height:34px;font-size:13.5px}.l b{white-space:nowrap}.l i{flex:1;border-bottom:1.5px solid #10151b;margin-bottom:3px}
footer{margin-top:14px;font-size:12.5px;color:#39424c}</style>
<header><h1>Etiqueta do aparelho</h1><p>Imprima em papel adesivo, recorte no tracejado, preencha à caneta e cole na lateral do ar, da geladeira ou da máquina que você instalou ou consertou. Assim o cliente acha o seu contato na próxima vez.</p></header>
<main>${et.repeat(8)}</main><footer>Presente da Growlift · @growlift.ai · growlift.com.br</footer></html>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1122 }, deviceScaleFactor: 2 });
const f = path.join(HERE, 'html', 'presente-etiqueta.html');
(await import('node:fs')).writeFileSync(f, html);
await p.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
const s = path.resolve(HERE, '..', '10-presentes', 'etiqueta-do-aparelho');
await p.pdf({ path: `${s}.pdf`, format: 'A4', printBackground: true });
await p.screenshot({ path: `${s}.jpg`, type: 'jpeg', quality: 93 });
await b.close();
