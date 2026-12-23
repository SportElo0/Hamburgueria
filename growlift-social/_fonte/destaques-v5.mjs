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
const st = (inner, bg = CREAM, color = INK) => page(1080, 1920, `<div class="abs" style="inset:0;background:${bg};color:${color}"></div><div class="safe">${inner}</div>`, CSS);
const noti = (ic, cor, app, hora, tit, txt) => `<div class="noti"><div class="top"><div class="ic" style="background:${cor}">${ic}</div><span style="flex:1">${app}</span><span>${hora}</span></div><b>${tit}</b>${txt ? `<p>${txt}</p>` : ''}</div>`;
const lock = (hora, dia, notis, h = 960, w = 600) => `<div class="phone" style="width:${w}px;height:${h}px"><div class="scr"><div style="padding-top:120px"><div class="clock">${hora}</div><div class="date">${dia}</div></div><div style="position:absolute;left:0;right:0;top:470px">${notis}</div></div></div>`;
const zap = (nome, ls) => `<div class="wa"><div class="tp">${nome}</div><div class="bd">${ls.map(([k, t, h]) => (k === 'dia' ? `<div style="align-self:center;background:#fff;color:#54656f;font-size:24px;padding:6px 18px;border-radius:12px">${t}</div>` : `<div class="b ${k}">${t}<small>${h}${k === 'out' ? ' ✓✓' : ''}</small></div>`)).join('')}</div></div>`;
const foto = (f, rot, w = 400) => `<div class="paper" style="width:${w}px;padding:18px 18px 70px;transform:rotate(${rot}deg);position:relative"><div class="tape" style="left:${w / 2 - 95}px;top:-26px;transform:rotate(-3deg)"></div><img src="${pathToFileURL(path.join(HERE, 'assets', 'fontes', f)).href}" style="width:100%;display:block;aspect-ratio:4/5;object-fit:cover"></div>`;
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
  avaliacao: () => `${zap('Frio Certo Climatização', [['in', 'Oi, Ana! Aqui é da Frio Certo 😊 Obrigado por escolher a gente! O ar já está gelando bem? Se puder, conta como foi o atendimento. Leva menos de 1 minuto e ajuda outras pessoas a nos encontrar: g.page/friocerto', '17:40']])}${seta}<div class="paper" style="border-radius:30px;padding:34px 30px 30px;text-align:center;font-family:Inter"><div style="font-size:36px;font-weight:700;color:#202124">Avalie Frio Certo Climatização</div><div style="display:flex;justify-content:center;gap:10px;margin-top:20px">${estrela(true)}${estrela(true)}${estrela(true)}${estrela(true)}${estrela(true)}</div><div style="font-size:28px;color:#5f6368;margin-top:12px">Google · avaliação pública</div></div>`,
  base: () => cartao('Sua base de clientes', [['Marcos', 'instalou há 1 ano'], ['Ana', 'revisão há 8 meses'], ['Sr. Paulo', 'instalou há 1 ano'], ['Dona Cida', 'última visita há 2 anos']], '#33415c') + seta + zap('Frio Certo Climatização', [['in', 'Oi, Marcos! Aqui é o Rafael, da Frio Certo 😊 Já faz 1 ano que instalamos o ar do seu quarto. Pra ele continuar gelando bem no calor, vale fazer a limpeza e a revisão. Quer que eu veja um horário essa semana? (Pra não receber mais avisos, responda SAIR.)', '10:15']]),
};
const svc2 = (n, titulo, sub, vis) => st(`<div style="display:flex;align-items:flex-end;gap:30px">${num(n)}<div class="an" style="font-size:80px;line-height:.95;padding-bottom:6px">${titulo}</div></div><div class="sm" style="margin:20px 0 30px;font-size:42px">${sub}</div>${vis}<div style="margin-top:18px">${etq}</div>`);

