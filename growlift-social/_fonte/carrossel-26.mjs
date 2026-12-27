// Carrossel 26 "5 mensagens prontas" (27/12/2026): uma mensagem por tela, por cima da cena em que ela é usada.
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
.b{position:absolute;right:72px;left:150px;background:#d9fdd3;color:#111b21;border-radius:30px 8px 30px 30px;padding:30px 36px 20px;font-size:50px;line-height:1.25;font-weight:500}
.b em{font-style:normal;background:#ffe27a;border-radius:10px;padding:0 10px}
.b small{display:block;text-align:right;font-size:30px;color:#5b6b74;margin-top:6px}
.btn{position:absolute;left:72px;background:#0865fe;border-radius:999px;padding:32px 52px;font-size:44px;font-weight:800;box-shadow:none}
`;
// Escurece só onde tem texto, para a foto continuar aparecendo.
const cima = (fim = 62, f = 0.9) => `linear-gradient(180deg,rgba(6,9,14,${f}) 0%,rgba(6,9,14,${f * 0.72}) ${fim * 0.55}%,rgba(6,9,14,0) ${fim}%),linear-gradient(0deg,rgba(6,9,14,.88),rgba(6,9,14,.6) 11%,rgba(6,9,14,0) 24%)`;

// [assim] = o que a pessoa troca pelo dela; aparece destacado na mensagem.
const msg = (texto, hora) => `<div class="b" style="bottom:132px">${texto.replace(/\[(.+?)\]/g, '<em>$1</em>')}<small>${hora} ✓✓</small></div><div class="ex">Exemplo ilustrativo</div>`;
const SLIDES = [
  { som: cima(58), html: `<div class="t" style="top:150px;font-size:132px">5 mensagens prontas pra copiar</div><div class="p" style="bottom:64px">Pra quem instala ar ou conserta eletrodoméstico.</div>` },
  { som: cima(60), html: `<div class="t" style="top:170px;font-size:112px">Quando o cliente novo chama</div>${msg('Oi, [nome]! Vi sua mensagem. Qual é o aparelho, o que está acontecendo e em que bairro você está?', '14:06')}` },
  { foto: 'transform-origin:50% 0;transform:translateY(-110px) scale(1.1)', som: cima(48), html: `<div class="t" style="top:170px;font-size:112px">Quando o orçamento fica sem resposta</div>${msg('Oi, [nome]! Conseguiu ver o orçamento? Se ficou dúvida, me fala. Se quiser marcar, tenho [quinta] às [9h].', '18:32')}` },
  { som: cima(60), html: `<div class="t" style="top:170px;font-size:112px">Quando você está saindo</div>${msg('Oi, [nome]! Estou saindo agora e chego por volta das [10h]. Tem lugar pra parar perto?', '09:21')}` },
  { som: cima(60), html: `<div class="t" style="top:170px;font-size:112px">Quando o serviço termina</div><div class="p" style="top:470px">Mande pra todo cliente, não só pra quem elogiou.</div>${msg('Obrigado, [nome]! Ficou tudo certo com a [geladeira]? Se puder, conta no Google como foi: [link]', '16:47')}` },
  { foto: 'transform-origin:20% 0;transform:translateY(-60px) scale(1.42)', som: cima(48), html: `<div class="t" style="top:170px;font-size:112px">Quando o calor está chegando</div><div class="p" style="top:470px">Só pra cliente que aceitou receber seus avisos.</div>${msg('Oi, [nome]! Faz [um ano] que limpei o seu ar. Quer marcar a próxima? Pra não receber mais avisos, responda SAIR.', '10:15')}` },
  { som: cima(66), html: `<div class="t" style="top:170px;font-size:112px">E quando não dá tempo de mandar?</div><div class="p" style="top:475px">A Growlift monta um sistema que responde o seu cliente no WhatsApp.</div><div class="btn" style="bottom:140px">Marque uma conversa: link na bio</div><div class="p" style="bottom:62px;font-size:34px">Salva pra copiar quando precisar.</div>` },
];

const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
const saida = path.resolve(HERE, '..', '09-carrosseis', '26-mensagens-prontas');
await fs.mkdir(path.join(HERE, 'html', '09-carrosseis', '26-mensagens-prontas'), { recursive: true });
for (const [i, s] of SLIDES.entries()) {
  const n = String(i + 1).padStart(2, '0');
  const arq = path.join(HERE, 'html', '09-carrosseis', '26-mensagens-prontas', `${n}.html`);
  await fs.writeFile(arq, page(1080, 1350, `<img class="foto" style="${s.foto || ''}" src="${url('fotos', '26-mensagens', `${i + 1}.jpg`)}"><div class="som" style="background:${s.som}"></div><div class="marca">${MARK}@growlift.ai</div><div class="pag">${i ? `${i + 1}/7` : 'Arrasta →'}</div>${s.html}`, CSS));
  await pg.goto(pathToFileURL(arq).href, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  if (await pg.evaluate(() => !document.querySelector('.foto').naturalWidth)) throw new Error(`Falta a foto ${i + 1}`);
  await pg.screenshot({ path: path.join(saida, `${n}.png`) });
}
await br.close();
console.log(`${SLIDES.length} telas geradas`);
