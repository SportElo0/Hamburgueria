// 24/12/2026: revisão para dar credibilidade. Ficam 4 destaques (Quem somos, Serviços, Por dentro, Como começa); saíram
// Comece aqui, Onde perde e Teste 5 min, que repetiam Serviços e os carrosséis 24 e 25. Telas reais em assets/telas/.
// Destaques e stories v5 (23/12/2026): nicho conserto de eletrodomésticos e instalação de ar-condicionado.
// Linguagem visual do ofício: pôster com letra condensada (Anton), ordem de serviço em papel térmico (Courier Prime),
// anotação à mão (Caveat), telas de celular e conversas de WhatsApp simuladas ("Exemplo ilustrativo"). Fontes: OFL.
//   node growlift-social/_fonte/destaques-v5.mjs   → 03-destaques/novos/<destaque>/NN.png + capas/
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
// Pasta numerada na ordem de criar no Instagram (o último criado fica na frente).
const pasta = (slug) => `${['como-comeca', 'por-dentro', 'servicos', 'quem-somos'].indexOf(slug) + 1}-${slug}`;
const F = (n) => pathToFileURL(path.join(HERE, 'assets', 'fontes', n)).href;
const BLUE = '#0865fe', INK = '#14161c', CREAM = '#f1ebdd', KRAFT = '#d9c9a8', YEL = '#ffe14d', RED = '#e5432f', HOT = '#ff5a1f';

const CSS = `
@font-face{font-family:Anton;src:url(${F('anton.ttf')})}
@font-face{font-family:Caveat;src:url(${F('caveat.ttf')});font-weight:700}
@font-face{font-family:Courier Prime;src:url(${F('courier.ttf')});font-weight:700}
body{background:${CREAM};color:${INK}}
.safe{position:absolute;left:80px;right:80px;top:250px;bottom:270px;display:flex;flex-direction:column;justify-content:center}
.abs{position:absolute}
.safe>*{flex-shrink:0}
.an{font-family:Anton,Impact,sans-serif;text-transform:uppercase;letter-spacing:.005em;line-height:1.02}
.hand{font-family:Caveat,cursive;font-weight:700;line-height:.95}
.cp{font-family:'Courier Prime',monospace;font-weight:700}
.sm{font-size:46px;font-weight:500;line-height:1.3;font-family:Inter}
.hl{background:linear-gradient(transparent 50%,${YEL} 50%,${YEL} 94%,transparent 94%);padding:0 10px;margin:0 -10px;-webkit-box-decoration-break:clone}
.blue{color:${BLUE}}.hot{color:${HOT}}
.paper{background:#fffdf7;box-shadow:0 22px 40px -22px rgba(0,0,0,.45),0 2px 4px rgba(0,0,0,.12)}
.tape{position:absolute;width:190px;height:58px;background:rgba(255,226,120,.72);box-shadow:0 2px 3px rgba(0,0,0,.15)}
.etq{font-family:Inter;font-size:26px;font-weight:700;color:#6b6b6b;background:rgba(0,0,0,.08);padding:8px 18px;border-radius:999px}
.phone{background:#0d0d0f;border-radius:96px;padding:18px;box-shadow:0 40px 70px -30px rgba(0,0,0,.6)}
.scr{border-radius:80px;overflow:hidden;position:relative;background:radial-gradient(120% 90% at 30% 0%,#35506b 0%,#1b2733 45%,#0d1319 100%);height:100%;color:#fff;font-family:Inter}
.clock{text-align:center;font-size:190px;font-weight:300;letter-spacing:-.04em;line-height:1}
.date{text-align:center;font-size:36px;font-weight:500;opacity:.85;margin-top:50px}
.noti{background:rgba(255,255,255,.2);backdrop-filter:blur(18px);border-radius:40px;padding:26px 30px;margin:0 28px 20px}
.noti .top{display:flex;align-items:center;gap:16px;font-size:26px;opacity:.9}
.noti .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:24px}
.noti b{display:block;font-size:34px;margin-top:12px}.noti p{font-size:32px;margin-top:4px;line-height:1.25;opacity:.95}
.wa{border-radius:40px;overflow:hidden;border:3px solid #cdbf9f;background:#efeae2;box-shadow:0 22px 40px -22px rgba(0,0,0,.4)}
.wa .tp{background:#008069;color:#fff;padding:22px 30px;font-family:Inter;font-size:34px;font-weight:600}
.wa .bd{padding:30px;display:flex;flex-direction:column;gap:14px;font-family:Inter;font-size:32px;line-height:1.3}
.b{max-width:84%;padding:16px 22px 10px;border-radius:22px;color:#111b21;box-shadow:0 1px 1px rgba(0,0,0,.14)}
.b small{display:block;text-align:right;font-size:23px;color:#667781;margin-top:4px}
.b.in{background:#fff;border-top-left-radius:6px;align-self:flex-start}.b.out{background:#d9fdd3;border-top-right-radius:6px;align-self:flex-end}
.btn{display:inline-flex;align-items:center;height:116px;padding:0 56px;border-radius:999px;background:#fff;color:${BLUE};font-size:50px;font-weight:800;font-family:Inter}
/* ordem de serviço em papel térmico */
.ticket{position:relative;filter:drop-shadow(0 20px 22px rgba(0,0,0,.28));transform:rotate(var(--r,-1.5deg))}
.ticket .in{background:#fffef8;padding:46px 52px 30px;font-family:'Courier Prime',monospace;font-weight:700;font-size:40px;line-height:1.45;color:#222}
.ticket .zz{height:26px;background:linear-gradient(135deg,#fffef8 25%,transparent 25%) -13px 0,linear-gradient(225deg,#fffef8 25%,transparent 25%) -13px 0;background-size:26px 26px}
.ticket .zt{height:26px;background:linear-gradient(45deg,#fffef8 25%,transparent 25%) -13px 0,linear-gradient(315deg,#fffef8 25%,transparent 25%) -13px 0;background-size:26px 26px}
.ticket h5{font-size:34px;letter-spacing:.14em;text-align:center;border-bottom:4px dashed #888;padding-bottom:16px;margin-bottom:16px}
.row{display:flex;gap:14px}.row i{flex:1;border-bottom:4px dotted #999;transform:translateY(-12px)}
.stamp{position:absolute;font-family:Anton;font-size:86px;color:${RED};border:10px solid ${RED};padding:2px 22px;border-radius:12px;transform:rotate(-12deg);opacity:.88;letter-spacing:.04em;background:rgba(255,254,248,.55)}
`;

