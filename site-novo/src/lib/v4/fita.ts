// Prévia v4: geometria da fita (o caminho de uma mensagem).
// Função pura: recebe o estado da cena e devolve polígonos já projetados e ordenados por profundidade.
// É usada pelo canvas (movimento) e pelo SVG estático (sem JS ou movimento reduzido).

export type V3 = [number, number, number];
export type P2 = [number, number];

export interface Preset {
  /** Pontos de controle da linha central, em unidades da altura do quadro (y para baixo, z para longe). */
  pontos: V3[];
  /** Largura da fita. */
  largura: number;
  /** Trecho (0–1) onde a fita dobra sobre si mesma. */
  dobra: [number, number];
  /** Ponto onde o sinal descansa e onde termina o primeiro trecho. */
  sinalInicio: number;
  sinalFim: number;
  /** Câmera no fim do 2º trecho (giro e aproximação). */
  aproxima: Camera;
  /** Quanto a fita sobe junto com a página até o início da convergência (alturas de quadro). */
  deriva: number;
}

export interface Camera {
  rx: number;
  ry: number;
  rz: number;
  escala: number;
  tx: number;
  ty: number;
  tz: number;
}

export const CAMERA_ZERO: Camera = { rx: 0, ry: 0, rz: 0, escala: 1, tx: 0, ty: 0, tz: 0 };

export interface Estado {
  /** 0–1: quanto da fita já entrou (abertura). */
  revela: number;
  /** Posição do sinal ao longo da borda (0–1). */
  sinal: number;
  camera: Camera;
  /** 0–1: convergência para a barra de busca. */
  forma: number;
}

export interface Alvo {
  /** Retângulo da barra de busca em px do quadro. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Espessura da borda em px. */
  borda: number;
  /** Onde o cursor fica (px). */
  cursor: { x: number; y: number; h: number };
}

export interface Poligono {
  pts: P2[];
  cor: string;
  z: number;
}

export interface Desenho {
  polis: Poligono[];
  sombra: P2[][];
  sinal: { x: number; y: number; r: number; z: number; cursor: number; visivel: boolean };
}

// Câmera: distância em alturas de quadro. Ponto em z=0 ocupa 1 altura = altura do quadro.
const D = 2.4;
const COBALTO: V3 = [16, 43, 239];
const COBALTO_CLARO: V3 = [96, 120, 255];
const ACESO_FRACO: V3 = [196, 204, 236];

// Presets: desktop (paisagem) e celular (retrato). Ajustados olhando a captura.
export const PRESET_DESKTOP: Preset = {
  pontos: [
    [1.55, -0.5, 1.9],
    [0.98, -0.36, 1.15],
    [0.34, -0.02, 0.55],
    [0.16, 0.3, 0.2],
    [0.46, 0.5, -0.12],
    [0.98, 0.5, -0.2],
    [1.38, 0.82, -0.5],
  ],
  largura: 0.3,
  dobra: [0.36, 0.6],
  sinalInicio: 0.3,
  sinalFim: 0.8,
  aproxima: { rx: 0.22, ry: -0.42, rz: -0.12, escala: 1.12, tx: 0.24, ty: -0.08, tz: -0.12 },
  deriva: 0,
};

export const PRESET_CELULAR: Preset = {
  pontos: [
    [0.72, 0.02, 0.9],
    [0.38, 0.12, 0.6],
    [0.0, 0.2, 0.32],
    [-0.2, 0.36, 0.12],
    [-0.02, 0.5, -0.05],
    [0.22, 0.56, -0.12],
    [0.5, 0.78, -0.3],
  ],
  largura: 0.17,
  dobra: [0.34, 0.6],
  sinalInicio: 0.3,
  sinalFim: 0.8,
  aproxima: { rx: 0.25, ry: -0.3, rz: -0.08, escala: 0.95, tx: 0.03, ty: 0, tz: 0 },
  deriva: 0.62,
};

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const rgb = (c: V3, a = 1) =>
  a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;

/** Catmull-Rom uniforme pelos pontos de controle. */
function curva(p: V3[], t: number): V3 {
  const n = p.length - 1;
  const f = clamp(t) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const u = f - i;
  const p0 = p[Math.max(0, i - 1)];
  const p1 = p[i];
  const p2 = p[i + 1];
  const p3 = p[Math.min(n, i + 2)];
  const u2 = u * u;
  const u3 = u2 * u;
  const r: V3 = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    r[k] =
      0.5 *
      (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3);
  }
  return r;
}