const D = [
  { slug: 'comece-aqui', glifo: 'faisca', s: [
    () => st(`<div style="display:flex;justify-content:center;gap:12px;margin-bottom:64px">${foto('lucas.webp', -5, 420)}${foto('antonio.webp', 4, 420)}</div><div class="an" style="font-size:112px;text-align:center;line-height:1">Oi, a gente é a <span class="blue">Growlift</span></div><div class="hand" style="font-size:66px;text-align:center;margin-top:34px">o sistema que cuida do cliente de quem instala ar-condicionado e conserta eletrodoméstico</div>`),
    () => st(`<div class="an" style="font-size:176px;line-height:.94">Calor forte.<br><span class="hot">Telefone tocando.</span></div><div class="sm" style="margin-top:50px">E você em cima da escada, sem poder atender.</div>`),
    () => st(`${ticket('ORDEM DE SERVIÇO', [['Instalação de ar', '✓'], ['Conserto de geladeira', '✓'], ['Máquina de lavar', '✓'], ['Fogão e microondas', '✓'], ['Outros eletros', '✓']])}${note('é pra quem faz esse trabalho', 200, 1180, -3, 90, BLUE)}`),
    () => st(`${ticket('O SISTEMA FAZ', [['Site que responde', '1'], ['Atendente no WhatsApp', '2'], ['Retorno de ligação', '3'], ['Pedido de avaliação', '4'], ['Cliente antigo de volta', '5']], 1.5)}${note('tudo junto, sem você parar o serviço', 90, 1180, -3, 84, BLUE)}`),
    () => st(`<div class="an" style="font-size:170px;color:#fff;line-height:.96">Quem responde <span style="color:${YEL}">primeiro</span> fecha o serviço.</div><div style="margin-top:56px"><span class="btn">Marcar conversa</span></div><div class="hand" style="font-size:72px;margin-top:44px;color:#fff;transform:rotate(-2deg)">ou chama no WhatsApp: (11) 94227-9336</div>`, BLUE, '#fff'),
  ]},
  { slug: 'onde-perde', glifo: 'telefone', s: [
    () => st(`<div class="an" style="font-size:158px;color:#fff;line-height:.98">5 lugares onde você perde serviço <span style="color:${HOT}">sem ver.</span></div>`, INK, '#fff'),
    () => st(`<div style="display:flex;justify-content:center">${lock('14:02', 'terça-feira', noti('📞', '#34c759', 'Telefone', '14:02', 'Chamada perdida', 'Número desconhecido'))}</div>${note('tava no telhado instalando a condensadora…', 60, 1215, -3, 78, RED)}<div class="abs" style="right:0;top:6px">${etq}</div>`, KRAFT),
    () => st(`<div style="display:flex;justify-content:center">${lock('21:12', 'terça-feira', noti('W', '#25d366', 'WhatsApp', '21:12', 'Cliente novo', 'Meu ar parou de gelar. Vocês atendem amanhã? Quanto fica a visita?'))}</div>${note('só vi de manhã…', 130, 1215, -3, 90, RED)}<div class="abs" style="right:0;top:6px">${etq}</div>`, KRAFT),
    () => st(`<div class="an" style="font-size:90px;margin-bottom:30px">O cliente pesquisa antes de chamar:</div><div class="paper" style="padding:40px;border-radius:30px;font-family:Inter"><div style="border:2px solid #dfe1e5;border-radius:999px;padding:18px 28px;font-size:36px;color:#202124">instalação de ar-condicionado perto de mim</div><div style="margin-top:34px;font-size:28px;color:#4d5156">Sem site</div><div style="font-size:44px;color:#1a0dab;font-weight:600">Sua empresa</div><div style="position:relative;font-size:32px;color:#4d5156;margin-top:6px"><span>★ poucas avaliações</span><div class="abs" style="left:-24px;top:-30px">${ring(360, 110)}</div></div></div>${note('será que dá pra confiar?', 200, 1080, 3, 90, RED)}<div style="margin-top:30px">${etq}</div>`),
    () => st(`${ticket('ORDEM DE SERVIÇO', [['Serviço', 'concluído ✓'], ['Cliente', 'satisfeito'], ['Avaliação no Google', '_______']], -1.5, `<div class="stamp" style="right:-20px;bottom:-110px">Ninguém pediu</div>`)}${note('serviço bem feito e ninguém avalia', 120, 1200, -3, 82, BLUE)}`),
    () => st(`${ticket('LIMPEZA DO AR', [['Marcos', 'instalou há 1 ano'], ['Ana', 'instalou há 1 ano'], ['Sr. Paulo', 'instalou há 1 ano']], 1.5)}${note('ninguém avisou que tá na hora da limpeza', 70, 1130, -3, 80, RED)}<div style="margin-top:30px">${etq}</div>`),
  ]},
  { slug: 'teste-5-min', glifo: 'cronometro', s: [
    () => st(`<div class="an" style="font-size:118px;line-height:1">Teste de 5 minutos: peça orçamento <span class="hl">pra sua própria empresa</span></div><div class="hand blue" style="font-size:92px;margin-top:50px;transform:rotate(-3deg)">de graça, no seu celular</div>`),
    () => st(`${num(1)}<div class="an" style="font-size:84px;margin:18px 0 44px">Depois das 19h, mande uma mensagem de outro número</div>${zap('Sua empresa', [['out', 'Oi, quanto custa instalar um split?', '19:48']])}<div style="margin-top:24px">${etq}</div>`),
    () => st(`${num(2)}<div class="an" style="font-size:84px;margin:18px 0 44px">Anote a hora que mandou e a hora da resposta</div>${ticket('TESTE', [['Mandei às', '19:48'], ['Respondeu às', '__:__']], 1.5)}`),
    () => st(`${num(3)}<div class="an" style="font-size:84px;margin:18px 0 44px">Pesquise sua empresa no Google como cliente novo</div><div class="hand" style="font-size:96px;color:${RED}">tem site? tem avaliação?<br>o telefone tá certo?</div>`),
    () => st(`${num(4)}<div class="an" style="font-size:84px;margin:18px 0 44px">Ligue com todo mundo ocupado</div><div class="hand" style="font-size:104px">alguém responde?<br>ou cai no vazio?</div><div class="abs" style="right:100px;top:1050px">${arrow(RED, 10)}</div>`),
    () => st(`<div class="an" style="font-size:150px;color:#fff;line-height:.98">Se você fosse o cliente com calor e pressa… <span style="color:${YEL}">teria esperado?</span></div>${note('me conta no direct', 250, 1150, -4, 100, '#fff')}`, BLUE, '#fff'),
  ]},
  { slug: 'servicos', glifo: 'floco', s: [
    () => st(`<div class="an" style="font-size:150px;line-height:.98">As 5 partes do nosso <span class="hl">sistema</span></div>${note('um de cada vez, sem complicar', 130, 1000, -3, 90, BLUE)}`),
    () => svc2(1, 'Site inteligente', 'O site responde o cliente na hora, 24 horas.', visual.site()),
    () => svc2(2, 'Atendente de IA', 'No WhatsApp, com os dados da empresa.', visual.atendente()),
    () => svc2(3, 'Ligação perdida', 'Ninguém atendeu? O cliente recebe resposta.', visual.ligacao()),
    () => svc2(4, 'Pedido de avaliação', 'Depois do serviço, todo cliente atendido recebe o convite.', visual.avaliacao()),
    () => svc2(5, 'Reativação de base', 'Quem já é seu cliente volta a ser lembrado.', visual.base()),
    () => st(`<div class="an" style="font-size:160px;color:#fff;line-height:.98">Qual desses resolve o seu <span style="color:${YEL}">problema?</span></div><div style="margin-top:60px"><span class="btn">Marcar conversa</span></div>${note('o valor a gente combina na conversa', 90, 1110, -3, 78, '#fff')}`, BLUE, '#fff'),
  ]},
];

