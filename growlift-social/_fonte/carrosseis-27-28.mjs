// Carrosséis de 28/12/2026:
//   27 "Diário de um ar na caixa" (serviço: site que atrai cliente): quem conta é o próprio ar, preso na caixa.
//   28 "Você instalou esse ar em 2024. Olha ele hoje." (serviço: reativação de base): a mesma parede, ano a ano.
// As fotos são ilustrativas, geradas no Higgsfield (prompts em 08-prompts/prompts.md): ninguém nelas é real.
//   node growlift-social/_fonte/carrosseis-27-28.mjs [27|28]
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

const BASE = `
@font-face{font-family:Pincel;src:url(${url('fontes', 'caveat-brush.woff2')})}
@font-face{font-family:Hanken;src:url(${url('fontes', 'hanken.woff2')});font-weight:100 900}
body{background:#0b0f14;color:#fff;font-family:Hanken}
.foto{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover}
.som{position:absolute;inset:0}
.marca{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:14px;font-size:28px;font-weight:700}
.marca svg{width:40px}
.pag{position:absolute;right:64px;top:58px;font-size:28px;font-weight:700}
.ex{position:absolute;left:64px;bottom:44px;font-size:25px;font-weight:600;color:#fff;text-shadow:0 1px 6px #000a}
.btn{position:absolute;left:64px;background:#0865fe;color:#fff;border-radius:999px;padding:30px 50px;font-size:42px;font-weight:800;box-shadow:none}
.card{position:absolute;background:#fff;color:#14181d;border-radius:30px;overflow:hidden}
`;

/* 27: letra de canetão na parede e na caixa. */
const CSS27 = `${BASE}
.w{position:absolute;left:64px;right:64px;font-family:Pincel;color:#10291f;font-size:104px;line-height:.98;text-wrap:balance}
.w small{display:block;font-size:56px;line-height:1.08;margin-top:18px}
.cx{position:absolute;font-family:Pincel;color:#1b120a;opacity:.92;line-height:.9;white-space:nowrap;transform:rotate(-2deg)}
.busca{font-size:34px;font-weight:600;padding:24px 34px;border-bottom:2px solid #e6e9ec;color:#39424c}
.l{display:flex;align-items:center;gap:24px;padding:22px 34px;font-size:32px;line-height:1.2;border-bottom:2px solid #eef0f2}
.l:last-child{border:0}.l b{display:block;font-size:36px}.l span{color:#c4372b;font-weight:700}.l span.ok{color:#137a43}
.l i{flex:none;width:108px;height:108px;border-radius:20px;background:#dfe3e7 center/cover;display:grid;place-items:center;font-style:normal;font-size:46px;color:#8b949e;font-weight:800}
`;
const claro = 'linear-gradient(180deg,rgba(190,222,204,.5),rgba(190,222,204,.28) 26%,rgba(190,222,204,0) 42%),linear-gradient(0deg,rgba(20,12,6,.55),transparent 10%)';
const C27 = {
  pasta: '27-ar-na-caixa', css: CSS27, tinta: '#10291f',
  slides: [
    { som: claro, html: `<div class="w" style="top:138px;font-size:168px;line-height:.86">Diário de um ar na caixa</div><div class="cx" style="left:248px;top:956px;font-size:80px">me tira daqui</div>` },
    { som: claro, html: `<div class="w" style="top:150px;font-size:128px">Cheguei!<small style="font-size:76px">Todo mundo comemorou.</small></div><div class="cx" style="left:436px;top:1100px;font-size:112px">Dia 1</div>` },
    { som: claro, html: `<div class="w" style="top:150px">Virei mesa de centro.<small>Tem até pé em cima de mim.</small></div><div class="cx" style="left:248px;top:1052px;font-size:104px">Dia 2</div>` },
    { som: claro, html: `<div class="w" style="top:150px">Botaram um ventilador em cima de mim.<small>Que humilhação.</small></div><div class="cx" style="left:248px;top:1052px;font-size:104px">Dia 3</div>` },
    { som: claro, html: `<div class="w" style="top:122px;font-size:86px">Foram procurar<br>quem me instala.</div><div class="card" style="left:64px;right:64px;top:306px"><div class="busca" style="padding:15px 34px;font-size:32px">instalador de ar perto de mim</div><div class="l" style="padding:13px 34px"><i style="width:92px;height:92px">?</i><div><b>Instalador 1</b><span>Sem foto, sem avaliação</span></div></div><div class="l" style="padding:13px 34px"><i style="width:92px;height:92px">?</i><div><b>Instalador 2</b><span>Sem telefone, sem site</span></div></div></div><div class="cx" style="left:290px;top:1150px;font-size:84px">Dia 4</div><div class="ex">Exemplo ilustrativo</div>` },
    { som: claro, html: `<div class="w" style="top:132px;font-size:92px">Aí acharam um com site, fotos e avaliações.</div><div class="card" style="left:64px;right:64px;top:350px"><div class="l"><i style="background-image:url(${url('fotos', '28-olha-ele-hoje', '2.jpg')});background-size:210%;background-position:62% 6%"></i><div><b>A sua empresa</b><span class="ok">Site, fotos e avaliações de clientes</span></div></div><div style="margin:6px 34px 30px;background:#0865fe;color:#fff;border-radius:999px;text-align:center;font-weight:800;font-size:36px;padding:20px">Pedir orçamento</div></div><div class="cx" style="left:306px;top:1144px;font-size:84px">Dia 5</div><div class="ex">Exemplo ilustrativo</div>` },
    { foto: 'transform:translateY(66px)', espelho: true, som: `linear-gradient(0deg,rgba(20,12,6,.55),transparent 10%)`, html: `<div class="w" style="top:322px;font-size:104px">Saí da caixa.<br>O gato entrou.</div><div class="cx" style="left:248px;top:1118px;font-size:104px">Dia 6</div>` },
    { tinta: '#fff', som: 'linear-gradient(180deg,rgba(5,14,34,.35),rgba(5,14,34,0) 45%),linear-gradient(0deg,rgba(5,10,22,.96) 14%,rgba(5,10,22,.0) 40%)', html: `<div class="w" style="top:140px;color:#fff;font-size:112px">Tem um ar na caixa perto de você.<small style="font-size:80px;color:#ffd58a">O dono dele te acha?</small></div><div style="position:absolute;left:64px;right:64px;bottom:178px;font-size:38px;line-height:1.28;font-weight:650;text-wrap:balance">A Growlift faz o site que ajuda quem precisa instalar ou consertar a encontrar a sua empresa.</div><div class="btn" style="bottom:52px">Marque uma conversa: link na bio</div>` },
  ],
};

