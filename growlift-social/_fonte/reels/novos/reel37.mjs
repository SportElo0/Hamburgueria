// Reel 37 "O que o cliente fala x o que eu encontro" (27/12/2026): as partes feitas em código.
//   html('q1'..'q4') → o celular do técnico com a mensagem do cliente (antes de cada cena)
//   html('cel')      → a conversa das 21h52 respondida pelo sistema e a chamada final
// As cenas são vídeo gerado no Higgsfield (reel37/v1..v4.mp4). Pessoas e conversas fictícias.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { page } from './base.mjs';
import { MARK } from '../../pecas.mjs';

const img = pathToFileURL(path.resolve(import.meta.dirname, '../reel37/cel.webp')).href;
// Mensagens: k = 'in' (cliente) ou 'out' (empresa), texto, aparece em. Neste celular, a empresa é o lado verde.
const PARTES = {
  q1: { nome: 'Cliente da lavadora', hora: '08:12', dur: 2.2, m: [['in', 'Tá só fazendo um barulhinho', 0.25]] },
  q2: { nome: 'Cliente do ar', hora: '10:40', dur: 1.9, m: [['in', 'Esse ar nunca precisou de limpeza!', 0.2]] },
  q3: { nome: 'Cliente da geladeira', hora: '14:05', dur: 1.8, m: [['in', 'Meu primo já deu uma olhada', 0.2]] },
  q4: { nome: 'Outra lavadora', hora: '17:30', dur: 1.7, m: [['in', 'É rapidinho, né?', 0.2]] },
  cel: { nome: 'Cliente novo', hora: '21:52', dur: 13.2, noite: true, m: [
    ['in', 'Boa noite! Minha geladeira parou 😩', 0.5],
    ['out', 'Boa noite! Ela não liga ou liga e não gela?', 2.4],
    ['in', 'Liga, mas não gela', 4.0],
    ['out', 'Entendi. Tenho amanhã às 8h. Pode ser?', 5.8],
    ['in', 'Pode! Obrigada 🙏', 7.3],
  ] },
};
export const DUR = Object.fromEntries(Object.entries(PARTES).map(([k, v]) => [k, v.dur]));
const FIM = 9;

export const html = (parte = 'cel') => {
  const P = PARTES[parte];
  return page({
    css: `.brandmark,#cap{display:none!important}body{background:#0b0d10}
#escuro{inset:0 0 auto;height:500px;background:linear-gradient(rgba(6,9,14,.6),rgba(6,9,14,.45) 60%,rgba(6,9,14,0))}
#mundo{left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px}
#tela{left:366px;top:590px;width:348px;height:748px;background:#0b141a;color:#fff;overflow:hidden;border-radius:30px}
.top{left:0;right:0;top:0;height:98px;background:#1f2c34;padding:42px 16px 0;display:flex;gap:11px;align-items:center;z-index:5}
.av{width:42px;height:42px;border-radius:50%;background:#54656f;display:grid;place-items:center;flex:none}
.av svg{width:28px}
.nm{font-size:20px;font-weight:700;white-space:nowrap}.st{font-size:14px;color:#9fb0b9}
.lista{left:14px;right:14px;top:114px;display:flex;flex-direction:column;gap:9px}
.b{max-width:282px;font-size:${parte === 'cel' ? 25 : 32}px;line-height:1.24;font-weight:500;padding:10px 14px 6px;border-radius:14px;display:none}
.b small{display:block;text-align:right;font-size:13px;color:rgba(255,255,255,.65)}
.in{background:#1f2c34;align-self:flex-start}.out{background:#005c4b;align-self:flex-end}
.cx{left:14px;right:14px;bottom:20px;height:44px;border-radius:22px;background:#1f2c34;color:#8696a0;font-size:17px;padding:11px 18px}
.selo{left:0;right:0;bottom:72px;text-align:center;font-size:16px;color:#cfd8dc;font-weight:500}
#fim{color:#fff;inset:0;background:rgba(6,9,14,.84);display:flex;flex-direction:column;justify-content:center;padding:0 80px 240px;z-index:20}
#fim svg{width:120px;margin-bottom:44px}
#fim h1{font-size:92px;line-height:1.08;font-weight:900;letter-spacing:-.035em}
#fim p{text-wrap:balance;font-size:50px;line-height:1.3;font-weight:600;margin-top:40px}
.bt{align-self:flex-start;margin-top:56px;background:#0865fe;border-radius:999px;padding:34px 56px;font-size:50px;font-weight:800}
.sg{align-self:flex-start;margin-top:32px;font-size:44px;font-weight:700}`,
    body: `<div class="abs" id="mundo"><div class="abs" id="tela"><div class="abs top"><div class="av"><svg viewBox="0 0 24 24" fill="#cfd8dc"><circle cx="12" cy="8.500" r="4.500"/><path d="M3.500 21a8.500 7.500 0 0 1 17 0z"/></svg></div><div><div class="nm">${P.nome}</div><div class="st">online</div></div></div>
<div class="abs lista">${P.m.map(([k, t], i) => `<div class="b ${k}" id="m${i}">${t}<small>${P.hora}${k === 'out' ? ' ✓✓' : ''}</small></div>`).join('')}</div><div class="abs selo">Exemplo ilustrativo</div><div class="abs cx">Mensagem</div></div><img src="${img}" style="position:absolute;left:0;top:0;width:1080px;height:1920px;filter:brightness(${P.noite ? '.34) saturate(.8' : '.7'})"></div>
<div class="abs" id="escuro"></div><div class="abs hide" id="fim">${MARK}<h1 id="f1">Você no conserto.<br>O sistema respondendo.</h1><p id="f2">A Growlift monta isso no WhatsApp da sua empresa.</p><div class="bt" id="f3">Link na bio pra entender</div><div class="sg" id="f4">＋ Seguir @growlift.ai</div></div>`,
    captions: [],
    script: `window.MOTION=2;const M=${JSON.stringify(P.m.map((m) => [m[0], m[2]]))},CEL=${parte === 'cel'},S0=${{ q2: 1.3, q3: 2.6, q4: 3.9 }[parte] || 0};
window.draw=(t)=>{
 M.forEach(([k,a],i)=>{const e=$('m'+i),on=t>=a;e.style.display=on?'block':'none';if(on){const p=eoS((t-a)/.28);e.style.opacity=p;e.style.transform='translateY('+(1-p)*16+'px)';}});
 // Balança de leve, como mão de verdade, e aproxima devagar.
 const w=t+S0,z=1.6+.03*t/(CEL?6:1.5),f=CEL?clamp((t-${FIM})/.4):0;
 $('mundo').style.transform='translate('+5*Math.sin(w*1.3)+'px,'+((CEL?(1-eoS(t/.5))*500:0)+150+6*Math.sin(w*1.7+1))+'px) rotate('+.5*Math.sin(w*.9)+'deg) scale('+z+')';
 $('mundo').style.filter=f?'blur('+f*14+'px)':'none';
 if(CEL){show('fim',t,${FIM},undefined,{dy:0,fi:.35});show('f1',t,${FIM + 0.2});show('f2',t,${FIM + 0.9});show('f3',t,${FIM + 1.6});show('f4',t,${FIM + 2});}};`,
  });
};
export const DURATION = DUR.cel;
export const COVER = 12;
