// Renderiza as telas do celular e as letras: node partes.mjs [--still]  → q1..q4.mp4, cel.mp4, gancho.png, gcapa.png
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { html, DUR } from '../novos/reel37.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const T = process.env.TMPREEL || '/tmp/reel37'; fs.mkdirSync(T, { recursive: true });
const still = process.argv.includes('--still');
const b = await chromium.launch();
const quadros = async (parte, ini, passo, fim) => {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.error(parte, e.message));
  const h = path.join(T, `${parte}-${ini}.html`); fs.writeFileSync(h, html(parte));
  await p.goto(pathToFileURL(h).href, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  for (let i = ini; i < fim; i += passo) {
    await p.evaluate((t) => window.render(t), i / 30);
    await p.screenshot({ path: path.join(T, `${parte}-${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 95 });
  }
  await p.close();
};
if (still) { await Promise.all([quadros('q1', 40, 1, 41), quadros('q2', 40, 1, 41), quadros('cel', 250, 1, 251), quadros('cel', 380, 1, 381)]); }
else {
  const tarefas = Object.keys(DUR).flatMap((k) => { const n = k === 'cel' ? 4 : 1; return Array.from({ length: n }, (_, i) => quadros(k, i, n, Math.round(DUR[k] * 30))); });
  await Promise.all(tarefas);
  for (const k of Object.keys(DUR)) spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(T, `${k}-%04d.jpg`), '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', path.join(T, `${k}.mp4`)], { stdio: 'inherit' });
}
const f = fs.readFileSync(process.env.HANKEN).toString('base64');
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [n, top, s] of [['gancho', 170, 84], ['gcapa', 300, 104]]) {
  await p.setContent(`<style>@font-face{font-family:HG;src:url(data:font/woff2;base64,${f});font-weight:100 900}body{margin:0;background:transparent}div{position:absolute;left:0;right:0;top:${top}px;text-align:center;color:#fff;font:700 ${s}px/1.16 HG;letter-spacing:-.015em;text-shadow:0 2px 20px rgba(0,0,0,.55)}</style><div>O que o cliente fala<br>e o que eu encontro</div>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(import.meta.dirname, `${n}.png`), omitBackground: true });
}
await b.close();