// Capas: um desenho à mão em traço branco grosso sobre o azul (o Instagram só mostra o círculo do meio).
const G = {
  faisca: '<path d="M0-170V-70M0 70V170M-170 0H-70M70 0H170M-120-120l60 60M60 60l60 60M120-120l-60 60M-60 60l-60 60"/>',
  telefone: '<path d="M-110-150h140a30 30 0 0 1 30 30v240a30 30 0 0 1-30 30h-140a30 30 0 0 1-30-30v-240a30 30 0 0 1 30-30z"/><path d="M-60 90h40"/><path d="M60-170l90 90M150-170l-90 90"/>',
  cronometro: '<circle cx="0" cy="20" r="130"/><path d="M0 20V-60M0 20l50 40M-30-150h60M0-150v-20"/>',
  floco: '<path d="M0-170V170M-147-85L147 85M-147 85L147-85"/><path d="M-30-140L0-110L30-140M-30 140L0 110L30 140"/>',
  balao: '<path d="M-150-110h300a30 30 0 0 1 30 30v150a30 30 0 0 1-30 30H-30L-110 150V100h-40a30 30 0 0 1-30-30v-150a30 30 0 0 1 30-30z"/><path d="M-80-20h10M0-20h10M80-20h10" stroke-width="28"/>',
};

const browser = await chromium.launch();
const pg = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();
for (const d of D.map((x) => x.slug).concat('capas')) await fs.rm(path.join(OUT, d), { recursive: true, force: true });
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
    await fs.mkdir(path.join(OUT, d.slug), { recursive: true });
    await pg.screenshot({ path: path.join(OUT, d.slug, `${String(i + 1).padStart(2, '0')}.png`) });
  }
  const cp = path.join(HERE, 'html', 'destaques-v5', `capa-${d.slug}.html`);
  await fs.writeFile(cp, page(1080, 1920, `<div class="abs" style="inset:0;background:${BLUE}"></div><svg class="abs" style="left:0;top:0" width="1080" height="1920" viewBox="-540 -960 1080 1920"><g fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-6)">${G[d.glifo]}</g></svg>`, CSS));
  await pg.goto(cp.startsWith('/') ? pathToFileURL(cp).href : cp, { waitUntil: 'networkidle' });
  await pg.screenshot({ path: path.join(OUT, 'capas', `${d.slug}.png`) });
}
await browser.close();
console.log('ok');