function girar(p: V3, c: Camera, pivo: V3): V3 {
  let [x, y, z] = sub(p, pivo);
  // z → y → x
  let cs = Math.cos(c.rz);
  let sn = Math.sin(c.rz);
  [x, y] = [x * cs - y * sn, x * sn + y * cs];
  cs = Math.cos(c.ry);
  sn = Math.sin(c.ry);
  [x, z] = [x * cs + z * sn, -x * sn + z * cs];
  cs = Math.cos(c.rx);
  sn = Math.sin(c.rx);
  [y, z] = [y * cs - z * sn, y * sn + z * cs];
  return [x * c.escala + pivo[0] + c.tx, y * c.escala + pivo[1] + c.ty, z * c.escala + pivo[2] + c.tz];
}

/** Perímetro de uma cápsula, parametrizado por comprimento (0–1), começando à esquerda no meio e indo no sentido horário. */
function capsula(a: Alvo, u: number, recuo: number): P2 {
  const r = a.h / 2 - recuo;
  const cx1 = a.x + a.h / 2;
  const cx2 = a.x + a.w - a.h / 2;
  const cy = a.y + a.h / 2;
  const reto = Math.max(0, cx2 - cx1);
  const arco = Math.PI * r;
  const total = 2 * reto + 2 * arco;
  let s = (((u % 1) + 1) % 1) * total;
  // meio arco esquerdo superior
  if (s < arco / 2) {
    const ang = Math.PI + (s / arco) * Math.PI;
    return [cx1 + Math.cos(ang) * r, cy + Math.sin(ang) * r];
  }
  s -= arco / 2;
  if (s < reto) return [cx1 + s, cy - r];
  s -= reto;
  if (s < arco) {
    const ang = -Math.PI / 2 + (s / arco) * Math.PI;
    return [cx2 + Math.cos(ang) * r, cy + Math.sin(ang) * r];
  }
  s -= arco;
  if (s < reto) return [cx2 - s, cy + r];
  s -= reto;
  const ang = Math.PI / 2 + (s / arco) * Math.PI;
  return [cx1 + Math.cos(ang) * r, cy + Math.sin(ang) * r];
}

const LUZ = norm([0.35, -0.8, -0.6]);
const BRANCO: V3 = [255, 255, 255];
const SOMBRA_FRENTE: V3 = [184, 192, 208];
const VERSO_CLARO: V3 = [234, 237, 248];
const VERSO_ESCURO: V3 = [170, 179, 210];

/**
 * Gera a cena. w e h em px do quadro. amostras controla a qualidade.
 */
