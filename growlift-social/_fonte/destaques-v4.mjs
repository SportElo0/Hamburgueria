// Destaques e stories v4 (22/12/2026): visual "feito à mão", sem cara de template de IA.
// Papel e tinta, letra de mão (Caveat, licença OFL), marca-texto, setas e círculos desenhados, fotos reais de quem
// autorizou, telas de celular (bloqueio, WhatsApp) com etiqueta "Exemplo ilustrativo". Um layout diferente por story.
//   node growlift-social/_fonte/destaques-v4.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { page } from './pecas.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(ROOT, '03-destaques', 'novos');
const F = (n) => pathToFileURL(path.join(HERE, 'assets', 'fontes', n)).href;
const BLUE = '#0865fe', INK = '#12141a', PAPER = '#f3eee3', YEL = '#ffe14d', RED = '#e5432f';

const CSS = `
@font-face{font-family:Caveat;src:url(${F('caveat.ttf')});font-weight:700}
@font-face{font-family:Marker;src:url(${F('marker.ttf')})}
body{background:${PAPER};color:${INK}}
.safe{position:absolute;left:80px;right:80px;top:250px;bottom:270px;display:flex;flex-direction:column;justify-content:center}
.hand{font-family:Caveat,cursive;font-weight:700;line-height:.95}
.mk{font-family:Marker,Inter,sans-serif;line-height:1.05;letter-spacing:-.01em}
.big{font-size:118px;font-weight:800;letter-spacing:-.04em;line-height:1}
.mid{font-size:66px;font-weight:700;line-height:1.12;letter-spacing:-.02em}
.sm{font-size:44px;font-weight:500;line-height:1.3}
.hl{background:linear-gradient(transparent 52%,${YEL} 52%,${YEL} 92%,transparent 92%);padding:0 8px;margin:0 -8px;-webkit-box-decoration-break:clone}
.blue{color:${BLUE}}
.abs{position:absolute}
.paper{background:#fffdf7;box-shadow:0 22px 40px -22px rgba(0,0,0,.45),0 2px 4px rgba(0,0,0,.12)}
.tape{position:absolute;width:190px;height:58px;background:rgba(255,226,120,.72);box-shadow:0 2px 3px rgba(0,0,0,.15)}
.etq{font-family:Inter;font-size:26px;font-weight:700;color:#6b6b6b;background:rgba(0,0,0,.07);padding:8px 18px;border-radius:999px}
.phone{background:#0d0d0f;border-radius:96px;padding:18px;box-shadow:0 40px 70px -30px rgba(0,0,0,.6)}
.scr{border-radius:80px;overflow:hidden;position:relative;background:radial-gradient(120% 90% at 30% 0%,#35506b 0%,#1b2733 45%,#0d1319 100%);height:100%;color:#fff;font-family:Inter}
.clock{text-align:center;font-size:190px;font-weight:300;letter-spacing:-.04em;line-height:1}
.date{text-align:center;font-size:36px;font-weight:500;opacity:.85;margin-top:50px}
.noti{background:rgba(255,255,255,.2);backdrop-filter:blur(18px);border-radius:40px;padding:26px 30px;margin:0 28px 20px}
.noti .top{display:flex;align-items:center;gap:16px;font-size:26px;opacity:.9}
.noti .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:24px}
.noti b{display:block;font-size:34px;margin-top:12px}.noti p{font-size:32px;margin-top:4px;line-height:1.25;opacity:.95}
.wa{border-radius:40px;overflow:hidden;border:3px solid #d5d1c6;background:#efeae2;box-shadow:0 22px 40px -22px rgba(0,0,0,.4)}
.wa .tp{background:#008069;color:#fff;padding:22px 30px;font-family:Inter;font-size:34px;font-weight:600}
.wa .bd{padding:30px;display:flex;flex-direction:column;gap:16px;font-family:Inter;font-size:36px;line-height:1.3}
.b{max-width:82%;padding:16px 22px 10px;border-radius:22px;color:#111b21;box-shadow:0 1px 1px rgba(0,0,0,.14)}
.b small{display:block;text-align:right;font-size:23px;color:#667781;margin-top:4px}
.b.in{background:#fff;border-top-left-radius:6px;align-self:flex-start}.b.out{background:#d9fdd3;border-top-right-radius:6px;align-self:flex-end}
.btn{display:inline-flex;align-items:center;height:112px;padding:0 54px;border-radius:999px;background:${BLUE};color:#fff;font-size:48px;font-weight:800;font-family:Inter}
`;

