// Reel 36 "Guerra do 17" (26/12/2026): as partes feitas em código. As cenas do casal são vídeo gerado no Higgsfield.
//   html('visor')  → os zooms no controle, com o número mudando no visor (4 trechos seguidos, ver VISOR)
//   html('cel')    → a conversa dentro do celular na mão dele e a chamada final
// Empresa e conversa fictícias, com o selo "Exemplo ilustrativo".
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { page } from './base.mjs';
import { MARK } from '../../pecas.mjs';

const img = (n) => pathToFileURL(path.resolve(import.meta.dirname, '../reel36', n)).href;
// quem, começa, dura, de, até, aperta em, passo entre números
export const VISOR = [
  ['h', 0, 1.8, 23, 17, 0.5, 0.11],
  ['m', 1.8, 1.7, 17, 23, 0.45, 0.11],
  ['h', 3.5, 0.9, 23, 17, 0.12, 0.05],
  ['m', 4.4, 1.0, 17, 23, 0.12, 0.05],
];
const msgs = [
  ['out', 'Oi! Nosso ar parou de funcionar 😅', 0.8],
  ['out', 'Precisamos de um conserto agora!', 1.7],
  ['in', 'Boa noite! Já te ajudo 😊 Ele não liga ou liga e não gela?', 3.4],
  ['out', 'Não liga. A gente brigou pelo controle kkkk', 5.0],
  ['in', 'Kkkk acontece! Tenho amanhã às 8h ou às 10h. Qual fica melhor?', 6.9],
  ['out', '8h!!! 🙏', 8.4],
];
export const DUR = { visor: 5.4, cel: 13.6 };

const visor = () => {
  const lcd = { h: [398, 602, 244, 200], m: [418, 688, 240, 262] };
  const cena = (q) => `<div class="abs hide" id="c${q}" style="inset:0;transform-origin:${q === 'h' ? '520px 760px' : '535px 880px'}"><img src="${img(q + '.jpg')}" style="position:absolute;width:1080px"><div style="position:absolute;left:${lcd[q][0]}px;top:${lcd[q][1]}px;width:${lcd[q][2]}px;height:${lcd[q][3]}px;transform:rotate(3deg);display:grid;place-items:center"><svg id="s${q}" viewBox="0 0 150 100" width="${lcd[q][2] - 46}"></svg></div></div>`;
  return page({
    css: `.brandmark,#cap{display:none!important}body{background:#000}`,
    body: cena('h') + cena('m'),
    captions: [],
    script: `const V=${JSON.stringify(VISOR)},SEG={1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg',0:'abcdef'};
const L={a:'12,8 48,8 42,16 18,16',b:'52,12 52,46 44,41 44,19',c:'52,54 52,88 44,81 44,59',d:'12,92 48,92 42,84 18,84',e:'8,54 8,88 16,81 16,59',f:'8,12 8,46 16,41 16,19',g:'13,50 18,46 42,46 47,50 42,54 18,54'};
const num=(n)=>String(n).split('').map((c,i)=>'<g transform="translate('+(i*62)+',0)">'+[...SEG[c]].map(s=>'<polygon points="'+L[s]+'"/>').join('')+'</g>').join('')+'<circle cx="136" cy="16" r="8" fill="none" stroke="#1d2a26" stroke-width="5"/>';
window.draw=(t)=>{const i=Math.max(0,V.findIndex(v=>t>=v[1]&&t<v[1]+v[2]));const [q,a,d,de,ate,ap,ps]=V[i],u=t-a;
 for(const k of ['h','m']){const e=$('c'+k);e.style.opacity=k===q?1:0;e.style.visibility=k===q?'visible':'hidden';}
 const k=Math.min(6,Math.max(0,Math.floor((u-ap)/ps)+1)),n=de+Math.sign(ate-de)*k;
 $('s'+q).innerHTML='<g fill="#1d2a26" opacity=".88">'+num(n)+'</g>';
 const tr=u>ap&&u<ap+ps*6?Math.sin((u-ap)/ps*Math.PI*2)*2.5:0;
 $('c'+q).style.transform='translate('+(q==='h'?20:5)+'px,'+(q==='h'?110+tr:20+tr)+'px) scale('+(1.75+.1*u/d)+')';};`,
  });
};