const note = (txt, x, y, rot = -4, size = 72, color = BLUE) => `<div class="abs hand" style="left:${x}px;top:${y}px;font-size:${size}px;color:${color};transform:rotate(${rot}deg);max-width:${Math.max(420, 1000 - x)}px">${txt}</div>`;
const under = (w = 520, c = BLUE) => `<svg width="${w}" height="40" viewBox="0 0 520 40" preserveAspectRatio="none" style="display:block"><path d="M6 24 C 90 10, 170 34, 260 20 S 430 12, 514 26" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M40 34 C 160 26, 300 36, 440 30" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" opacity=".7"/></svg>`;
const ring = (w, h, c = RED) => `<svg width="${w}" height="${h}" viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M150 8 C 60 6, 6 34, 10 64 C 14 98, 110 114, 190 108 C 270 100, 296 70, 284 40 C 272 14, 200 4, 120 12" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/></svg>`;
const arrow = (c = BLUE, rot = 0) => `<svg width="220" height="160" viewBox="0 0 220 160" style="transform:rotate(${rot}deg)"><path d="M10 20 C 80 0, 170 40, 170 120" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M140 100 L172 138 L200 98" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const etq = '<span class="etq">Exemplo ilustrativo</span>';
const st = (inner, bg = CREAM, color = INK) => page(1080, 1920, `<div class="abs" style="inset:0;background:${bg};color:${color}"></div><div class="safe" style="color:${color}">${inner}</div>`, CSS);
const noti = (ic, cor, app, hora, tit, txt) => `<div class="noti"><div class="top"><div class="ic" style="background:${cor}">${ic}</div><span style="flex:1">${app}</span><span>${hora}</span></div><b>${tit}</b>${txt ? `<p>${txt}</p>` : ''}</div>`;
const lock = (hora, dia, notis, h = 960, w = 600) => `<div class="phone" style="width:${w}px;height:${h}px"><div class="scr"><div style="padding-top:120px"><div class="clock">${hora}</div><div class="date">${dia}</div></div><div style="position:absolute;left:0;right:0;top:470px">${notis}</div></div></div>`;
const zap = (nome, ls) => `<div class="wa"><div class="tp">${nome}</div><div class="bd">${ls.map(([k, t, h]) => (k === 'dia' ? `<div style="align-self:center;background:#fff;color:#54656f;font-size:24px;padding:6px 18px;border-radius:12px">${t}</div>` : `<div class="b ${k}">${t}<small>${h}${k === 'out' ? ' ✓✓' : ''}</small></div>`)).join('')}</div></div>`;
const foto = (f, rot, w = 400, nome = '') => `<div class="paper" style="width:${w}px;padding:18px 18px 84px;transform:rotate(${rot}deg);position:relative"><div class="tape" style="left:${w / 2 - 95}px;top:-26px;transform:rotate(-3deg)"></div><img src="${pathToFileURL(path.join(HERE, 'assets', 'fontes', f)).href}" style="width:100%;display:block;aspect-ratio:4/5;object-fit:cover">${nome ? `<div class="hand" style="position:absolute;left:0;right:0;bottom:12px;text-align:center;font-size:56px;color:${INK}">${nome}</div>` : ''}</div>`;
const ticket = (titulo, linhas, r = -1.5, extra = '') => `<div class="ticket" style="--r:${r}deg"><div class="zt"></div><div class="in"><h5>${titulo}</h5>${linhas.map(([a, b]) => `<div class="row"><span>${a}</span><i></i><span>${b}</span></div>`).join('')}</div><div class="zz"></div>${extra}</div>`;
const num = (n, c = BLUE) => `<div class="an" style="font-size:230px;line-height:.8;color:${c}">${n}</div>`;
const svc = (n, titulo, sub, chat) => st(`<div style="display:flex;align-items:flex-end;gap:30px">${num(n)}<div class="an" style="font-size:86px;line-height:.95;padding-bottom:6px">${titulo}</div></div><div class="sm" style="margin:26px 0 44px">${sub}</div>${chat}<div style="margin-top:24px">${etq}</div>`);


const GOLD = '#fbbc04';
const estrela = (cheia = true, size = 110) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="${cheia ? GOLD : 'none'}" stroke="${cheia ? '#e59e00' : '#9aa0a6'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const navegador = (conteudo) => `<div style="border-radius:34px;overflow:hidden;background:#fff;border:3px solid #cdbf9f;box-shadow:0 22px 40px -22px rgba(0,0,0,.4);font-family:Inter"><div style="background:#e8e4da;padding:18px 24px;display:flex;align-items:center;gap:14px"><i style="width:18px;height:18px;border-radius:50%;background:#ff5f57"></i><i style="width:18px;height:18px;border-radius:50%;background:#febc2e"></i><i style="width:18px;height:18px;border-radius:50%;background:#28c840"></i><span style="margin-left:14px;background:#fff;border-radius:999px;padding:8px 24px;font-size:28px;color:#555;flex:1">friocerto.com.br</span></div>${conteudo}</div>`;
const cartao = (titulo, linhas, cor = BLUE) => `<div class="paper" style="border-radius:30px;overflow:hidden;font-family:Inter"><div style="background:${cor};color:#fff;padding:22px 32px;font-size:36px;font-weight:800">${titulo}</div><div style="padding:14px 32px 22px">${linhas.map(([a, b]) => `<div style="display:flex;justify-content:space-between;gap:20px;padding:16px 0;border-bottom:2px solid #eee;font-size:34px"><span style="color:#666">${a}</span><b style="text-align:right">${b}</b></div>`).join('')}</div></div>`;
const seta = `<div style="text-align:center;font-size:90px;line-height:1;color:${BLUE};margin:10px 0;font-family:Caveat;font-weight:700">↓</div>`;
const visual = {
  site: () => {
    const sala = `<svg width="100%" height="215" viewBox="0 20 540 300" preserveAspectRatio="xMidYMid slice" style="display:block;border-radius:34px"><defs><linearGradient id="par" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c7fe0"/><stop offset="1" stop-color="#0a4fb5"/></linearGradient><linearGradient id="spl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe8f5"/></linearGradient><radialGradient id="sol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff7a1a"/></radialGradient></defs><rect width="540" height="330" rx="34" fill="url(#par)"/><circle cx="468" cy="62" r="54" fill="#ff7a1a" opacity=".25"/><circle cx="468" cy="62" r="36" fill="url(#sol)"/><g stroke="#ffd23f" stroke-width="5" stroke-linecap="round"><path d="M468 8v-4M510 22l4-4M526 62h4M510 102l4 4M426 22l-4-4"/></g><rect x="60" y="44" width="330" height="104" rx="26" fill="url(#spl)" stroke="#bcd0ea" stroke-width="3"/><rect x="84" y="112" width="282" height="16" rx="8" fill="#c9d6ea"/><rect x="84" y="66" width="86" height="9" rx="4.5" fill="#c9d6ea"/><circle cx="352" cy="74" r="7" fill="#2de08a"/><text x="300" y="80" font-family="Inter" font-size="15" font-weight="800" fill="#0a4fb5">21°</text><g fill="none" stroke="#bfe6ff" stroke-width="7" stroke-linecap="round"><path d="M100 164c-16 22 16 40 0 70s16 40 0 64"/><path d="M170 164c-16 22 16 40 0 70s16 40 0 64"/><path d="M240 164c-16 22 16 40 0 70s16 40 0 64"/><path d="M310 164c-16 22 16 40 0 70s16 40 0 64"/></g><g fill="#fff" opacity=".9"><path d="M392 196l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z"/><path d="M450 262l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" opacity=".8"/></g><rect x="0" y="292" width="540" height="38" fill="#083d8f" opacity=".6"/></svg>`;
    const tile = (cor, txt, ico) => `<div style="flex:1;background:${cor};border-radius:24px;padding:18px 10px 16px;text-align:center;box-shadow:0 10px 22px -8px rgba(0,0,0,.4)"><div style="width:62px;height:62px;margin:0 auto 10px;border-radius:50%;background:rgba(255,255,255,.95);display:grid;place-items:center"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0b2a5b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ico}</svg></div><div style="font-size:25px;font-weight:800;color:#0b2a5b">${txt}</div></div>`;
    return `<div class="phone" style="width:620px;height:1120px;margin:0 auto;transform:rotate(-1.5deg)"><div style="border-radius:80px;overflow:hidden;background:#fff;height:100%;position:relative;font-family:Inter"><div style="display:flex;align-items:center;justify-content:space-between;padding:34px 34px 16px"><div style="display:flex;align-items:center;gap:12px;font-size:34px;font-weight:800;color:#0b2a5b"><span style="width:42px;height:42px;border-radius:13px;background:#0865fe;color:#fff;display:grid;place-items:center;font-size:26px">❄</span>Frio Certo</div><div style="background:#ff7a1a;color:#fff;font-size:22px;font-weight:800;padding:10px 18px;border-radius:999px">Ligar</div></div><div style="background:linear-gradient(180deg,#071f4a,#0a3d8f);padding:30px 30px 26px;color:#fff"><div style="display:inline-block;background:#ffd23f;color:#3a2a00;font-size:21px;font-weight:800;letter-spacing:.08em;padding:8px 16px;border-radius:999px">INSTALAÇÃO · LIMPEZA · CONSERTO</div><div class="an" style="font-size:78px;line-height:.98;margin:16px 0 18px">Chega de <span style="color:#ffd23f">calor</span> dentro de casa</div>${sala}<div style="display:flex;gap:12px;margin-top:20px"><div style="flex:1.5;background:#25d366;color:#04300f;font-size:27px;font-weight:800;padding:18px 10px;border-radius:999px;text-align:center">Pedir orçamento</div><div style="flex:1;border:3px solid #fff;color:#fff;font-size:25px;font-weight:800;padding:15px 10px;border-radius:999px;text-align:center">WhatsApp</div></div></div><div style="display:flex;gap:12px;padding:18px 22px 22px;background:#f1f6ff">${tile('#ffd23f','Instalação','<rect x="3" y="4" width="18" height="9" rx="3"/><path d="M7 17v3M12 17v3M17 17v3"/>')}${tile('#9fd8ff','Limpeza','<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/>')}${tile('#ffb27a','Conserto','<path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>')}</div><div style="margin:4px 22px 0 auto;width:470px;background:#fff;border-radius:28px;box-shadow:0 12px 30px rgba(0,0,0,.28);border:2px solid #e5e8ee;overflow:hidden"><div style="background:#0865fe;color:#fff;padding:12px 18px;font-size:24px;font-weight:800;display:flex;justify-content:space-between"><span>Atendimento</span><span style="color:#7dffb0">● online</span></div><div style="padding:14px 18px 16px;font-size:24px;line-height:1.3"><div style="background:#eef1f6;border-radius:16px;padding:10px 14px;display:inline-block">Oi! Sou a assistente virtual da Frio Certo. Qual aparelho precisa de ajuda?</div></div></div></div></div>`;
  },
  atendente: () => `${zap('Frio Certo Climatização', [['out', 'Boa noite, meu ar parou de gelar. Vocês atendem amanhã?', '21:12'], ['in', 'Boa noite! Aqui é a assistente virtual da Frio Certo 😊 Vou encaminhar sua visita pra equipe confirmar o horário. Qual a marca e os BTUs do aparelho? Se puder, manda foto da etiqueta.', '21:12']])}${seta}${cartao('Pedido encaminhado pra sua equipe ✓', [['Aparelho', 'Split 12.000 BTUs'], ['Problema', 'Não gela'], ['Visita', 'amanhã, equipe confirma']])}`,
  ligacao: () => `<div style="background:linear-gradient(160deg,#35506b,#0d1319);border-radius:40px;padding:26px 0 8px;color:#fff;font-family:Inter">${noti('📞', '#34c759', 'Telefone', '14:02', 'Chamada perdida', 'Número desconhecido')}</div>${seta}${zap('Frio Certo Climatização', [['in', 'Oi! Aqui é a assistente virtual da Frio Certo. Você ligou e a equipe estava em atendimento. Precisa de instalação, limpeza ou conserto? Pode responder aqui mesmo 😊', '14:02']])}<div class="hand blue" style="font-size:56px;margin-top:16px">quem liga escolhe receber no WhatsApp</div>`,
  avaliacao: () => `${zap('Frio Certo Climatização', [['in', 'Oi, Ana! Aqui é da Frio Certo 😊 Obrigado por escolher a gente! O ar já está gelando bem? Se puder, conta como foi o atendimento. Leva menos de 1 minuto e ajuda outras pessoas a nos encontrar: (link do Google)', '17:40']])}${seta}<div class="paper" style="border-radius:30px;padding:34px 30px 30px;text-align:center;font-family:Inter"><div style="font-size:36px;font-weight:700;color:#202124">Avalie Frio Certo Climatização</div><div style="display:flex;justify-content:center;gap:10px;margin-top:20px">${estrela(false)}${estrela(false)}${estrela(false)}${estrela(false)}${estrela(false)}</div><div style="font-size:28px;color:#5f6368;margin-top:12px">Google · avaliação pública</div></div>`,
  base: () => cartao('Sua base de clientes', [['Marcos', 'instalou há 1 ano'], ['Ana', 'revisão há 8 meses'], ['Sr. Paulo', 'instalou há 1 ano'], ['Dona Cida', 'última visita há 2 anos']], '#33415c') + seta + zap('Frio Certo Climatização', [['in', 'Oi, Marcos! Aqui é o Rafael, da Frio Certo 😊 Já faz 1 ano que instalamos o ar do seu quarto. Pra ele continuar gelando bem no calor, vale fazer a limpeza e a revisão. Quer que eu veja um horário essa semana? (Pra não receber mais avisos, responda SAIR.)', '10:15']]),
};
const svc2 = (n, titulo, sub, vis) => st(`<div style="display:flex;align-items:flex-end;gap:30px">${num(n)}<div class="an" style="font-size:80px;line-height:.95;padding-bottom:6px">${titulo}</div></div><div class="sm" style="margin:20px 0 30px;font-size:42px">${sub}</div>${vis}<div style="margin-top:18px">${etq}</div>`);

