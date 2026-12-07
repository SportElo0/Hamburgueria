// Runs before `next build`: copies ../social (agenda.json + the JPEGs it lists) into conteudo/.
//   node scripts/conteudo.mjs [pasta-de-origem]
// Fails the build when a post breaks an Instagram rule, so a bad week never reaches the panel.
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(process.argv[2] || process.env.SOCIAL_DIR || '../social');
const OUT = path.resolve('conteudo');
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_CAPTION = 2200;

const agendaPath = path.join(SRC, 'agenda.json');
if (!fs.existsSync(agendaPath)) {
  console.error(`conteudo: não achei ${agendaPath}.`);
  process.exit(1);
}
const agenda = JSON.parse(fs.readFileSync(agendaPath, 'utf8'));
const itens = Array.isArray(agenda.itens) ? agenda.itens : [];
const erros = [];
const ids = new Set();

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'arquivos'), { recursive: true });

for (const it of itens) {
  const onde = `post ${it.id ?? '(sem id)'}`;
  if (!/^[a-z0-9][a-z0-9-]{2,120}$/.test(it.id ?? '')) erros.push(`${onde}: id inválido`);
  if (ids.has(it.id)) erros.push(`${onde}: id repetido`);
  ids.add(it.id);
  if (it.tipo !== 'carrossel' && it.tipo !== 'imagem') erros.push(`${onde}: tipo deve ser carrossel ou imagem`);
  const arquivos = Array.isArray(it.arquivos) ? it.arquivos : [];
  if (it.tipo === 'carrossel' && (arquivos.length < 2 || arquivos.length > 10)) erros.push(`${onde}: carrossel precisa de 2 a 10 imagens`);
  if (it.tipo === 'imagem' && arquivos.length !== 1) erros.push(`${onde}: imagem precisa de 1 arquivo`);
  if (!Array.isArray(it.alt) || it.alt.length !== arquivos.length) erros.push(`${onde}: precisa de um texto alternativo por imagem`);
  if (typeof it.legenda !== 'string' || !it.legenda.trim() || it.legenda.length > MAX_CAPTION) erros.push(`${onde}: legenda vazia ou acima de ${MAX_CAPTION} caracteres`);
  if (!Number.isFinite(Date.parse(it.quando ?? ''))) erros.push(`${onde}: quando inválido`);
  for (const rel of arquivos) {
    if (typeof rel !== 'string' || rel.includes('..') || path.isAbsolute(rel) || !/\.jpe?g$/i.test(rel)) {
      erros.push(`${onde}: arquivo inválido (${rel}); só JPEG dentro de social/`);
      continue;
    }
    const abs = path.join(SRC, rel);
    if (!fs.existsSync(abs)) {
      erros.push(`${onde}: falta ${rel}`);
      continue;
    }
    const size = fs.statSync(abs).size;
    if (size > MAX_BYTES) erros.push(`${onde}: ${rel} passou de 8 MB`);
    const dest = path.join(OUT, 'arquivos', rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(abs, dest);
  }
}

if (erros.length) {
  console.error('conteudo: a agenda tem problemas:\n- ' + erros.join('\n- '));
  process.exit(1);
}
fs.writeFileSync(path.join(OUT, 'agenda.json'), JSON.stringify({ geradoEm: new Date().toISOString(), itens }, null, 1));
console.log(`conteudo: ${itens.length} posts copiados para conteudo/.`);