// Desenhos à mão (traço irregular de propósito).
const under = (w = 520, c = BLUE) => `<svg width="${w}" height="40" viewBox="0 0 520 40" preserveAspectRatio="none" style="display:block"><path d="M6 24 C 90 10, 170 34, 260 20 S 430 12, 514 26" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M40 34 C 160 26, 300 36, 440 30" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".7"/></svg>`;
const ring = (w, h, c = RED) => `<svg width="${w}" height="${h}" viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M150 8 C 60 6, 6 34, 10 64 C 14 98, 110 114, 190 108 C 270 100, 296 70, 284 40 C 272 14, 200 4, 120 12" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/></svg>`;
const arrow = (c = BLUE, rot = 0) => `<svg width="220" height="160" viewBox="0 0 220 160" style="transform:rotate(${rot}deg)"><path d="M10 20 C 80 0, 170 40, 170 120" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M140 100 L172 138 L200 98" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const cross = (w, c = RED) => `<svg width="${w}" height="30" viewBox="0 0 400 30" preserveAspectRatio="none"><path d="M4 18 C 100 4, 200 26, 396 10" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`;
const etq = '<span class="etq">Exemplo ilustrativo</span>';
const st = (inner, bg = PAPER, color = INK) => page(1080, 1920, `<div class="abs" style="inset:0;background:${bg};color:${color}"></div><div class="safe">${inner}</div>`, CSS);
const note = (txt, x, y, rot = -4, size = 72, color = BLUE) => `<div class="abs hand" style="left:${x}px;top:${y}px;font-size:${size}px;color:${color};transform:rotate(${rot}deg);max-width:${Math.max(420,1000-x)}px">${txt}</div>`;
const lock = (hora, dia, notis, h = 1180, w = 700) => `<div class="phone" style="width:${w}px;height:${h}px"><div class="scr"><div style="padding-top:120px"><div class="clock">${hora}</div><div class="date">${dia}</div></div><div style="position:absolute;left:0;right:0;top:470px">${notis}</div></div></div>`;
const noti = (ic, cor, app, hora, tit, txt) => `<div class="noti"><div class="top"><div class="ic" style="background:${cor}">${ic}</div><span style="flex:1">${app}</span><span>${hora}</span></div><b>${tit}</b>${txt ? `<p>${txt}</p>` : ''}</div>`;
const zap = (nome, ls) => `<div class="wa"><div class="tp">${nome}</div><div class="bd">${ls.map(([k, t, h]) => k === 'dia' ? `<div style="align-self:center;background:#fff;color:#54656f;font-size:24px;padding:6px 18px;border-radius:12px">${t}</div>` : `<div class="b ${k}">${t}<small>${h}${k === 'out' ? ' ✓✓' : ''}</small></div>`).join('')}</div></div>`;
const foto = (f, rot, w = 400) => `<div class="paper" style="width:${w}px;padding:18px 18px 70px;transform:rotate(${rot}deg);position:relative"><div class="tape" style="left:${w / 2 - 95}px;top:-26px;transform:rotate(-3deg)"></div><img src="${pathToFileURL(path.join(HERE, 'assets', 'fontes', f)).href}" style="width:100%;display:block;aspect-ratio:4/5;object-fit:cover"></div>`;

const D = [
  { slug: 'comece-aqui', capa: ['Comece', 'aqui'], s: [
    () => st(`<div style="display:flex;justify-content:center;gap:10px;margin-bottom:70px">${foto('lucas.webp', -5, 420)}${foto('antonio.webp', 4, 420)}</div><div class="hand" style="font-size:150px;text-align:center">Oi! A gente é a <span class="blue">Growlift</span></div><div style="display:flex;justify-content:center">${under(560)}</div><div class="sm" style="text-align:center;margin-top:30px">Lucas e Antônio, de São Paulo.</div>`),
    () => st(`<div class="mk" style="font-size:96px">A gente cria um <span class="hl">site inteligente</span></div><div class="mk" style="font-size:96px;margin-top:20px">que atende seu cliente no <span class="blue">WhatsApp</span></div>${note('mesmo quando você tá ocupado', 120, 1010, -3, 92)}<div class="abs" style="right:90px;top:1130px">${arrow(BLUE, 0)}</div>`),
    () => st(`<div class="hand" style="font-size:120px;margin-bottom:50px">Pra quem é:</div><div class="paper" style="padding:50px 60px 40px;transform:rotate(-1.5deg);background-image:repeating-linear-gradient(transparent 0 78px,#c9d6ea 78px 80px)"><div class="hand" style="font-size:84px;line-height:80px">☐ clínicas<br>☐ assistência técnica<br>☐ ar-condicionado<br>☐ energia solar</div></div>${note('empresa de serviço, em geral', 170, 1180, 2, 80, RED)}`),
    () => st(`<div class="mk" style="font-size:112px;color:#fff">Quem responde <span style="color:${YEL}">primeiro</span> leva o cliente.</div>${note('é só isso.', 520, 1230, -5, 120, '#fff')}`, BLUE, '#fff'),
  ]},
  { slug: 'onde-perde', capa: ['Onde', 'perde'], s: [
    () => st(`<div class="mk" style="font-size:104px;color:#fff;text-align:center">5 lugares onde você perde cliente</div>${note('e nem fica sabendo', 200, 1080, -4, 120, YEL)}`, INK, '#fff'),
    () => st(`<div style="display:flex;justify-content:center">${lock('14:02', 'terça-feira', noti('📞', '#34c759', 'Telefone', '14:02', 'Chamada perdida', 'Número desconhecido'), 1100, 640)}</div>${note('tava em cima da escada…', 90, 1230, -4, 86, RED)}<div class="abs" style="right:0;top:10px">${etq}</div>`, '#d8d2c4'),
    () => st(`<div style="display:flex;justify-content:center">${lock('21:12', 'terça-feira', noti('W', '#25d366', 'WhatsApp', '21:12', 'Cliente novo', 'Boa noite, vocês fazem instalação de ar split? Quanto fica?'), 1100, 640)}</div>${note('só vi de manhã…', 130, 1240, -3, 90, RED)}<div class="abs" style="right:0;top:10px">${etq}</div>`, '#d8d2c4'),
    () => st(`<div class="hand" style="font-size:96px;margin-bottom:34px">o cliente pesquisa seu nome:</div><div class="paper" style="padding:40px;border-radius:30px;font-family:Inter"><div style="border:2px solid #dfe1e5;border-radius:999px;padding:18px 28px;font-size:36px;color:#202124">sua empresa + cidade</div><div style="margin-top:34px;font-size:28px;color:#4d5156">Sem site</div><div style="font-size:44px;color:#1a0dab;font-weight:600">Sua empresa</div><div style="position:relative;font-size:32px;color:#4d5156;margin-top:6px"><span>★ poucas avaliações</span><div class="abs" style="left:-24px;top:-30px">${ring(360, 110)}</div></div></div>${note('será que é confiável?', 200, 1230, 3, 90, RED)}<div style="margin-top:30px">${etq}</div>`),
    () => st(`<div class="mk" style="font-size:100px">Você atende bem… e <span class="hl">ninguém avalia.</span></div><div class="hand" style="font-size:190px;letter-spacing:10px;margin-top:40px;color:${YEL};-webkit-text-stroke:5px ${INK}">☆☆☆☆☆</div>${note('cliente novo desconfia', 180, 1130, -3, 90, RED)}`),
    () => st(`<div class="paper" style="padding:50px 54px;transform:rotate(-2deg);background:#fffdf3;font-family:Inter"><div style="font-size:50px;font-weight:800;margin-bottom:20px">Clientes antigos</div><div style="font-size:42px;line-height:1.9;color:#2b2a22">Marcos<br>Ana<br>Sr. Paulo<br>Dona Cida<br><span style="color:#999">…</span></div></div><div class="hand" style="font-size:106px;margin-top:70px">e ninguém manda mensagem pra eles <span class="blue">há tempos</span></div><div style="margin-top:16px">${etq}</div>`),
  ]},
  { slug: 'teste-5-min', capa: ['Teste', '5 min'], s: [
    () => st(`<div class="mk" style="font-size:100px">Teste de 5 minutos:</div><div class="mk" style="font-size:100px;margin-top:20px">peça orçamento <span class="hl">pra sua própria empresa</span></div>${note('de graça, no seu celular', 230, 1070, -3, 92)}`),
    () => st(`<div class="hand" style="font-size:150px;color:${BLUE}">1</div><div class="mid">Depois das 19h, mande um oi de outro número</div><div style="margin-top:46px">${zap('Sua empresa', [['out', 'Oi, quanto custa?', '19:48']])}</div><div style="margin-top:26px">${etq}</div>`),
    () => st(`<div class="hand" style="font-size:150px;color:${BLUE}">2</div><div class="mid">Anota a hora que mandou e a da primeira resposta</div><div class="paper" style="margin-top:50px;padding:46px 52px;transform:rotate(1.5deg);background:#fffdf3;font-family:Inter;font-size:46px;line-height:1.7"><b style="font-size:52px">Teste</b><br>mandei às <span style="border-bottom:5px dotted #b8a200;font-weight:700">19:48</span><br>respondeu às <span style="border-bottom:5px dotted #b8a200;font-weight:700">__:__</span></div>`),
    () => st(`<div class="hand" style="font-size:150px;color:${BLUE}">3</div><div class="mid">Pesquisa sua empresa no Google, como cliente novo</div><div class="hand" style="font-size:92px;margin-top:60px;color:${RED}">tem site? tem avaliação?<br>o telefone tá certo?</div>`),
    () => st(`<div class="hand" style="font-size:150px;color:${BLUE}">4</div><div class="mid">Liga com todo mundo ocupado</div><div class="hand" style="font-size:100px;margin-top:60px">alguém responde?<br>ou cai no vazio?</div><div class="abs" style="right:100px;top:1050px">${arrow(RED, 10)}</div>`),
    () => st(`<div class="mk" style="font-size:96px;color:#fff">Se você fosse o cliente com pressa…</div><div class="mk" style="font-size:96px;margin-top:30px;color:${YEL}">teria esperado?</div>${note('me conta no direct', 250, 1180, -4, 100, '#fff')}`, BLUE, '#fff'),
  ]},
  { slug: 'servicos', capa: ['Serviços'], s: [
    () => st(`<div class="mk" style="font-size:104px">5 coisas que a gente monta</div><div class="mk" style="font-size:104px;margin-top:20px">pro seu <span class="hl">atendimento</span></div>${note('um de cada vez, sem complicar', 130, 1000, -3, 90)}`),
    () => st(`<div class="hand" style="font-size:130px;color:${BLUE}">1. Site inteligente</div><div class="sm" style="margin:20px 0 50px">O site responde o cliente na hora.</div>${zap('Chat do site', [['in', 'Oi! Em que posso ajudar?', '14:30'], ['out', 'Vocês atendem aos sábados?', '14:30'], ['in', 'Atendemos sim! Quer deixar seu nome e telefone?', '14:31']])}<div style="margin-top:24px">${etq}</div>`),
    () => st(`<div class="hand" style="font-size:130px;color:${BLUE}">2. Atendente de IA</div><div class="sm" style="margin:20px 0 50px">No WhatsApp, com as informações da sua empresa.</div>${zap('Sua empresa', [['out', 'Quanto custa a limpeza do ar?', '21:12'], ['in', 'Boa noite! Posso te ajudar. É split de quantos BTUs? Já anoto o endereço pra equipe.', '21:12']])}<div style="margin-top:24px">${etq}</div>`),
    () => st(`<div class="hand" style="font-size:130px;color:${BLUE}">3. Ligação perdida</div><div class="sm" style="margin:20px 0 50px">Ninguém atendeu? O cliente recebe resposta.</div>${zap('Sua empresa', [['in', 'Oi! Vi que você ligou e não conseguimos atender agora. Como posso te ajudar?', '14:02'], ['out', 'Quero instalar um ar no quarto.', '14:03']])}<div style="margin-top:24px">${etq}</div>`),
    () => st(`<div class="hand" style="font-size:130px;color:${BLUE}">4. Pedido de avaliação</div><div class="sm" style="margin:20px 0 50px">Depois do serviço, todo cliente atendido recebe o convite.</div>${zap('Sua empresa', [['in', 'Oi, Ana! Como foi o atendimento hoje? Se puder, conta pra gente avaliando no Google.', '17:40']])}<div style="margin-top:24px">${etq}</div>`),
    () => st(`<div class="hand" style="font-size:130px;color:${BLUE}">5. Clientes antigos</div><div class="sm" style="margin:20px 0 50px">Quem já comprou volta a receber uma mensagem.</div>${zap('Sua empresa', [['in', 'Oi, Marcos! Faz um tempo que a gente não se fala. Precisa de algo por aqui?', '10:15']])}<div style="margin-top:24px">${etq}</div>`),
    () => st(`<div class="mk" style="font-size:104px;color:#fff">Qual desses resolve o seu <span style="color:${YEL}">problema?</span></div><div style="margin-top:60px"><span class="btn" style="background:#fff;color:${BLUE}">Marcar conversa</span></div>${note('o valor a gente combina na conversa', 90, 1110, -3, 78, '#fff')}`, BLUE, '#fff'),
  ]},
  { slug: 'contato', capa: ['Contato'], s: [
    () => st(`<div class="mk" style="font-size:130px">Chama no <span class="blue">WhatsApp</span></div><div style="display:flex">${under(620)}</div><div class="hand" style="font-size:110px;margin-top:50px">(11) 94227-9336</div><div class="abs" style="right:110px;top:1000px">${arrow(BLUE, 20)}</div>`),
    () => st(`<div class="mk" style="font-size:120px">Marque uma <span class="hl">conversa</span></div><div class="sm" style="margin-top:50px">A gente entende como você atende hoje e mostra o que faz sentido pra sua empresa.</div><div class="abs" style="right:110px;top:1000px">${arrow(BLUE, 20)}</div>`),
  ]},
];

const browser = await chromium.launch();
const pg = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();
for (const d of D.map((x) => x.slug).concat('capas')) await fs.rm(path.join(OUT, d), { recursive: true, force: true });
await fs.mkdir(path.join(OUT, 'capas'), { recursive: true });
for (const d of D) {
  for (let i = 0; i < d.s.length; i++) {
    const hp = path.join(HERE, 'html', 'destaques-v4', d.slug, `${i + 1}.html`);
    await fs.mkdir(path.dirname(hp), { recursive: true });
    await fs.writeFile(hp, d.s[i]());
    await pg.setViewportSize({ width: 1080, height: 1920 });
    await pg.goto(pathToFileURL(hp).href, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => { const s = document.querySelector('.safe'); return s.scrollHeight > s.clientHeight + 4; });
    if (over) console.warn(`${d.slug}/${i + 1}: passa da área segura`);
    await fs.mkdir(path.join(OUT, d.slug), { recursive: true });
    await pg.screenshot({ path: path.join(OUT, d.slug, `${String(i + 1).padStart(2, '0')}.png`) });
  }
  const cp = path.join(HERE, 'html', 'destaques-v4', `capa-${d.slug}.html`);
  await fs.writeFile(cp, page(1080, 1920, `<div class="abs" style="inset:0;background:${BLUE};display:grid;place-items:center"><div class="hand" style="color:#fff;font-size:${d.capa.length > 1 ? 210 : 190}px;text-align:center;transform:rotate(-4deg)">${d.capa.join('<br>')}</div></div>`, CSS));
  await pg.goto(pathToFileURL(cp).href, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(OUT, 'capas', `${d.slug}.png`) });
}
await browser.close();
console.log('ok');