// Tela real dentro do celular. `corte` é a altura visível.
const tela = (f, h = 1010, w = 590) => `<div class="phone" style="width:${w}px;height:${h}px;margin:0 auto;padding:16px;border-radius:84px"><div style="border-radius:69px;overflow:hidden;height:100%;background:#f0f2f7"><img src="${pathToFileURL(path.join(HERE, 'assets', 'telas', f)).href}" style="width:100%;display:block"></div></div>`;
// Lugar do adesivo de link: só a seta, sem texto embaixo (o Instagram não põe o adesivo por cima de texto).
const toque = (c = '#fff') => `<div style="margin-top:50px;height:330px;position:relative"><div class="hand" style="font-size:80px;color:${c}">toque aqui</div><div class="abs" style="left:290px;top:20px">${arrow(c, 6)}</div></div>`;
const socio = (foto_, nome, area, texto, linhas, r) => st(`<div style="display:flex;align-items:center;gap:44px"><div style="flex:none">${foto(foto_, r, 400)}</div><div><div class="an" style="font-size:150px;line-height:.95">${nome}</div><div class="hand blue" style="font-size:66px;margin-top:22px;transform:rotate(-2deg)">${area}</div></div></div><div class="sm" style="margin:70px 0 56px;font-size:50px">${texto}</div>${ticket('NO SEU PROJETO', linhas.map((l) => [l, '✓']), -r / 4)}`);
const passo = (n, titulo, texto, vis) => st(`${num(n)}<div class="an" style="font-size:104px;margin:26px 0 24px;line-height:1">${titulo}</div><div class="sm" style="margin-bottom:56px">${texto}</div>${vis}`);
const linhasNao = (ls) => `<div class="paper" style="border-radius:34px;padding:14px 44px">${ls.map((l, i) => `<div style="display:flex;gap:30px;align-items:center;padding:34px 0;${i ? 'border-top:3px solid #ece7da' : ''}"><svg width="60" height="60" viewBox="0 0 60 60" style="flex:none"><path d="M12 12L48 48M47 11L13 49" stroke="${RED}" stroke-width="10" stroke-linecap="round"/></svg><div style="font-family:Inter;font-size:45px;font-weight:600;line-height:1.22">${l}</div></div>`).join('')}</div>`;
const assinatura = `<svg width="330" height="110" viewBox="0 0 330 110"><path d="M8 82C40 20 58 6 62 30S34 96 48 92 84 44 96 50 84 88 100 84 126 50 138 54 128 86 146 82 180 40 190 46 178 88 200 80 250 60 322 66" fill="none" stroke="${BLUE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const D = [
  { slug: 'quem-somos', glifo: 'dupla', s: [
    () => st(`<div style="display:flex;justify-content:center;gap:12px;margin-bottom:70px">${foto('lucas.webp', -5, 430, 'Lucas')}${foto('antonio.webp', 4, 430, 'Antônio')}</div><div class="an" style="font-size:128px;text-align:center;line-height:1">A Growlift é<br><span class="blue">a gente.</span></div><div class="sm" style="text-align:center;margin-top:34px;font-size:50px">Dois desenvolvedores de São Paulo que montam o sistema que cuida do seu cliente.</div>`),
    () => socio('lucas.webp', 'Lucas', 'marketing, sites e atendimento', 'Pensa em como o cliente encontra a sua empresa e é bem atendido.', ['Estuda o seu negócio', 'Desenha o seu site', 'Escreve as mensagens'], -4),
    () => socio('antonio.webp', 'Antônio', 'programação e inteligência artificial', 'Faz tudo funcionar por dentro, enquanto você está no serviço.', ['Programa o sistema', 'Prepara a atendente de IA', 'Liga as automações'], 4),
    () => st(`<div class="an" style="font-size:164px;color:#fff;line-height:1.1">Quem conversa com você é <span style="color:${YEL}">quem monta.</span></div><div class="hand" style="font-size:96px;margin-top:56px;transform:rotate(-3deg)">sem vendedor no meio</div>`, BLUE, '#fff'),
    () => st(`<div class="an" style="font-size:118px;margin-bottom:54px">O que a gente<br><span style="color:${RED}">não faz</span></div>${linhasNao(['Prometer número de vendas ou o 1º lugar no Google', 'Inventar ou comprar avaliação', 'Cobrar comissão do que você vende', 'Disparar campanha pra quem não aceitou receber'])}`),
  ]},
  { slug: 'servicos', glifo: 'floco', s: [
    () => st(`<div class="an" style="font-size:150px;line-height:.98">As 5 partes do nosso <span class="hl">sistema</span></div>${note('um de cada vez, sem complicar', 130, 1000, -3, 90, BLUE)}`),
    () => svc2(1, 'Site inteligente', 'O site responde o cliente a qualquer hora.', visual.site()),
    () => svc2(2, 'Atendente de IA', 'No WhatsApp, com os dados da empresa.', visual.atendente()),
    () => svc2(3, 'Ligação perdida', 'Ninguém atendeu? Segue no WhatsApp.', visual.ligacao()),
    () => svc2(4, 'Pedido de avaliação', 'Depois do serviço, o mesmo convite pra todo cliente que aceitou receber.', visual.avaliacao()),
    () => svc2(5, 'Reativação de clientes', 'Quem aceitou receber volta a ser lembrado.', visual.base()),
    () => st(`<div class="an" style="font-size:160px;color:#fff;line-height:.98">Qual desses resolve o seu <span style="color:${YEL}">problema?</span></div><div class="hand" style="font-size:78px;margin-top:44px;transform:rotate(-2deg)">a gente descobre com você na conversa</div>${toque()}`, BLUE, '#fff'),
  ]},
  { slug: 'por-dentro', glifo: 'olho', s: [
    () => st(`<div class="an" style="font-size:164px;color:#fff;line-height:1.12">Não acredite só na conversa. <span style="color:${YEL}">Olhe por dentro.</span></div><div class="hand" style="font-size:86px;margin-top:56px;transform:rotate(-3deg)">as telas são do nosso trabalho</div>`, INK, '#fff'),
    () => st(`<div class="an" style="font-size:96px;margin-bottom:14px">O nosso site</div><div class="sm" style="margin-bottom:40px;font-size:44px">Feito por nós, do zero. Está no ar em growlift.com.br.</div>${tela('site.webp')}`),
    () => st(`<div class="an" style="font-size:96px;margin-bottom:14px">A conversa marcada</div><div class="sm" style="margin-bottom:40px;font-size:44px">O dia e a hora, direto no site.</div>${tela('agenda.webp', 950)}`, '#dbe6fb'),
    () => st(`<div class="an" style="font-size:96px;margin-bottom:14px">O nosso sistema</div><div class="sm" style="margin-bottom:36px;font-size:44px">O pedido feito no site cai aqui.</div>${tela('sistema.webp', 1000)}<div style="margin-top:22px;text-align:center"><span class="etq" style="color:#3b3427;background:rgba(255,255,255,.55)">Tela real, com clientes de exemplo</span></div>`, KRAFT),
    () => st(`<div class="an" style="font-size:150px;color:#fff;line-height:.98">Teste agora, <span style="color:${YEL}">de graça.</span></div><div class="sm" style="margin-top:44px;font-size:50px">Ferramentas que a gente fez pra quem presta serviço: orçamento pra mandar no WhatsApp, mensagens prontas e teste do seu perfil no Google. Sem cadastro.</div>${toque()}`, BLUE, '#fff'),
  ]},
  { slug: 'como-comeca', glifo: 'caminho', s: [
    () => passo(1, 'A gente conversa', 'Pelo Google Meet, com o Lucas ou o Antônio. É grátis.', cartao('Conversa com a Growlift', [['Onde', 'Google Meet'], ['Quando', 'você escolhe'], ['Quanto custa', 'nada']])),
    () => passo(2, 'A gente olha o seu atendimento', 'Por onde o cliente chega e onde ele se perde.', ticket('DIAGNÓSTICO', [['Site', '?'], ['WhatsApp', '?'], ['Ligações', '?'], ['Google', '?'], ['Clientes antigos', '?']], 1.2)),
    () => passo(3, 'A gente indica', 'A solução para o seu problema. A proposta vem por escrito.', cartao('Exemplo de indicação', [['Horário vago na agenda', 'Site otimizado'], ['Cliente que não volta', 'Reativação de base'], ['Ninguém atende o telefone', 'Retorno de ligação'], ['Mensagem à noite', 'Atendente de IA'], ['Poucas avaliações', 'Pedido de avaliação']])),
    () => passo(4, 'Tudo em contrato', 'Com empresa registrada e tudo combinado no papel.', `<div class="paper" style="padding:48px 52px 36px;transform:rotate(-1.2deg);font-family:Inter;font-size:42px;line-height:1.35;font-weight:500"><div style="font-size:48px;font-weight:800;margin-bottom:26px">Contrato de serviço</div><div style="display:flex;justify-content:space-between;padding:20px 0;border-top:3px solid #ece7da"><span style="color:#666">Growlift, CNPJ</span><b>69.611.450/0001-17</b></div><div style="display:flex;justify-content:space-between;padding:20px 0;border-top:3px solid #ece7da"><span style="color:#666">Pra desistir</span><b>até 7 dias, sem multa</b></div><div style="display:flex;justify-content:flex-end;margin-top:18px">${assinatura}</div></div>`),
    () => st(`<div class="an" style="font-size:176px;color:#fff;line-height:.97">Nada começa sem <span style="color:${YEL}">o seu ok.</span></div><div class="hand" style="font-size:78px;margin-top:44px;transform:rotate(-2deg)">marque a sua conversa</div>${toque()}`, BLUE, '#fff'),
  ]},
];

// Capas: um desenho à mão em traço branco grosso sobre o azul (o Instagram só mostra o círculo do meio).
const G = {
  dupla: '<circle cx="-75" cy="-70" r="58"/><circle cx="85" cy="-70" r="58"/><path d="M-175 120c0-70 40-110 100-110s95 40 95 110M50 20c12-6 22-10 35-10 60 0 95 40 95 110"/>',
  olho: '<path d="M-180 0C-120-90-60-120 0-120S120-90 180 0C120 90 60 120 0 120S-120 90-180 0z"/><circle cx="0" cy="0" r="52"/>',
  caminho: '<circle cx="-120" cy="110" r="34"/><path d="M-86 110H60a55 55 0 0 0 0-110H-50a55 55 0 0 1 0-110H80"/><path d="M40-160l50 50-50 50"/>',
  faisca: '<path d="M0-170V-70M0 70V170M-170 0H-70M70 0H170M-120-120l60 60M60 60l60 60M120-120l-60 60M-60 60l-60 60"/>',
  telefone: '<path d="M-110-150h140a30 30 0 0 1 30 30v240a30 30 0 0 1-30 30h-140a30 30 0 0 1-30-30v-240a30 30 0 0 1 30-30z"/><path d="M-60 90h40"/><path d="M60-170l90 90M150-170l-90 90"/>',
  cronometro: '<circle cx="0" cy="20" r="130"/><path d="M0 20V-60M0 20l50 40M-30-150h60M0-150v-20"/>',
  floco: '<path d="M0-170V170M-147-85L147 85M-147 85L147-85"/><path d="M-30-140L0-110L30-140M-30 140L0 110L30 140"/>',
  balao: '<path d="M-150-110h300a30 30 0 0 1 30 30v150a30 30 0 0 1-30 30H-30L-110 150V100h-40a30 30 0 0 1-30-30v-150a30 30 0 0 1 30-30z"/><path d="M-80-20h10M0-20h10M80-20h10" stroke-width="28"/>',
};

const browser = await chromium.launch();
const pg = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();
for (const d of D.map((x) => pasta(x.slug)).concat('capas')) await fs.rm(path.join(OUT, d), { recursive: true, force: true });
await fs.mkdir(path.join(OUT, 'capas'), { recursive: true });
for (const d of D) {
  for (let i = 0; i < d.s.length; i++) {
    const hp = path.join(HERE, 'html', 'destaques-v5', d.slug, `${i + 1}.html`);
    await fs.mkdir(path.dirname(hp), { recursive: true });
    await fs.writeFile(hp, d.s[i]());
    await pg.setViewportSize({ width: 1080, height: 1920 });
    await pg.goto(pathToFileURL(hp).href, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => { const s = document.querySelector('.safe'); return s.scrollHeight > s.clientHeight + 4; });
    if (over) console.warn(`${d.slug}/${i + 1}: passa da área segura`);
    await fs.mkdir(path.join(OUT, pasta(d.slug)), { recursive: true });
    await pg.screenshot({ path: path.join(OUT, pasta(d.slug), `${String(i + 1).padStart(2, '0')}.png`) });
  }
  const cp = path.join(HERE, 'html', 'destaques-v5', `capa-${d.slug}.html`);
  await fs.writeFile(cp, page(1080, 1920, `<div class="abs" style="inset:0;background:${BLUE}"></div><svg class="abs" style="left:0;top:0" width="1080" height="1920" viewBox="-540 -960 1080 1920"><g fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-6)">${G[d.glifo]}</g></svg>`, CSS));
  await pg.goto(cp.startsWith('/') ? pathToFileURL(cp).href : cp, { waitUntil: 'networkidle' });
  await pg.screenshot({ path: path.join(OUT, 'capas', `${pasta(d.slug)}.png`) });
}
await browser.close();
console.log('ok');
