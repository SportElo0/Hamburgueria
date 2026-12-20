// Água da piscina vista de cima, em WebGL puro (sem three.js): centro fundo e calmo para o texto,
// bordas mais claras com cáusticas. Só roda quando a cena está na tela.

const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform float t;
uniform vec2 res;

// Cáusticas clássicas por iteração (padrão de rede de luz no fundo da piscina).
float causticas(vec2 p, float tempo) {
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = tempo * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

void main() {
  vec2 a = vec2(res.x / res.y, 1.0);
  vec2 q = (uv - 0.5) * a;
  // Distância ao "poço" central: elipse larga, como na referência.
  float d = length(q / vec2(a.x * 0.58, 0.62));
  float borda = smoothstep(0.55, 1.15, d);

  vec3 fundo = vec3(0.043, 0.18, 0.58);   // #0b2e94
  vec3 meio  = vec3(0.051, 0.227, 0.651); // #0d3aa6
  vec3 claro = vec3(0.16, 0.55, 0.86);    // #2a8bdc
  vec3 cor = mix(fundo, meio, smoothstep(0.0, 0.7, d));
  cor = mix(cor, claro, borda * 0.9);

  vec2 pc = mod(q * 2.4 * 6.28318 + vec2(0.0, t * 0.05), 6.28318) - 250.0;
  float c = causticas(pc, t * 0.35 + 23.0);
  cor += vec3(0.55, 0.8, 1.0) * c * (0.06 + borda * 0.6);

  // ondulação leve na luz
  cor += 0.025 * sin(q.x * 9.0 + t * 0.6) * sin(q.y * 7.0 - t * 0.5) * (0.4 + borda);
  gl_FragColor = vec4(cor, 1.0);
}`;

export type Agua = { pausar: (p: boolean) => void; destruir: () => void };

export function montarAgua(caixa: HTMLElement, movimento: boolean): Agua | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;

  const sh = (tipo: number, src: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(prog, "t");
  const uRes = gl.getUniformLocation(prog, "res");

  caixa.appendChild(canvas);

  let quadro = 0;
  let pausado = !movimento;
  let visivel = true;
  let tempo = 8; // começa num quadro bonito
  let ultimo = 0;

  const ajustar = () => {
    // Resolução reduzida: a água é macia, não precisa de todos os pixels.
    const escala = Math.min(devicePixelRatio, 1.5) * 0.6;
    canvas.width = Math.max(2, Math.round(caixa.clientWidth * escala));
    canvas.height = Math.max(2, Math.round(caixa.clientHeight * escala));
    gl.viewport(0, 0, canvas.width, canvas.height);
    desenhar();
  };
  const desenhar = () => {
    gl.uniform1f(uT, tempo);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const passo = (agora: number) => {
    quadro = 0;
    if (ultimo) tempo += Math.min(0.05, (agora - ultimo) / 1000);
    ultimo = agora;
    desenhar();
    if (!pausado && visivel) quadro = requestAnimationFrame(passo);
  };
  const rodar = () => { if (!quadro && !pausado && visivel) { ultimo = 0; quadro = requestAnimationFrame(passo); } };

  const io = new IntersectionObserver(([en]) => { visivel = en.isIntersecting; if (visivel) rodar(); else { cancelAnimationFrame(quadro); quadro = 0; } });
  io.observe(caixa);
  const ro = new ResizeObserver(ajustar);
  ro.observe(caixa);
  ajustar();
  rodar();

  return {
    pausar(p) { pausado = p; if (p) { cancelAnimationFrame(quadro); quadro = 0; } else rodar(); },
    destruir() {
      cancelAnimationFrame(quadro);
      io.disconnect(); ro.disconnect();
      gl.deleteBuffer(buf); gl.deleteProgram(prog);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}