const cel = () =>
  page({
    css: `.brandmark,#cap{display:none!important}body{background:#0b0d10}
#mundo{left:0;top:0;width:1080px;height:1920px;transform-origin:503px 880px}
#tela{left:300px;top:474px;width:404px;height:852px;transform:rotate(-3.3deg);background:#0b141a;color:#fff;overflow:hidden;border-radius:34px}
.top{left:0;right:0;top:0;height:112px;background:#1f2c34;padding:48px 18px 0;display:flex;gap:11px;align-items:center;z-index:5}
.av{width:46px;height:46px;border-radius:50%;background:#0865fe;display:grid;place-items:center;font-size:19px;font-weight:800}
.nm{font-size:20px;font-weight:700}.st{font-size:15px;color:#9fb0b9}
.lista{left:16px;right:16px;bottom:84px;display:flex;flex-direction:column;gap:10px}
.b{max-width:322px;font-size:24px;line-height:1.26;font-weight:500;padding:11px 15px 7px;border-radius:15px;display:none}
.b small{display:block;text-align:right;font-size:13px;color:rgba(255,255,255,.65)}
.in{background:#1f2c34;align-self:flex-start}.out{background:#005c4b;align-self:flex-end}.dig{color:#9fb0b9}
.cx{left:16px;right:16px;bottom:20px;height:48px;border-radius:24px;background:#1f2c34;color:#8696a0;font-size:18px;padding:12px 20px}
.selo{left:60px;bottom:250px;font-size:28px;color:#fff;font-weight:600;z-index:8;text-shadow:0 1px 8px rgba(0,0,0,.8)}
#fim{color:#fff;inset:0;background:rgba(6,9,14,.82);display:flex;flex-direction:column;justify-content:center;padding:0 80px 240px;z-index:20}
#fim svg{width:120px;margin-bottom:44px}
#fim h1{font-size:96px;line-height:1.08;font-weight:900;letter-spacing:-.035em}
#fim p{text-wrap:balance;font-size:50px;line-height:1.3;font-weight:600;margin-top:40px}
.bt{align-self:flex-start;margin-top:56px;background:#0865fe;border-radius:999px;padding:34px 56px;font-size:50px;font-weight:800}
.sg{align-self:flex-start;margin-top:32px;font-size:44px;font-weight:700}`,
    body: `<div class="abs" id="mundo"><div class="abs" id="tela"><div class="abs top"><div class="av">FC</div><div><div class="nm">Frio Certo Climatização</div><div class="st" id="st">online</div></div></div>
<div class="abs lista">${msgs.map(([k, t], i) => `<div class="b ${k}" id="m${i}">${t}<small>21:47${k === 'out' ? ' ✓✓' : ''}</small></div>`).join('')}<div class="b in dig" id="dig">digitando…</div></div><div class="abs cx">Mensagem</div></div><img src="${img('cel.webp')}" style="position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover"></div>
<div class="abs selo" id="selo">Exemplo ilustrativo</div>
<div class="abs hide" id="fim">${MARK}<h1 id="f1">Eram 21h47. A empresa já tinha fechado.</h1><p id="f2">Quem respondeu foi o atendente com IA.</p><div class="bt" id="f3">Link na bio pra entender</div><div class="sg" id="f4">＋ Seguir @growlift.ai</div></div>`,
    captions: [],
    script: `window.MOTION=2;const M=${JSON.stringify(msgs.map((m) => [m[0], m[2]]))};
window.draw=(t)=>{let d=false;
 M.forEach(([k,a],i)=>{const e=$('m'+i),on=t>=a;e.style.display=on?'block':'none';if(on){const p=eoS((t-a)/.3);e.style.opacity=p;e.style.transform='translateY('+(1-p)*16+'px)';}
  if(k==='in'&&t>=a-1&&t<a)d=true;});
 $('dig').style.display=d?'block':'none';$('st').textContent=d?'digitando…':'online';
 // Chega com o celular subindo, aproxima para dar para ler, e balança de leve como mão de verdade.
 const s=eoS(t/.5),z=1.12+.5*eioS(t/1.1)+.012*t,f=clamp((t-9.4)/.4);
 $('mundo').style.transform='translate('+(24+5*Math.sin(t*1.3))+'px,'+((1-s)*500-20+6*Math.sin(t*1.7+1))+'px) rotate('+(.5*Math.sin(t*.9))+'deg) scale('+z+')';
 $('mundo').style.filter=f?'blur('+f*14+'px)':'none';$('selo').style.opacity=1-f;
 show('fim',t,9.4,undefined,{dy:0,fi:.35});show('f1',t,9.6);show('f2',t,10.4);show('f3',t,11.2);show('f4',t,11.6);};`,
  });
export const html = (parte = 'cel') => (parte === 'visor' ? visor() : cel());
export const DURATION = DUR.cel;
export const COVER = 12.5;