export function desenhar(preset: Preset, e: Estado, w: number, h: number, alvo: Alvo | null, amostras = 150): Desenho {
  const n = amostras;
  const pivo: V3 = curva(preset.pontos, e.sinal);
  const proj = (p: V3): P2 & { z?: number } => {
    const k = D / (D + p[2]);
    return [w / 2 + p[0] * h * k, h / 2 + p[1] * h * k];
  };

  // amostras na linha central, com moldura de Frenet simplificada (vetor de referência fixo)
  const centro: V3[] = [];
  for (let i = 0; i <= n; i++) centro.push(curva(preset.pontos, i / n));
  const ref: V3 = norm([0.15, 0.25, -1]);
  const borda1: V3[] = [];
  const faixa: V3[] = [];
  const borda2: V3[] = [];
  const normais: V3[] = [];
  const fx = 0.075; // espessura da faixa cobalto, fração da largura
  for (let i = 0; i <= n; i++) {
    const a = centro[Math.max(0, i - 1)];
    const b = centro[Math.min(n, i + 1)];
    const T = norm(sub(b, a));
    const B = norm(cross(T, ref));
    const N = cross(B, T);
    const t = i / n;
    const fi = suave((t - preset.dobra[0]) / (preset.dobra[1] - preset.dobra[0])) * Math.PI;
    const W = add(mul(B, Math.cos(fi)), mul(N, Math.sin(fi)));
    const meia = (preset.largura / 2) * (1 - 0.92 * suave(e.forma / 0.55));
    const c = centro[i];
    const e1 = add(c, mul(W, meia));
    const e2 = add(c, mul(W, -meia));
    borda1.push(girar(e1, e.camera, pivo));
    faixa.push(girar(add(c, mul(W, meia * (1 - 2 * fx))), e.camera, pivo));
    borda2.push(girar(e2, e.camera, pivo));
    normais.push(norm(cross(W, T)));
  }

  const forma = suave(e.forma);
  const lim = Math.max(1, Math.round(n * clamp(e.revela)));
  const polis: Poligono[] = [];
  const sombra: P2[][] = [];
  const sinalU = clamp(e.sinal);

  const destino = (i: number, recuo: number, base: P2): P2 => {
    if (!alvo || forma <= 0) return base;
    // a ponta mais próxima da câmera chega primeiro: atraso por posição
    const u = i / n;
    const atraso = clamp((forma - (1 - u) * 0.25) / 0.75);
    const q = capsula(alvo, u * 0.999 - 0.02, recuo);
    const k = suave(atraso);
    return [lerp(base[0], q[0], k), lerp(base[1], q[1], k)];
  };

  const pts1: P2[] = [];
  const ptsF: P2[] = [];
  const pts2: P2[] = [];
  for (let i = 0; i <= lim; i++) {
    const bw = alvo ? alvo.borda : 1.5;
    pts1.push(destino(i, 0, proj(borda1[i])));
    ptsF.push(destino(i, bw, proj(faixa[i])));
    pts2.push(destino(i, bw, proj(borda2[i])));
  }

  for (let i = 0; i < lim; i++) {
    const z = (borda1[i][2] + borda1[i + 1][2] + borda2[i][2] + borda2[i + 1][2]) / 4;
    // normal girada para a luz e a câmera
    const nn = norm(sub(girar(add(centro[i], normais[i]), e.camera, pivo), girar(centro[i], e.camera, pivo)));
    const p = mul(add(borda1[i], borda2[i]), 0.5);
    const olho = norm(sub([0, 0, -D], p));
    let s = nn;
    let verso = false;
    if (dot(s, olho) < 0) {
      s = mul(s, -1);
      verso = true;
    }
    const dif = clamp(dot(s, LUZ));
    const meio = norm(add(LUZ, olho));
    const brilho = Math.pow(clamp(dot(s, meio)), 14);
    const luz = clamp(0.2 + dif * 0.85 + brilho * 0.55);
    const cor = verso ? mix(VERSO_ESCURO, VERSO_CLARO, luz) : mix(SOMBRA_FRENTE, BRANCO, luz);
    // corpo branco
    const corpo: P2[] = [ptsF[i], ptsF[i + 1], pts2[i + 1], pts2[i]];
    polis.push({ pts: corpo, cor: rgb(mix(cor, BRANCO, forma * 0.6)), z });
    // borda cobalto: acende onde o sinal já passou
    const u = i / n;
    const passou = u <= sinalU ? 1 : clamp(1 - (u - sinalU) / 0.04);
    const perto = Math.exp(-Math.pow((u - sinalU) / 0.035, 2));
    let corB = mix(ACESO_FRACO, COBALTO, Math.max(passou, forma));
    corB = mix(corB, COBALTO_CLARO, perto * 0.7 * (1 - forma));
    const sombreado = mix(mul(corB, 0.78), corB, clamp(0.55 + dif * 0.6));
    polis.push({ pts: [pts1[i], pts1[i + 1], ptsF[i + 1], ptsF[i]], cor: rgb(forma > 0.98 ? COBALTO : sombreado), z: z - 0.0005 });
    if (forma < 0.6) sombra.push([pts1[i], pts1[i + 1], pts2[i + 1], pts2[i]]);
  }
  polis.sort((a, b) => b.z - a.z);

  // sinal: um pouco acima da borda, para não sumir dentro do próprio segmento
  const iu = Math.min(lim, Math.round(sinalU * n));
  const sp = borda1[iu];
  const k = D / (D + sp[2]);
  let sx = w / 2 + sp[0] * h * k;
  let sy = h / 2 + sp[1] * h * k;
  let r = Math.max(5, h * 0.013 * k);
  let cursor = 0;
  if (alvo && forma > 0) {
    const t = suave((forma - 0.35) / 0.65);
    sx = lerp(sx, alvo.cursor.x, t);
    sy = lerp(sy, alvo.cursor.y, t);
    r = lerp(r, alvo.cursor.h / 2, t);
    cursor = t;
  }
  // o sinal fica escondido quando algum segmento mais próximo o cobre (oclusão por ordem)
  return {
    polis,
    sombra,
    sinal: { x: sx, y: sy, r, z: sp[2] - 0.002, cursor, visivel: iu <= lim && e.revela > 0.05 },
  };
}

/** Câmera interpolada entre repouso e aproximação. */
export function cameraEm(preset: Preset, t: number, deriva = 0): Camera {
  const a = CAMERA_ZERO;
  const b = preset.aproxima;
  const k = suave(t);
  return {
    rx: lerp(a.rx, b.rx, k),
    ry: lerp(a.ry, b.ry, k),
    rz: lerp(a.rz, b.rz, k),
    escala: lerp(a.escala, b.escala, k),
    tx: lerp(a.tx, b.tx, k),
    ty: lerp(a.ty, b.ty, k) - preset.deriva * clamp(deriva),
    tz: lerp(a.tz, b.tz, k),
  };
}

/** Estado da abertura a partir do progresso do scroll (0–1). */
export function estadoDoScroll(preset: Preset, p: number, revela = 1): Estado {
  const a = clamp(p / 0.3);
  const b = clamp((p - 0.3) / 0.4);
  const c = clamp((p - 0.7) / 0.3);
  return {
    revela,
    sinal: lerp(preset.sinalInicio, preset.sinalFim, suave(a)),
    camera: cameraEm(preset, b, clamp(p / 0.7)),
    forma: c,
  };
}
