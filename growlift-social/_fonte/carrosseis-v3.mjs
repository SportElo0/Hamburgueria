// Carrosséis v3 (dezembro/2026): o novo posicionamento da Growlift (atendimento para empresas de serviço).
// Visual "nativo": parece um post escrito por uma pessoa, com telas simuladas de WhatsApp, Google e Notas, sem bonecos,
// sem brilho e sem cartões decorativos. Telas simuladas levam a etiqueta "Exemplo ilustrativo".
//   node growlift-social/_fonte/carrosseis-v3.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { page, MARK } from './pecas.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.GROWLIFT_SOCIAL || path.resolve(HERE, '..');
const BLUE = '#0865fe';
const AVATAR = pathToFileURL(path.join(ROOT, '02-instagram-perfil', 'foto-perfil.png')).href;

const CSS = `
body{background:#fff;color:#0f1419}
.wrap{position:absolute;left:84px;right:84px;top:96px;bottom:120px;display:flex;flex-direction:column}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:40px}
.head{display:flex;align-items:center;gap:24px;margin-bottom:44px}
.head img{width:104px;height:104px;border-radius:50%}
.nome{font-size:40px;font-weight:800;letter-spacing:-.01em}
.user{font-size:32px;color:#536471;font-weight:500}
.n{font-size:34px;font-weight:800;color:${BLUE};letter-spacing:.02em;margin-bottom:18px}
.t{font-size:78px;line-height:1.06;font-weight:800;letter-spacing:-.035em}
.t em{font-style:normal;color:${BLUE}}
.p{margin-top:36px;font-size:46px;line-height:1.3;font-weight:500;letter-spacing:-.01em;color:#0f1419}
.p b{font-weight:800}
.foot{position:absolute;right:84px;bottom:62px;font-size:28px;font-weight:600;color:#8b98a5}
.etq{align-self:flex-start;display:inline-block;margin-top:26px;font-size:26px;font-weight:700;color:#536471;background:#eff3f4;padding:8px 18px;border-radius:999px}
/* WhatsApp */
.wa{margin-top:30px;border-radius:36px;overflow:hidden;border:2px solid #d9dde1;background:#efeae2}
.wa-top{display:flex;align-items:center;gap:20px;background:#008069;color:#fff;padding:22px 28px;font-size:32px;font-weight:600}
.wa-av{width:58px;height:58px;border-radius:50%;background:#cfe9e3}
.wa-body{padding:30px 28px 34px;display:flex;flex-direction:column;gap:16px;font-size:36px;line-height:1.3}
.b{max-width:80%;padding:16px 22px 10px;border-radius:20px;color:#111b21;box-shadow:0 1px 1px rgba(0,0,0,.12)}
.b small{display:block;text-align:right;font-size:23px;color:#667781;margin-top:4px}
.b.in{background:#fff;border-top-left-radius:6px;align-self:flex-start}
.b.out{background:#d9fdd3;border-top-right-radius:6px;align-self:flex-end}
.dia{align-self:center;background:#fff;color:#54656f;font-size:24px;padding:6px 18px;border-radius:12px}
/* Google */
.g{margin-top:30px;border:2px solid #d9dde1;border-radius:28px;padding:28px 30px;background:#fff}
.gb{border:2px solid #dfe1e5;border-radius:999px;padding:18px 28px;font-size:34px;color:#202124}
.gr{margin-top:26px;padding-top:22px;border-top:2px solid #eceff1}
.gr .u{font-size:26px;color:#4d5156}.gr .ti{font-size:38px;color:#1a0dab;font-weight:600;margin-top:4px}.gr .d{font-size:29px;color:#4d5156;margin-top:6px}
/* Notas */
.nt{margin-top:30px;border-radius:30px;background:#fffdf3;border:2px solid #ece4b8;padding:34px 38px;font-size:40px;line-height:1.5;color:#2b2a22}
.nt h4{font-size:44px;font-weight:800;margin-bottom:12px}
.nt .l{display:flex;gap:18px;align-items:baseline}
.nt .l i{font-style:normal;color:#b8a200}
.nt u{text-decoration:none;border-bottom:3px dotted #b8a200;padding:0 6px;color:#8a7a00;font-weight:700}
.btn{margin-top:46px;display:inline-flex;align-items:center;height:104px;padding:0 48px;border-radius:999px;background:${BLUE};color:#fff;font-size:44px;font-weight:800;align-self:flex-start}
`;