/* 28: foto com a data carimbada no canto, como câmera antiga, e a frase embaixo como legenda de filme. */
const CSS28 = `${BASE}
.t{position:absolute;left:64px;right:64px;font-weight:850;font-size:78px;line-height:1.06;letter-spacing:-.025em;text-wrap:balance}
.t em{font-style:normal;color:#ffb347}
.d{position:absolute;right:64px;font-family:Hanken;font-weight:700;font-size:58px;letter-spacing:.06em;color:#ff9a2e;text-shadow:0 0 14px #ff6a0099;font-variant-numeric:tabular-nums}
.c{display:flex;align-items:center;gap:20px;padding:17px 26px;font-size:30px;font-weight:700;border-bottom:2px solid #eef0f2;line-height:1.1}
.c:last-child{border:0}.c i{flex:none;width:58px;height:58px;border-radius:50%;background:#cfd6dd;display:grid;place-items:center;font-style:normal;color:#5b6570;font-size:28px}
.b{position:absolute;max-width:860px;color:#111b21;padding:24px 32px 16px;font-size:41px;line-height:1.26;font-weight:550}
.b b{display:block;font-size:29px;color:#0865fe;font-weight:800;margin-bottom:4px}
`;
const baixo = 'linear-gradient(180deg,rgba(6,12,22,.6),transparent 13%),linear-gradient(0deg,rgba(6,10,18,.96) 12%,rgba(6,10,18,.8) 24%,transparent 46%)';
const ano = (d, t) => ({ som: baixo, html: `<div class="d" style="bottom:40px">${d}</div><div class="t" style="bottom:136px">${t}</div>` });
const contato = (n) => `<div class="c"><i>${n[0]}</i>${n}</div>`;
const C28 = {
  pasta: '28-olha-ele-hoje', css: CSS28, tinta: '#fff',
  slides: [
    { som: 'linear-gradient(180deg,rgba(6,12,22,.55),transparent 40%)', html: `<div class="t" style="top:136px;font-size:108px;line-height:.98">Você instalou<br>esse ar em 2024.<br><em>Olha ele hoje.</em></div>` },
    ano('12 2024', 'No dia ficou lindo. “Qualquer coisa eu te chamo”, ela disse.'),
    ano('12 2025', 'Um ano depois, ainda gelava. Ninguém lembrou da limpeza.'),
    ano('12 2026', 'Agora ele pinga, faz barulho e não gela.'),
    { som: baixo, html: `<div class="card" style="left:64px;top:392px;width:412px">${['Moço do ar', 'Ar condicionado 2', 'Zé (ar ou fogão?)', 'Instalador novo'].map(contato).join('')}</div><div class="t" style="bottom:136px">Ela até quis te chamar. Mas qual desses é você?</div><div class="ex">Exemplo ilustrativo</div>` },
    { som: baixo, html: `<div class="t" style="bottom:136px">Chamou outro. E a limpeza era pra ser sua.</div>` },
    { som: 'linear-gradient(180deg,rgba(6,12,22,.88),rgba(6,12,22,.55) 26%,transparent 46%),linear-gradient(0deg,rgba(6,10,18,.92),rgba(6,10,18,.5) 24%,transparent 40%)', html: `<div class="t" style="top:140px;font-size:84px">E se ela tivesse recebido uma mensagem antes?</div><div class="b" style="left:64px;bottom:226px;background:#fff;border-radius:8px 30px 30px 30px"><b>Quem instalou o ar</b>Oi, Renata! Seu ar já fez um ano. Quer marcar a limpeza antes do calor?</div><div class="b" style="right:64px;bottom:104px;background:#d9fdd3;border-radius:30px 8px 30px 30px">Quero! Já tinha perdido seu número.</div><div class="ex">Exemplo ilustrativo</div>` },
    { som: 'linear-gradient(180deg,rgba(6,12,22,.86),rgba(6,12,22,.5) 28%,transparent 48%),linear-gradient(0deg,rgba(6,10,18,.96) 16%,transparent 42%)', html: `<div class="t" style="top:140px;font-size:92px">O próximo serviço pode vir de um cliente antigo.</div><div style="position:absolute;left:64px;right:64px;bottom:178px;font-size:38px;line-height:1.28;font-weight:650;text-wrap:balance">A Growlift monta o sistema que chama ele de volta na hora certa. Isso é reativação de base.</div><div class="btn" style="bottom:52px">Marque uma conversa: link na bio</div>` },
  ],
};

