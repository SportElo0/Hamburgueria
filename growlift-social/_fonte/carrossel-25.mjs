// Carrossel 25 "Teste de 5 minutos", versão com foto (26/12/2026): cada tela é uma cena do dia a dia, sem fundo branco.
// As fotos são ilustrativas, geradas no Higgsfield (prompts em 08-prompts/prompts.md): ninguém nelas é real.
//   node growlift-social/_fonte/carrossel-25.mjs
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
.b{position:absolute;right:72px;background:#d9fdd3;color:#111b21;border-radius:30px 8px 30px 30px;padding:30px 36px 20px;font-size:50px;line-height:1.25;font-weight:500}
.b small{display:block;text-align:right;font-size:30px;color:#5b6b74;margin-top:6px}
.mao{position:absolute;font-family:Caveat;font-weight:700;color:#1b2a55;line-height:1.15}
.busca{position:absolute;left:72px;right:72px;background:#fff;color:#202124;border-radius:999px;padding:34px 44px;font-size:44px;font-weight:500;display:flex;gap:26px;align-items:center}
.busca svg{width:46px;flex:none}
.cham{position:absolute;left:72px;right:72px;background:#1c1f26;border-radius:44px;padding:24px 36px;display:flex;align-items:center;gap:28px}
.cham b{font-size:44px;display:block}.cham span{font-size:32px;color:#c3c8d0}
.cham i{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;flex:none}
.cham i svg{width:46px}
.btn{position:absolute;left:72px;background:#0865fe;border-radius:999px;padding:32px 52px;font-size:44px;font-weight:800}
`;
const TEL = '<svg viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .700-.2 1z"/></svg>';
const LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="#5f6368" stroke-width="2.4" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/></svg>';
// Escurece só onde tem texto, para a foto continuar aparecendo.
const cima = (fim = 62, f = 0.9) => `linear-gradient(180deg,rgba(6,9,14,${f}) 0%,rgba(6,9,14,${f * 0.72}) ${fim * 0.55}%,rgba(6,9,14,0) ${fim}%),linear-gradient(0deg,rgba(6,9,14,.88),rgba(6,9,14,.6) 11%,rgba(6,9,14,0) 24%)`;

const SLIDES = [
  { som: cima(66), html: `<div class="t" style="top:150px;font-size:140px">Peça um orçamento pra sua própria empresa</div><div class="p" style="bottom:64px">Teste de 5 minutos. Dá pra fazer hoje à noite.</div>` },
  { som: cima(60), html: `<div class="t" style="top:170px">Depois das 19h, mande mensagem de outro número</div><div class="b" style="bottom:150px">Oi, quanto custa<br>instalar um split?<small>19:48 ✓✓</small></div><div class="ex">Exemplo ilustrativo</div>` },
  { foto: 'transform-origin:540px 300px;transform:translateY(30px) scale(1.3)', som: cima(42), html: `<div class="t" style="top:170px">Anote a hora de cada resposta</div><div class="mao" style="left:160px;top:640px;font-size:78px;width:330px">Mandei às<br><span style="font-size:130px">19:48</span></div><div class="mao" style="left:600px;top:640px;font-size:78px;width:340px">Resposta às<br><span style="font-size:130px">__:__</span></div><div class="p" style="bottom:108px;font-size:37px;white-space:nowrap">Ninguém respondeu até de manhã? Anota também.</div><div class="ex">Exemplo ilustrativo</div>` },
  { som: cima(60), html: `<div class="t" style="top:170px;font-size:108px">Procure sua empresa no Google</div><div class="busca" style="top:475px">${LUPA}instalação de split perto de mim</div><div class="p" style="bottom:64px">Você aparece? Tem site? O telefone e o horário estão certos?</div>` },
  { som: cima(58), html: `<div class="t" style="top:170px">Ligue com todo mundo ocupado</div><div class="p" style="top:500px;left:600px;text-wrap:wrap">Se ninguém atende, ele recebe alguma resposta?</div><div class="cham" style="bottom:104px"><div style="flex:1"><b>Cliente novo</b><span>Ligando para a sua empresa</span></div><i style="background:#e5383b"><span style="transform:rotate(135deg);display:grid">${TEL}</span></i><i style="background:#2fa84f">${TEL}</i></div><div class="ex">Exemplo ilustrativo</div>` },
  { som: cima(62), html: `<div class="t" style="top:170px">Com pressa e com calor, você teria esperado?</div><div class="p" style="bottom:64px">Leia as suas anotações como se fosse o cliente.</div>` },
  { som: cima(66), html: `<div class="t" style="top:170px">Não gostou do resultado?</div><div class="p" style="top:475px">A Growlift cria um site inteligente que atende o seu cliente no WhatsApp.</div><div class="btn" style="bottom:140px">Marque uma conversa: link na bio</div><div class="p" style="bottom:62px;font-size:34px">Salva pra fazer o teste hoje.</div>` },
];

const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
const saida = path.resolve(HERE, '..', '09-carrosseis', '25-teste-5-minutos');
await fs.mkdir(path.join(HERE, 'html', '09-carrosseis', '25-teste-5-minutos'), { recursive: true });
for (const [i, s] of SLIDES.entries()) {
  const n = String(i + 1).padStart(2, '0');
  const arq = path.join(HERE, 'html', '09-carrosseis', '25-teste-5-minutos', `${n}.html`);
  await fs.writeFile(arq, page(1080, 1350, `<img class="foto" style="${s.foto || ''}" src="${url('fotos', '25-teste', `${i + 1}.jpg`)}"><div class="som" style="background:${s.som}"></div><div class="marca">${MARK}@growlift.ai</div><div class="pag">${i ? `${i + 1}/7` : 'Arrasta →'}</div>${s.html}`, CSS));
  await pg.goto(pathToFileURL(arq).href, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  if (await pg.evaluate(() => !document.querySelector('.foto').naturalWidth)) throw new Error(`Falta a foto ${i + 1}`);
  await pg.screenshot({ path: path.join(saida, `${n}.jpg`), type: 'jpeg', quality: 93 });
}
await br.close();
console.log(`${SLIDES.length} telas geradas`);
