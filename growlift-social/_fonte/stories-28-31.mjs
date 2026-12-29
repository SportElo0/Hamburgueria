// Stories de 28 a 31/12/2026: um por serviço, cada um com uma cena própria.
// A API do Instagram publica story sem adesivo e sem legenda, então a arte precisa funcionar sozinha:
// o aviso "Imagem feita com IA" vai na própria imagem, e o pedido é responder o story.
// Área livre do Instagram: nada importante acima de 250 px nem abaixo de 1690 px.
//   node growlift-social/_fonte/stories-28-31.mjs [1..5]
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { page } from './pecas.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const url = (...p) => pathToFileURL(path.join(HERE, 'assets', ...p)).href;

const CSS = `
@font-face{font-family:Pincel;src:url(${url('fontes', 'caveat-brush.woff2')})}
@font-face{font-family:Mao;src:url(${url('fontes', 'caveat.ttf')});font-weight:400 700}
@font-face{font-family:Hanken;src:url(${url('fontes', 'hanken.woff2')});font-weight:100 900}
body{background:#0b0f14;color:#fff;font-family:Hanken}
.foto,.som{position:absolute;inset:0;width:1080px;height:1920px}
.t,.p,.r{position:absolute;left:80px;right:80px;margin:0;text-wrap:balance}
.t{font-weight:850;font-size:112px;line-height:1;letter-spacing:-.032em}
.p{font-weight:650;font-size:44px;line-height:1.25}
.ia{position:absolute;left:80px;top:1694px;font-size:24px;font-weight:600;opacity:.85}
.m{position:absolute;font-size:38px;line-height:1.28;font-weight:550;padding:24px 32px 26px;border-radius:30px;color:#14181d}
.m small{display:block;font-size:26px;font-weight:650;color:#6b757f;margin-bottom:4px}
`;

const S = [
  {
    arquivo: '01-ache-o-controle', som: 'linear-gradient(0deg,rgba(18,14,8,.93) 12%,rgba(18,14,8,.72) 21%,transparent 29%)',
    html: `<div class="t" style="top:470px;font-family:Pincel;font-weight:400;letter-spacing:0;font-size:138px;line-height:.92;color:#2c1d05">Ache o controle do ar em 5 segundos.</div>
<div class="p" style="top:744px;color:#2c1d05;font-size:48px;line-height:1.16;font-weight:750">Achou? Manda aqui embaixo onde ele tá e ganha um presente.</div>
<div class="p" style="top:1536px;font-size:48px">Fácil de achar tem que ser a sua empresa. A Growlift faz o site pra isso.</div>`,
  },
  {
    arquivo: '02-maos-ocupadas', foto: 'transform-origin:top;transform:translateY(-130px) scale(1.07)', som: 'linear-gradient(180deg,rgba(8,12,18,.8) 14%,rgba(8,12,18,.5) 25%,transparent 32%),linear-gradient(0deg,rgba(8,12,18,.96) 15%,rgba(8,12,18,.8) 23%,transparent 31%)',
    html: `<div class="t" style="top:262px">Um cliente está ligando.</div>
<svg style="position:absolute;left:466px;top:421px" width="400" height="400" fill="none" stroke="#fff" stroke-width="7"><circle cx="200" cy="200" r="50"/><circle cx="200" cy="200" r="80" opacity=".65"/><circle cx="200" cy="200" r="112" opacity=".35"/></svg>
<div class="t" style="top:1452px;font-size:66px">Você solta o ar pra atender?</div>
<div class="p" style="top:1546px">Não deu? O sistema da Growlift chama o cliente no WhatsApp, se ele aceitar.</div>`,
  },
  {
    arquivo: '03-so-a-geladeira-leu', som: 'none', tinta: '#123a2f',
    html: `<div style="position:absolute;left:272px;top:690px;width:570px;font-family:Mao;font-weight:600;font-size:80px;line-height:91.2px;color:#1d3f9b;transform:rotate(-1deg)">Moço, a geladeira tá gelando que é uma beleza!! Que capricho. Deus abençoe.<br><span style="display:block;margin:34px 0 0 70px">Dona Lourdes</span></div>
<div class="t" style="top:236px;font-size:74px;white-space:nowrap;line-height:1.02">Esse elogio só<br>a geladeira leu.</div>
<div class="p" style="top:1504px;font-size:44px">No Google, o próximo cliente também ia ler. O sistema da Growlift pede a avaliação por você.</div>`,
  },
  {
    arquivo: '04-nao-joga-fora', som: 'linear-gradient(180deg,rgba(6,12,10,.6) 20%,transparent 32%),linear-gradient(0deg,rgba(6,12,10,.96) 15%,rgba(6,12,10,.75) 25%,transparent 38%)',
    html: `<div class="t" style="top:258px;font-size:116px;color:#f0cf86">Não joga fora essa agenda.</div>
<div class="t" style="top:1310px;font-size:88px">Pode ter serviço de 2027 aí dentro.</div>
<div class="p" style="top:1504px;font-size:42px">O sistema da Growlift chama de volta os seus clientes antigos que aceitaram receber mensagem.</div>`,
  },
  {
    arquivo: '05-na-virada', som: 'linear-gradient(180deg,rgba(5,8,22,.72) 18%,rgba(5,8,22,.35) 29%,transparent 40%),linear-gradient(0deg,rgba(5,8,22,.96) 15%,rgba(5,8,22,.7) 28%,transparent 42%)',
    html: `<div class="t" style="top:262px">23h58. O ar de alguém parou.</div>
<div class="m" style="left:80px;top:1166px;background:#fff;border-bottom-left-radius:8px;width:640px"><small>Cliente · 23h58</small>Feliz ano novo!! Meu ar parou de gelar, tem alguém aí?</div>
<div class="m" style="right:80px;top:1352px;background:#d5f7c8;border-bottom-right-radius:8px;width:660px"><small>Sua empresa · 23h58</small>Feliz ano novo! Tem sim. Me fala o bairro que eu já anoto aqui.</div>
<div class="p" style="top:1562px;font-size:50px;font-weight:800">Você brinda. A IA da Growlift responde.</div>`, ex: true,
  },
];

const br = await chromium.launch();
const html = path.join(HERE, 'html', '11-stories');
const saida = path.resolve(HERE, '..', '11-stories');
await fs.mkdir(html, { recursive: true });
await fs.mkdir(saida, { recursive: true });
await Promise.all(S.map(async (s, i) => {
  if (process.argv[2] && Number(process.argv[2]) !== i + 1) return;
  const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  const f = path.join(html, `${s.arquivo}.html`);
  await fs.writeFile(f, page(1080, 1920, `<img class="foto" style="${s.foto || ''}" src="${url('fotos', '29-stories', `${i + 1}.jpg`)}"><div class="som" style="background:${s.som}"></div><div style="color:${s.tinta || '#fff'}">${s.html}<div class="ia">${s.ex || i === 2 ? 'Exemplo ilustrativo. ' : ''}Imagem feita com IA</div></div>`, CSS));
  await pg.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  if (await pg.evaluate(() => !document.querySelector('.foto').naturalWidth)) throw new Error(`Falta a foto ${i + 1}`);
  await pg.screenshot({ path: path.join(saida, `${s.arquivo}.jpg`), type: 'jpeg', quality: 93 });
}));
await br.close();
console.log('stories prontos');