const wrap = (inner, n, total, { head = true } = {}) =>
  page(
    1080,
    1350,
    `<div class="wrap">${head ? `<div class="head"><img src="${AVATAR}" alt=""><div><div class="nome">Growlift</div><div class="user">@growlift.ai</div></div></div>` : ''}<div class="mid">${inner}</div></div><div class="foot">${n === 1 ? 'Arrasta →' : `${n}/${total}`}</div>`,
    CSS,
  );

const etq = '<span class="etq">Exemplo ilustrativo</span>';
const zap = (nome, linhas) =>
  `<div class="wa"><div class="wa-top"><div class="wa-av"></div>${nome}</div><div class="wa-body">${linhas
    .map(([k, tx, h]) => (k === 'dia' ? `<div class="dia">${tx}</div>` : `<div class="b ${k}">${tx}<small>${h}${k === 'out' ? ' ✓✓' : ''}</small></div>`))
    .join('')}</div></div>`;

// Tela de bloqueio com uma notificação (24/12/2026).
const bloqueio = (hora, ic, cor, app, tit, txt) => `<div style="margin-top:34px;background:linear-gradient(165deg,#35506b,#1b2733 50%,#0d1319);border-radius:56px;padding:44px 34px 38px;color:#fff"><div style="text-align:center;font-size:150px;font-weight:300;letter-spacing:-.04em;line-height:1">${hora}</div><div style="background:rgba(255,255,255,.2);border-radius:34px;padding:26px 30px;margin-top:34px"><div style="display:flex;align-items:center;gap:16px;font-size:26px;opacity:.92"><span style="width:44px;height:44px;border-radius:12px;background:${cor};display:grid;place-items:center;font-weight:800;font-size:24px">${ic}</span><span style="flex:1">${app}</span><span>${hora}</span></div><b style="display:block;font-size:36px;margin-top:14px">${tit}</b><div style="font-size:34px;line-height:1.28;margin-top:4px">${txt}</div></div></div>`;
const estrelas = `<div class="g" style="text-align:center;padding:30px"><div style="font-size:34px;font-weight:700">Avalie Frio Certo Climatização</div><div style="font-size:92px;line-height:1.1;letter-spacing:.06em;color:#9aa0a6">☆☆☆☆☆</div></div>`;
const socios = `<div style="display:flex;gap:28px;margin-top:44px">${['lucas', 'antonio'].map((f, i) => `<div style="flex:1"><img src="${pathToFileURL(path.join(HERE, 'assets', 'fontes', `${f}.webp`)).href}" style="width:100%;aspect-ratio:1;object-fit:cover;object-position:50% 40%;border-radius:36px;display:block"><div style="font-size:38px;font-weight:800;margin-top:18px">${['Lucas', 'Antônio'][i]}</div></div>`).join('')}</div>`;
const partes = `<div style="margin-top:38px;border:2px solid #d9dde1;border-radius:32px;overflow:hidden">${[['Horário vago, faltando cliente', 'Site otimizado pro Google e pra IA'], ['Cliente que não volta', 'Reativação de base'], ['Ninguém atende o telefone', 'Retorno de ligação'], ['Mensagem à noite sem resposta', 'Atendente no WhatsApp'], ['Poucas avaliações', 'Pedido de avaliação']].map(([a, b], i) => `<div style="padding:13px 34px;${i ? 'border-top:2px solid #eceff1' : ''}"><div style="font-size:31px;color:#536471;font-weight:500">${a}</div><div style="font-size:39px;font-weight:800;color:${BLUE};margin-top:2px">→ ${b}</div></div>`).join('')}</div>`;
const duv = (n, p, r, vis = '') => `<div class="n">Dúvida ${n}</div><div class="t">${p}</div><div class="p">${r}</div>${vis}`;

