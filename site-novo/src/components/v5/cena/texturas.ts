import * as THREE from "three";

/** Sorteio com semente: a mesma porta sai sempre com as mesmas marcas. */
export function sorteio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tela(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("sem canvas 2d");
  return { c, ctx };
}

export function textura(c: HTMLCanvasElement, repetir = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export type LinhaPintada = { texto: string; x: number; y: number; tamanho: number; cor?: string; fonte?: string; peso?: number; espaco?: number };

export type Pintura = {
  fundo: string;
  tinta: string;
  semente: number;
  /** Linhas em pixels da textura; `y` é a linha de base. */
  linhas: LinhaPintada[];
  /** 0 = nova, 1 = bem gasta. */
  uso?: number;
};

/** Porta pintada: cor, letreiro à mão livre de máquina, desgaste e poeira. */
export function pintarPorta(w: number, h: number, p: Pintura) {
  const { c, ctx } = tela(w, h);
  const r = sorteio(p.semente);
  const uso = p.uso ?? 0.6;
  ctx.fillStyle = p.fundo;
  ctx.fillRect(0, 0, c.width, c.height);

  // Variação larga da tinta: rolo passado em faixas.
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = r() > 0.5 ? `rgba(255,255,255,${0.012 + r() * 0.02})` : `rgba(0,8,40,${0.015 + r() * 0.03})`;
    const lw = c.width * (0.05 + r() * 0.2);
    ctx.fillRect(r() * c.width - lw / 2, 0, lw, c.height);
  }

  // Letreiro.
  ctx.textBaseline = "alphabetic";
  for (const l of p.linhas) {
    ctx.font = `${l.peso ?? 800} ${l.tamanho}px ${l.fonte ?? "Porta"}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${(l.espaco ?? -0.018) * l.tamanho}px`;
    ctx.fillStyle = l.cor ?? p.tinta;
    ctx.fillText(l.texto, l.x, l.y);
  }

  // Tinta gasta: lascas pequenas na cor do fundo, só por cima do letreiro e das bordas.
  ctx.fillStyle = p.fundo;
  const lascas = Math.round(((c.width * c.height) / 5200) * uso);
  for (let i = 0; i < lascas; i++) {
    const x = r() * c.width;
    const y = r() * c.height;
    const s = (0.4 + r() * r() * 3.2) * (c.height / 900);
    ctx.globalAlpha = 0.35 + r() * 0.5;
    ctx.fillRect(x, y, s * (0.6 + r() * 2.2), s * 0.7);
  }
  ctx.globalAlpha = 1;

  // Riscos verticais de tanto subir e descer.
  for (let i = 0; i < 46 * uso; i++) {
    const x = r() * c.width;
    const y = r() * c.height;
    const comp = c.height * (0.05 + r() * 0.28);
    const g = ctx.createLinearGradient(0, y, 0, y + comp);
    const claro = r() > 0.55;
    const cor = claro ? "255,255,255" : "4,10,40";
    g.addColorStop(0, `rgba(${cor},0)`);
    g.addColorStop(0.4, `rgba(${cor},${0.05 + r() * 0.1})`);
    g.addColorStop(1, `rgba(${cor},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, 0.8 + r() * 1.8, comp);
  }

  // Poeira da rua junto do chão.
  const pe = ctx.createLinearGradient(0, c.height * 0.8, 0, c.height);
  pe.addColorStop(0, "rgba(10,12,30,0)");
  pe.addColorStop(1, `rgba(10,12,30,${0.16 + uso * 0.16})`);
  ctx.fillStyle = pe;
  ctx.fillRect(0, c.height * 0.8, c.width, c.height * 0.2);
  return c;
}

/** Reboco: cor chapada com grão e manchas de chuva. */
export function reboco(cor: string, semente: number, lado = 512) {
  const { c, ctx } = tela(lado, lado);
  const r = sorteio(semente);
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, lado, lado);
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.05})` : `rgba(0,0,0,${r() * 0.08})`;
    const s = 0.6 + r() * 2.4;
    ctx.fillRect(r() * lado, r() * lado, s, s);
  }
  for (let i = 0; i < 18; i++) {
    const x = r() * lado;
    const comp = lado * (0.2 + r() * 0.6);
    const g = ctx.createLinearGradient(0, 0, 0, comp);
    g.addColorStop(0, `rgba(0,0,0,${0.05 + r() * 0.08})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 2 + r() * 14, comp);
  }
  return textura(c, true);
}

/** Calçada: ladrilho feito com o símbolo da Growlift, preto e branco como as calçadas de São Paulo. */
export function calcada() {
  const lado = 512;
  const { c, ctx } = tela(lado, lado);
  const r = sorteio(77);
  ctx.fillStyle = "#c9ccd4";
  ctx.fillRect(0, 0, lado, lado);
  const n = 2;
  const cel = lado / n;
  const simbolo = new Path2D("M280 48H410L190 450H55Z M470 130L570 450H258Z M418 220L480 380H309Z");
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      ctx.save();
      ctx.translate((i + 0.5) * cel, (j + 0.5) * cel);
      if ((i + j) % 2) ctx.rotate(Math.PI);
      const e = (cel * 0.84) / 520;
      ctx.scale(e, e);
      ctx.translate(-312, -249);
      ctx.fillStyle = "#23262f";
      ctx.fill(simbolo, "evenodd");
      ctx.restore();
    }
  // Juntas entre as placas e sujeira.
  ctx.fillStyle = "rgba(20,22,30,.5)";
  for (let i = 0; i <= n; i++) {
    ctx.fillRect(i * cel - 1.5, 0, 3, lado);
    ctx.fillRect(0, i * cel - 1.5, lado, 3);
  }
  for (let i = 0; i < 7000; i++) {
    ctx.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.08})` : `rgba(0,0,0,${r() * 0.16})`;
    const s = 0.8 + r() * 2.6;
    ctx.fillRect(r() * lado, r() * lado, s, s);
  }
  return textura(c, true);
}

/** Mancha de luz: branco com alfa que some nas pontas. */
export function clarao(tipo: "chao" | "poste") {
  const { c, ctx } = tela(256, 256);
  if (tipo === "chao") {
    // Luz que sai de baixo da porta e se espalha pela calçada.
    const img = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const v = y / 255; // 0 = porta, 1 = rua
        const meia = 0.36 + v * 0.14;
        const u = Math.abs(x / 255 - 0.5);
        const lado = 1 - Math.min(1, Math.max(0, (u - meia + 0.12) / 0.12));
        const a = Math.pow(1 - v, 1.7) * lado * lado;
        const k = (y * 256 + x) * 4;
        img.data[k] = img.data[k + 1] = img.data[k + 2] = 255;
        img.data[k + 3] = Math.round(a * 255);
      }
    ctx.putImageData(img, 0, 0);
  } else {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.34)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return textura(c);
}

export type Placa = { nome: string; relogio: string; fundo: string; tinta: string };

/** Letreiro da fachada: nome da loja e o relógio luminoso. */
export function pintarPlaca(w: number, h: number, p: Placa) {
  const { c, ctx } = tela(w, h);
  ctx.fillStyle = p.fundo;
  ctx.fillRect(0, 0, c.width, c.height);
  const margem = c.height * 0.3;
  let corpo = c.height * 0.52;
  const relogio = () => {
    ctx.font = `800 ${corpo * 0.78}px Porta`;
    return ctx.measureText(p.relogio).width;
  };
  const nome = () => {
    ctx.font = `800 ${corpo}px Porta`;
    return ctx.measureText(p.nome).width;
  };
  while (nome() + relogio() + margem * 4 > c.width && corpo > 8) corpo *= 0.96;
  ctx.textBaseline = "alphabetic";
  const base = c.height / 2 + corpo * 0.35;
  ctx.font = `800 ${corpo}px Porta`;
  ctx.fillStyle = p.tinta;
  ctx.fillText(p.nome, margem, base);
  const lr = relogio();
  ctx.fillStyle = "#05070d";
  const cx = c.width - margem - lr - margem * 0.7;
  ctx.fillRect(cx, c.height * 0.17, lr + margem * 1.4, c.height * 0.66);
  ctx.font = `800 ${corpo * 0.78}px Porta`;
  ctx.fillStyle = "#ffe14d";
  ctx.fillText(p.relogio, cx + margem * 0.7, c.height / 2 + corpo * 0.78 * 0.35);
  return textura(c);
}