const br = await chromium.launch();
await Promise.all([['27', C27], ['28', C28]].filter(([n]) => !process.argv[2] || process.argv[2] === n).map(async ([, c]) => {
  const pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
  const html = path.join(HERE, 'html', '09-carrosseis', c.pasta);
  const saida = path.resolve(HERE, '..', '09-carrosseis', c.pasta);
  await fs.mkdir(html, { recursive: true });
  await fs.mkdir(saida, { recursive: true });
  for (const [i, s] of c.slides.entries()) {
    const n = String(i + 1).padStart(2, '0');
    const cor = `color:${s.tinta || c.tinta}`;
    await fs.writeFile(path.join(html, `${n}.html`), page(1080, 1350, `${s.espelho ? `<img class="foto" style="transform:translateY(-1284px) scaleY(-1)" src="${url('fotos', c.pasta, `${i + 1}.jpg`)}">` : ''}<img class="foto" style="${s.foto || ''}" src="${url('fotos', c.pasta, `${i + 1}.jpg`)}"><div class="som" style="background:${s.som}"></div><div class="marca" style="${cor}">${MARK}@growlift.ai</div><div class="pag" style="${cor}">${i ? `${i + 1}/${c.slides.length}` : 'Arrasta →'}</div>${s.html}`, c.css));
    await pg.goto(pathToFileURL(path.join(html, `${n}.html`)).href, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    if (await pg.evaluate(() => !document.querySelector('.foto').naturalWidth)) throw new Error(`Falta a foto ${c.pasta}/${i + 1}`);
    await pg.screenshot({ path: path.join(saida, `${n}.jpg`), type: 'jpeg', quality: 93 });
  }
  console.log(`${c.pasta}: ${c.slides.length} telas`);
}));
await br.close();
