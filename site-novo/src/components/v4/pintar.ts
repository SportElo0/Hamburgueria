import type { Desenho, P2 } from "@/lib/v4/fita";

function caminho(ctx: CanvasRenderingContext2D, pts: P2[]) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

/** Pinta a cena no canvas (coordenadas em px CSS; o dpr já está na transformação). */
export function pintar(ctx: CanvasRenderingContext2D, sombra: HTMLCanvasElement | null, d: Desenho, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);

  // sombra de contato: em baixa resolução, ampliada e desfocada
  if (sombra && d.sombra.length) {
    const s = sombra.getContext("2d");
    if (s) {
      const f = sombra.width / w;
      s.setTransform(1, 0, 0, 1, 0, 0);
      s.clearRect(0, 0, sombra.width, sombra.height);
      s.setTransform(f, 0, 0, f, 0, 0);
      s.fillStyle = "rgba(24,32,58,0.11)";
      s.beginPath();
      for (const q of d.sombra) caminho(s, q);
      s.fill();
      ctx.save();
      ctx.filter = `blur(${Math.round(h * 0.022)}px)`;
      ctx.drawImage(sombra, w * 0.012, h * 0.05, w, h);
      ctx.restore();
    }
  }

  const sinal = d.sinal;
  let sinalFeito = !sinal.visivel;
  for (const p of d.polis) {
    if (!sinalFeito && p.z < sinal.z) {
      desenharSinal(ctx, sinal);
      sinalFeito = true;
    }
    ctx.beginPath();
    caminho(ctx, p.pts);
    ctx.fillStyle = p.cor;
    ctx.fill();
    // fecha as frestas entre segmentos
    ctx.strokeStyle = p.cor;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  if (!sinalFeito) desenharSinal(ctx, sinal);
}

function desenharSinal(ctx: CanvasRenderingContext2D, s: Desenho["sinal"]) {
  const { x, y, r, cursor } = s;
  ctx.save();
  if (cursor > 0.001) {
    // a luz vira o cursor: a esfera se achata numa barra vertical de 2 px
    const largura = r * 2 * (1 - cursor) + 2 * cursor;
    const altura = r * 2;
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3 * (1 - cursor) + 1);
    g.addColorStop(0, "rgba(16,43,239,0.35)");
    g.addColorStop(1, "rgba(16,43,239,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    ctx.fillStyle = "#102BEF";
    const raio = Math.min(largura, altura) / 2;
    ctx.beginPath();
    ctx.roundRect(x - largura / 2, y - altura / 2, largura, altura, raio);
    ctx.fill();
  } else {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, "rgba(70,96,255,0.55)");
    g.addColorStop(0.35, "rgba(16,43,239,0.18)");
    g.addColorStop(1, "rgba(16,43,239,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#102BEF";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x - r * 0.18, y - r * 0.18, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
