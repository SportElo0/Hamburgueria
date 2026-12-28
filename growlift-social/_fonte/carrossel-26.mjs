// Carrossel 26 "Você instalando. A IA atendendo." (27/12/2026): um dia do técnico, com a conversa que a IA faz enquanto ele trabalha.
// As fotos são ilustrativas, geradas no Higgsfield (prompts em 08-prompts/prompts.md): ninguém nelas é real.
//   node growlift-social/_fonte/carrossel-26.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { page, MARK } from './pecas.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const url = (...p) => pathToFileURL(path.join(HERE, 'assets', ...p)).href;

const CSS = `
@font-face{font-family:Anton;src:url(${url('fontes', 'anton.ttf')})}
@font-face{font-family:Caveat;src:url(${url('fontes', 'caveat.ttf')});font-weight:400 700}
body{background:#0b0f14;color:#fff}
.foto{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover}
.som{position:absolute;inset:0}
.marca{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:16px;font-size:30px;font-weight:700}
.marca svg{width:44px}
.pag{position:absolute;right:72px;top:66px;font-size:30px;font-weight:700}
.t{position:absolute;left:72px;right:72px;font-family:Anton;font-weight:400;text-transform:uppercase;font-size:120px;line-height:1.2}
.p{position:absolute;left:72px;right:72px;font-size:44px;line-height:1.3;font-weight:600;text-wrap:balance}
.ex{position:absolute;left:72px;bottom:56px;font-size:26px;font-weight:600;color:rgba(255,255,255,.85)}
.cv{position:absolute;left:72px;right:72px;bottom:116px;display:flex;flex-direction:column;gap:18px}
.b{max-width:800px;color:#111b21;padding:24px 32px 14px;font-size:44px;line-height:1.25;font-weight:500}
.b.c{align-self:flex-start;background:#fff;border-radius:8px 30px 30px 30px}
.b.i{align-self:flex-end;background:#d9fdd3;border-radius:30px 8px 30px 30px}
.b b{display:block;font-size:30px;color:#0865fe;font-weight:800;margin-bottom:4px}
.b small{display:block;text-align:right;font-size:26px;color:#5b6b74}
.ag{position:absolute;left:72px;right:72px;bottom:116px;background:#fff;color:#111b21;border-radius:32px;padding:36px 44px}
.ag h3{font-size:38px;font-weight:800;color:#0865fe;margin-bottom:10px}
.ag p{font-size:44px;font-weight:600;padding:12px 0}.ag p b{display:inline-block;width:130px;font-weight:800}
.btn{position:absolute;left:72px;background:#0865fe;border-radius:999px;padding:32px 52px;font-size:44px;font-weight:800;box-shadow:none}
`;
// Escurece só onde tem texto, para a foto continuar aparecendo.
const cima = (fim = 62, f = 0.9) => `linear-gradient(180deg,rgba(6,9,14,${f}) 0%,rgba(6,9,14,${f * 0.72}) ${fim * 0.55}%,rgba(6,9,14,0) ${fim}%),linear-gradient(0deg,rgba(6,9,14,.88),rgba(6,9,14,.6) 11%,rgba(6,9,14,0) 24%)`;

// Conversa: ['c', texto] = cliente (branco, à esquerda); ['i', texto] = a IA da empresa (verde, à direita).
const conversa = (hora, falas) => `<div class="cv">${falas.map(([q, t]) => `<div class="b ${q}">${q === 'i' ? '<b>Atendente com IA</b>' : ''}${t}<small>${hora}${q === 'i' ? ' ✓✓' : ''}</small></div>`).join('')}</div><div class="ex">Exemplo ilustrativo</div>`;
const t2 = (t) => `<div class="t" style="top:160px;font-size:108px">${t}</div>`;
const SLIDES = [
  { foto: 'transform-origin:60% 0;transform:translateY(90px) scale(1.06)', som: `${cima(56)},linear-gradient(#0a1c22 0 90px,transparent 170px)`, html: `<div class="t" style="top:140px;font-size:140px;line-height:1.14">Você instala.<br>A IA atende.</div><div class="p" style="bottom:64px">Veja um dia de trabalho com ela no seu WhatsApp.</div>` },
  { som: cima(52), html: `${t2('14h06. Chega cliente.<br>Você na escada.')}${conversa('14:06', [['c', 'Oi! Quanto custa instalar um split?'], ['i', 'Oi! Depende do aparelho e do local. De quantos BTUs ele é e em que bairro você está?']])}` },
  { foto: 'transform-origin:20% 0;transform:translateY(-190px) scale(1.42)', som: cima(48), html: `${t2('Ela entende o caso e marca a visita')}${conversa('14:08', [['c', '12 mil BTUs, no Centro'], ['i', 'Atendemos aí! Tenho visita amanhã às 9h ou às 14h. Qual fica melhor?'], ['c', '9h!']])}` },
  { foto: 'transform-origin:60% 0;transform:translateY(-290px) scale(1.22)', som: cima(46), html: `${t2('21h52. Você já parou, ela não')}${conversa('21:52', [['c', 'Minha geladeira parou de gelar, e agora?'], ['i', 'Já te ajudo! Tenho horário amanhã às 11h. Quer que eu reserve?']])}` },
  { som: cima(52), html: `${t2('Não sabe a resposta? Ela passa pra você')}${conversa('17:20', [['c', 'Vocês consertam adega?'], ['i', 'Vou confirmar com o técnico e já te respondo por aqui.']])}` },
  { som: cima(52), html: `${t2('De manhã, é só sair pro serviço')}<div class="ag"><h3>Agenda de hoje</h3><p><b>9h</b>Instalar split, Centro</p><p><b>11h</b>Geladeira que não gela</p><p><b>14h</b>Limpeza de ar</p></div><div class="ex">Exemplo ilustrativo</div>` },
  { som: cima(62), html: `${t2('Quer ela no seu WhatsApp?')}<div class="p" style="top:455px">A Growlift monta tudo com as informações do seu negócio.</div><div class="btn" style="bottom:140px">Marque uma conversa: link na bio</div><div class="p" style="bottom:62px;font-size:34px">Manda pra quem vive na escada com o celular tocando.</div>` },
];

const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
const saida = path.resolve(HERE, '..', '09-carrosseis', '26-ia-atende');
await fs.mkdir(path.join(HERE, 'html', '09-carrosseis', '26-ia-atende'), { recursive: true });
for (const [i, s] of SLIDES.entries()) {
  const n = String(i + 1).padStart(2, '0');
  const arq = path.join(HERE, 'html', '09-carrosseis', '26-ia-atende', `${n}.html`);
  await fs.writeFile(arq, page(1080, 1350, `<img class="foto" style="${s.foto || ''}" src="${url('fotos', '26-ia-atende', `${i + 1}.jpg`)}"><div class="som" style="background:${s.som}"></div><div class="marca">${MARK}@growlift.ai</div><div class="pag">${i ? `${i + 1}/7` : 'Arrasta →'}</div>${s.html}`, CSS));
  await pg.goto(pathToFileURL(arq).href, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  if (await pg.evaluate(() => !document.querySelector('.foto').naturalWidth)) throw new Error(`Falta a foto ${i + 1}`);
  await pg.screenshot({ path: path.join(saida, `${n}.jpg`), type: 'jpeg', quality: 93 });
}
await br.close();
console.log(`${SLIDES.length} telas geradas`);