const CARROSSEIS = [
  // 26 e 27: fixados no perfil, junto com o 24 (ordem no 09-carrosseis/fixados.md).
  {
    slug: '26-historia-do-marcos',
    slides: [
      () => `<div class="t" style="font-size:104px">21h. O ar do Marcos <em>parou de gelar.</em></div><div class="p">Como um pedido desses vira serviço, avaliação e cliente de novo, sem você largar a ferramenta.</div>`,
      () => `<div class="n">21h05 · Ele pesquisa</div><div class="t" style="font-size:68px">Abre o seu site e entende rápido o que você faz.</div><div class="g"><div class="gb">conserto de ar-condicionado perto de mim</div><div class="gr"><div class="u">Site com WhatsApp</div><div class="ti">Frio Certo Climatização</div><div class="d">Instalação, limpeza e conserto · Chamar no WhatsApp</div></div></div>${etq}`,
      () => `<div class="n">21h12 · Ele chama</div><div class="t" style="font-size:64px">A resposta chega na hora, com o pedido anotado.</div>${zap('Frio Certo Climatização', [['out', 'Boa noite, meu ar parou de gelar. Atendem amanhã?', '21:12'], ['in', 'Boa noite! Aqui é a assistente virtual da Frio Certo. Qual a marca e os BTUs? Já passo pra equipe confirmar o horário.', '21:12']])}${etq}`,
      () => `<div class="n">No outro dia · Ele liga</div><div class="t" style="font-size:64px">Você está na escada. Ele continua no WhatsApp.</div>${bloqueio('14:02', 'W', '#25d366', 'WhatsApp', 'Frio Certo Climatização', 'Oi! Vimos a sua ligação. A equipe está em atendimento. Pode falar por aqui?')}<div class="p" style="margin-top:26px;font-size:38px">Na ligação, ele escolhe receber a mensagem.</div>${etq}`,
      () => `<div class="n">17h40 · Serviço feito</div><div class="t" style="font-size:64px">Ele recebe o convite pra avaliar no Google.</div>${zap('Frio Certo Climatização', [['in', 'Oi, Marcos! O ar já está gelando bem? Se puder, conta como foi o atendimento.', '17:40']])}${estrelas}${etq}`,
      () => `<div class="n">Um ano depois</div><div class="t" style="font-size:64px">Ele é lembrado da limpeza e marca de novo.</div>${zap('Frio Certo Climatização', [['in', 'Oi, Marcos! Já faz 1 ano do conserto do seu ar. Quer marcar a limpeza antes do calor? (Pra não receber mais avisos, responda SAIR.)', '10:15'], ['out', 'Quero! Tem na sexta?', '10:21']])}${etq}`,
      () => `<div class="t" style="font-size:104px">E você? <em>Só fez o serviço.</em></div><div class="p">Do resto, o sistema cuidou. Quer ver como ele ficaria na sua empresa?</div><div class="btn">Link na bio: marcar conversa</div>`,
    ],
  },
  {
    slug: '27-cinco-duvidas',
    slides: [
      () => `<div class="t" style="font-size:112px">Vai marcar? Tire <em>5 dúvidas</em> antes.</div><div class="p">O que todo dono de empresa deveria perguntar antes de falar com a gente.</div>`,
      () => duv(1, 'Com quem eu vou falar?', 'Com o Lucas ou o Antônio, pelo Google Meet. <b>Quem conversa é quem monta.</b>', socios),
      () => duv(2, 'Preciso entender de tecnologia?', '<b>Não.</b> A gente monta, deixa pronto e te mostra como usar.'),
      () => duv(3, 'Tenho que pegar tudo?', '<b>Não.</b> A gente vê o que falta e indica a solução para o seu problema.', partes + etq),
      () => duv(4, 'Quanto custa?', 'Depende do que o seu caso precisa. O valor a gente passa na conversa, <b>que é grátis</b>, e nada começa sem o seu ok.'),
      () => `<div class="n">Dúvida 5</div><div class="t" style="font-size:66px">E se o sistema não souber responder?</div><div class="p">Ele passa a conversa <b>pra alguém da sua equipe.</b></div>${zap('Frio Certo Climatização', [['out', 'Vocês consertam câmara fria?', '15:20'], ['in', 'Vou confirmar com a equipe e já te respondem por aqui, tá?', '15:20']])}${etq}`,
      () => `<div class="t" style="font-size:104px">Ficou <em>outra dúvida?</em></div><div class="p">Chama no direct. Ou marque a conversa e pergunte direto pra gente.</div><div class="btn">Link na bio: marcar conversa</div>`,
    ],
  },
  {
    slug: '24-cinco-lugares',
    slides: [
      () => `<div class="t" style="font-size:92px">5 lugares onde você <em>perde serviço sem ver.</em></div><div class="p">Instalação de ar-condicionado, conserto de geladeira, máquina de lavar: o buraco costuma ser o mesmo.</div>`,
      () => `<div class="n">1. A ligação que ninguém atendeu</div><div class="t">Você está no telhado instalando a condensadora.</div><div class="p">No calor, o cliente liga pro <b>próximo técnico da lista do Google.</b></div>`,
      () => `<div class="n">2. A mensagem das 21h</div><div class="t" style="font-size:64px">O ar parou de gelar às 21h. Você só viu de manhã.</div>${zap('Cliente', [['dia', 'ontem'], ['in', 'Meu ar parou de gelar. Vocês atendem amanhã? Quanto fica a visita?', '21:12'], ['dia', 'hoje'], ['in', 'Deixa, já chamei outro técnico.', '08:40']])}${etq}`,
      () => `<div class="n">3. A busca no Google</div><div class="t" style="font-size:64px">A indicação pesquisou o nome e não achou nada confiável.</div><div class="g"><div class="gb">técnico de ar-condicionado perto de mim</div><div class="gr"><div class="u">Sem site</div><div class="ti">Sua empresa</div><div class="d">Poucas avaliações · telefone desatualizado</div></div><div class="gr"><div class="u">Site com WhatsApp</div><div class="ti">Outra empresa da cidade</div><div class="d">Muitas avaliações · responde no WhatsApp</div></div></div>${etq}`,
      () => `<div class="n">4. A avaliação que ninguém pediu</div><div class="t">Você atende bem. Quase ninguém avalia.</div><div class="p">E com poucas avaliações, <b>o cliente novo desconfia</b> e vai pra quem tem mais.</div>`,
      () => `<div class="n">5. O cliente antigo parado</div><div class="t">Quem instalou o ar com você há um ano nunca recebeu um aviso.</div><div class="p">Está na hora da limpeza e da revisão antes do calor. É o serviço mais fácil de vender, e fica esquecido numa lista no celular.</div>`,
      () => `<div class="t" style="font-size:88px">Qual desses acontece na <em>sua</em> empresa?</div><div class="p">Conta nos comentários. E manda pra um colega que instala ar ou conserta eletrodoméstico.</div><div class="btn">Link na bio: marcar conversa</div>`,
    ],
  },
  {
    slug: '25-teste-5-minutos',
    slides: [
      () => `<div class="t" style="font-size:90px">Teste de 5 minutos: peça um orçamento <em>pra sua própria empresa.</em></div><div class="p">De graça, no seu celular, hoje à noite.</div>`,
      () => `<div class="n">1. Use outro número</div><div class="t" style="font-size:64px">Depois das 19h, mande uma mensagem de um número que não é seu.</div>${zap('Sua empresa', [['out', 'Oi, quanto custa instalar um split?', '19:48']])}${etq}`,
      () => `<div class="n">2. Anote a hora</div><div class="t" style="font-size:64px">Quando mandou. Quando chegou a primeira resposta.</div><div class="nt"><h4>Teste</h4><div class="l"><i>•</i><span>Mandei às <u>19:48</u></span></div><div class="l"><i>•</i><span>Primeira resposta às <u>__:__</u></span></div><div class="l"><i>•</i><span>Se ninguém respondeu até de manhã, anota também.</span></div></div>${etq}`,
      () => `<div class="n">3. Pesquise sua empresa no Google</div><div class="t">No celular, como cliente novo.</div><div class="p">Tem site? Tem avaliações? O telefone e o horário estão certos?</div>`,
      () => `<div class="n">4. Ligue com todo mundo ocupado</div><div class="t">O cliente recebe alguma resposta quando ninguém atende?</div><div class="p">Se a ligação cai no vazio, <b>ele liga pro próximo.</b></div>`,
      () => `<div class="n">5. Leia as anotações</div><div class="t">Se você fosse o cliente com pressa, teria esperado?</div><div class="p">Esses são os buracos por onde o cliente sai sem você ver.</div>`,
      () => `<div class="t" style="font-size:84px">Quer fechar esses buracos?</div><div class="p">A Growlift cria um site inteligente que atende o seu cliente no WhatsApp. Salva este post pra fazer o teste.</div><div class="btn">Link na bio: marcar conversa</div>`,
    ],
  },
];

