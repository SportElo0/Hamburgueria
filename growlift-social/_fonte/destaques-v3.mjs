// Destaques e stories v3 (dezembro/2026): visual nativo, sem bonecos nem brilho, mesmo estilo dos carrosséis v3.
//   node growlift-social/_fonte/destaques-v3.mjs   → 03-destaques/novos/<destaque>/NN.png e capas
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { page, icon } from './pecas.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(ROOT, '03-destaques', 'novos');
const BLUE = '#0865fe';
const AVATAR = pathToFileURL(path.join(ROOT, '02-instagram-perfil', 'foto-perfil.png')).href;

const CSS = `
body{background:#fff;color:#0f1419}
.w{position:absolute;left:84px;right:84px;top:250px;bottom:270px;display:flex;flex-direction:column}
.head{display:flex;align-items:center;gap:22px;margin-bottom:40px}
.head img{width:96px;height:96px;border-radius:50%}.nome{font-size:38px;font-weight:800}.user{font-size:30px;color:#536471}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center}
.n{font-size:36px;font-weight:800;color:${BLUE};margin-bottom:20px}
.t{font-size:88px;line-height:1.05;font-weight:800;letter-spacing:-.035em}.t em{font-style:normal;color:${BLUE}}
.p{margin-top:40px;font-size:48px;line-height:1.3;font-weight:500}.p b{font-weight:800}
.li{margin-top:34px;display:flex;gap:22px;font-size:46px;line-height:1.25;font-weight:600}.li i{flex:none;font-style:normal;width:56px;height:56px;border-radius:50%;background:${BLUE};color:#fff;display:grid;place-items:center;font-size:30px;font-weight:800;margin-top:2px}
.btn{margin-top:50px;align-self:flex-start;display:inline-flex;align-items:center;height:110px;padding:0 50px;border-radius:999px;background:${BLUE};color:#fff;font-size:46px;font-weight:800}
.dica{margin-top:30px;font-size:34px;color:#536471;font-weight:600}
`;
const story = (inner) => page(1080, 1920, `<div class="w"><div class="head"><img src="${AVATAR}" alt=""><div><div class="nome">Growlift</div><div class="user">@growlift.ai</div></div></div><div class="mid">${inner}</div></div>`, CSS);
const L = (n, tx) => `<div class="li"><i>${n}</i><span>${tx}</span></div>`;