const browser = await chromium.launch();
const pg = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();
let count = 0;
// Só alguns: node carrosseis-v3.mjs 26 27
// Os três fixados moram em 04-posts-fixados, na ordem de publicar; o 24 também fica em 09-carrosseis, por causa da Agenda.
const FIXADOS = { 27: '1-cinco-duvidas', 26: '2-historia-do-marcos', 24: '3-cinco-lugares' };
const so = process.argv.slice(2);
for (const c of CARROSSEIS.filter((x) => !so.length || so.includes(x.slug.slice(0, 2)))) {
  const total = c.slides.length;
  for (let i = 0; i < total; i++) {
    const html = wrap(c.slides[i](), i + 1, total);
    const htmlPath = path.join(HERE, 'html', '09-carrosseis', c.slug, `${String(i + 1).padStart(2, '0')}.html`);
    await fs.mkdir(path.dirname(htmlPath), { recursive: true });
    await fs.writeFile(htmlPath, html);
    await pg.setViewportSize({ width: 1080, height: 1350 });
    await pg.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => {
      const w = document.querySelector('.wrap').getBoundingClientRect();
      return [...document.querySelectorAll('.mid > *')].filter((el) => el.getBoundingClientRect().bottom > w.bottom + 2 || el.scrollHeight > el.clientHeight + 2 && el.classList.contains('wa')).length + (document.querySelector('.wrap').scrollHeight > document.querySelector('.wrap').clientHeight + 2 ? 1 : 0);
    });
    if (over) console.warn(`${c.slug}/${i + 1}: conteúdo passando da área segura`);
    const n = c.slug.slice(0, 2), nome = `${String(i + 1).padStart(2, '0')}.png`;
    const saidas = [n !== '26' && n !== '27' && ['09-carrosseis', c.slug], FIXADOS[n] && ['04-posts-fixados', FIXADOS[n]]].filter(Boolean);
    for (const s of saidas) {
      await fs.mkdir(path.join(ROOT, ...s), { recursive: true });
      await pg.screenshot({ path: path.join(ROOT, ...s, nome) });
    }
    count++;
  }
}
await browser.close();
console.log(`${count} slides gerados`);