const DESTAQUES = [
  { slug: 'comece-aqui', nome: 'Comece aqui', icone: 'check', stories: [
    `<div class="t">A Growlift cria <em>site inteligente</em> com atendimento por IA no WhatsApp.</div><div class="p">Pra quem vive de atender cliente e não consegue responder todo mundo na hora.</div>`,
    `<div class="n">Pra quem é</div><div class="t" style="font-size:72px">Empresas de serviço.</div>${L('•','Clínicas')}${L('•','Assistência técnica e ar-condicionado')}${L('•','Energia solar')}`,
    `<div class="t">Quem responde primeiro <em>leva o cliente urgente.</em></div><div class="p">É isso que a gente ajuda a resolver, mesmo quando você está ocupado.</div>`,
  ]},
  { slug: 'teste-5-min', nome: 'Teste 5 min', icone: 'lista', stories: [
    `<div class="t">Teste de 5 minutos: peça orçamento <em>pra sua própria empresa.</em></div><div class="p">Sem custo, no seu celular.</div>`,
    `<div class="n">1</div><div class="t" style="font-size:72px">Depois das 19h, mande "Oi, quanto custa?" de outro número.</div>`,
    `<div class="n">2</div><div class="t" style="font-size:72px">Anote a hora que mandou e a hora da primeira resposta.</div>`,
    `<div class="n">3</div><div class="t" style="font-size:72px">Pesquise sua empresa no Google, como cliente novo.</div><div class="p">Tem site? Avaliações? Telefone certo?</div>`,
    `<div class="n">4</div><div class="t" style="font-size:72px">Ligue com todo mundo ocupado. Alguém responde?</div>`,
    `<div class="t" style="font-size:76px">Se você fosse o cliente com pressa, <em>teria esperado?</em></div><div class="p">Me conta o resultado no direct.</div>`,
  ]},
  { slug: 'onde-perde', nome: 'Onde perde', icone: 'google', stories: [
    `<div class="t">5 lugares onde sua empresa <em>perde cliente sem você ver.</em></div>`,
    `<div class="n">1</div><div class="t" style="font-size:76px">A ligação que ninguém atendeu.</div><div class="p">O cliente liga pro próximo da lista.</div>`,
    `<div class="n">2</div><div class="t" style="font-size:76px">A mensagem das 21h.</div><div class="p">Respondida só no dia seguinte.</div>`,
    `<div class="n">3</div><div class="t" style="font-size:76px">A busca no Google.</div><div class="p">Sem site, sem avaliações, telefone errado.</div>`,
    `<div class="n">4</div><div class="t" style="font-size:76px">A avaliação que ninguém pediu.</div><div class="p">Poucas avaliações, cliente novo desconfia.</div>`,
    `<div class="n">5</div><div class="t" style="font-size:76px">O cliente antigo parado.</div><div class="p">Nunca mais recebeu uma mensagem.</div>`,
  ]},
  { slug: 'servicos', nome: 'Serviços', icone: 'servicos', stories: [
    `<div class="t">5 coisas que a gente monta <em>pro seu atendimento.</em></div><div class="p">Um serviço de cada vez, sem complicar.</div>`,
    `<div class="n">1</div><div class="t" style="font-size:76px">Site inteligente.</div><div class="p">O site da sua empresa responde o cliente na hora, sem ele esperar.</div>`,
    `<div class="n">2</div><div class="t" style="font-size:76px">Atendente de IA no WhatsApp.</div><div class="p">Responde, entende o que o cliente precisa e deixa o resumo pra você. Dentro das informações da sua empresa.</div>`,
    `<div class="n">3</div><div class="t" style="font-size:76px">Retorno de ligação perdida.</div><div class="p">Ninguém atendeu? O cliente recebe uma resposta em vez de ficar no vazio.</div>`,
    `<div class="n">4</div><div class="t" style="font-size:76px">Pedido de avaliação no Google.</div><div class="p">Depois do serviço, o cliente recebe o convite para avaliar. Pra todo cliente atendido.</div>`,
    `<div class="n">5</div><div class="t" style="font-size:76px">Reativação de clientes antigos.</div><div class="p">Quem já comprou de você volta a receber uma mensagem.</div>`,
    `<div class="t" style="font-size:76px">Qual desses resolve o seu <em>problema?</em></div><div class="p">Marque uma conversa e a gente vê o que faz sentido pra você.</div><div class="btn">Marcar conversa</div>`,
  ]},
  { slug: 'contato', nome: 'Contato', icone: 'contato', stories: [
    `<div class="t">Chama no <em>WhatsApp.</em></div><div class="p">(11) 94227-9336</div><div class="btn">Chamar no WhatsApp</div>`,
    `<div class="t">Marque uma <em>conversa.</em></div><div class="p">A gente entende o seu atendimento e mostra o que faz sentido.</div><div class="btn">Marcar conversa</div>`,
  ]},
];

const browser = await chromium.launch();
const pg = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();
await fs.mkdir(path.join(OUT, 'capas'), { recursive: true });
for (const d of DESTAQUES) {
  for (let i = 0; i < d.stories.length; i++) {
    const hp = path.join(HERE, 'html', 'destaques-v3', d.slug, `${i + 1}.html`);
    await fs.mkdir(path.dirname(hp), { recursive: true });
    await fs.writeFile(hp, story(d.stories[i]));
    await pg.setViewportSize({ width: 1080, height: 1920 });
    await pg.goto(pathToFileURL(hp).href, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => { const m = document.querySelector('.mid'); return m.scrollHeight > m.clientHeight + 2; });
    if (over) console.warn(`${d.slug}/${i + 1}: texto passa da área segura`);
    await fs.mkdir(path.join(OUT, d.slug), { recursive: true });
    await pg.screenshot({ path: path.join(OUT, d.slug, `${String(i + 1).padStart(2, '0')}.png`) });
  }
  const cp = path.join(HERE, 'html', 'destaques-v3', `capa-${d.slug}.html`);
  await fs.writeFile(cp, page(1080, 1920, `<div style="position:absolute;inset:0;background:${BLUE};display:grid;place-items:center">${icon(d.icone, { size: 480, color: '#fff', width: 1.5 })}</div>`));
  await pg.goto(pathToFileURL(cp).href, { waitUntil: 'networkidle' });
  await pg.screenshot({ path: path.join(OUT, 'capas', `${d.slug}.png`) });
}
await browser.close();
console.log('ok');
