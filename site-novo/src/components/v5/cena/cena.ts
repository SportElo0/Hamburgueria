import * as THREE from "three";
import { LOJAS_RUA, LUZ, type Loja } from "@/lib/v5/conteudo";
import { limitar, misturar, suave, type EstadoRua } from "@/lib/v5/roteiro";
import { calcada, clarao, pintarPlaca, pintarPorta, reboco, sorteio, textura, tela, type LinhaPintada } from "./texturas";

/*
  A rua. Uma cena só, desenhada em tempo real:
  - "abre": a porta da Growlift ocupa a tela; ao subir, deixa ver a página por trás (o vão é transparente).
  - "rua": cinco lojas; cada porta sobe e mostra a demonstração, que é HTML de verdade atrás do canvas.
  - "fecha": a porta da Growlift desce.
  O vão das portas nunca é pintado: quem aparece ali é a página.
*/

const FOV = 30;
const TAN = Math.tan((FOV / 2) * (Math.PI / 180));
/** Altura do vão, em metros. */
export const ALTURA = 3;
/** Quanto a câmera vê de altura, parada na calçada. */
const VISTA = 3.9;
/** Centro da vista: sobra 0,55 m para o letreiro e 0,35 m para a calçada. */
const CENTRO = 1.6;
const Z_PORTA = -0.16;
const FUNDO = 1.35;
const D0 = VISTA / 2 / TAN;
const FRESTA = 0.014;

export type Painel = { x: number; y: number; escala: number; visivel: boolean };
export type Rect = { left: number; top: number; width: number; height: number };

const cor = (h: string) => new THREE.Color(h);

/** Chapa ondulada "meia cana": cada ripa é um arco, com a emenda escura entre elas. */
function chapa(largura: number, altura: number) {
  const ripas = 38;
  const seg = 7;
  const passo = altura / ripas;
  const raio = passo * 0.34;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < ripas; i++) {
    for (let s = 0; s <= seg; s++) {
      const t = s / seg;
      const y = (i + t) * passo;
      const z = Math.sin(Math.PI * t) * raio;
      const ny = -Math.cos(Math.PI * t) * 0.62;
      const n = Math.hypot(ny, 1);
      // A emenda pega menos luz.
      const ao = 0.56 + 0.44 * Math.pow(Math.sin(Math.PI * limitar(t * 0.94 + 0.03)), 0.5);
      for (const lado of [0, 1]) {
        pos.push((lado - 0.5) * largura, y, z);
        nor.push(0, ny / n, 1 / n);
        uv.push(lado, y / altura);
        col.push(ao, ao, ao);
      }
      if (s < seg) {
        const a = (i * (seg + 1) + s) * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

type Porta = { grupo: THREE.Group; chapa: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; luz: THREE.MeshBasicMaterial; interior?: THREE.Group };

export class Cena {
  readonly canvas: HTMLCanvasElement;
  private r: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  private corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), ALTURA + 0.02);
  private hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
  private sol = new THREE.DirectionalLight(0xffffff, 1);
  private lampada = new THREE.SpotLight(0xfffaf2, 1, 0, 0.62, 1, 0);
  private frente = new THREE.Group();
  private rua = new THREE.Group();
  private portaCapa!: Porta;
  private portas: Porta[] = [];
  private acendem: { m: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial; noite: THREE.Color; dia: THREE.Color }[] = [];
  private luzPoste: THREE.MeshBasicMaterial[] = [];
  private lixo: { dispose(): void }[] = [];
  private w = 1;
  private h = 1;
  private aspecto = 1;
  private montado = 0;
  largura = 5;
  larguraCapa = 6;
  private passo = 6;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.r.setClearColor(0x000000, 0);
    this.r.toneMapping = THREE.NoToneMapping;
    this.r.localClippingEnabled = true;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 2048);
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.02;
    this.lampada.castShadow = true;
    this.lampada.shadow.mapSize.set(2048, 2048);
    this.lampada.shadow.bias = -0.0004;
    this.lampada.shadow.normalBias = 0.015;
    this.lampada.shadow.radius = 3;
    this.cena.add(this.hemi, this.lampada, this.lampada.target, this.sol, this.sol.target, this.frente, this.rua);
  }

  private alivio = 0;
  /** Aparelho lento: primeiro menos pixels, depois sem sombras. Devolve false quando não há mais o que cortar. */
  aliviar() {
    this.alivio++;
    if (this.alivio === 1) this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    else if (this.alivio === 2) this.r.shadowMap.enabled = false;
    else return false;
    if (this.alivio === 2)
      this.cena.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (m && !Array.isArray(m)) m.needsUpdate = true;
      });
    this.r.setSize(this.w, this.h, false);
    return true;
  }

  private guardar<T extends { dispose(): void }>(x: T) {
    this.lixo.push(x);
    return x;
  }

  medir(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.aspecto = w / h;
    const celular = w < 760;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.alivio ? 1.25 : 2));
    // No celular, sombra menor: a porta ocupa a tela toda e o mapa rende.
    for (const l of [this.sol, this.lampada]) {
      const lado = celular ? 1024 : 2048;
      if (l.shadow.mapSize.x === lado) continue;
      l.shadow.mapSize.set(lado, lado);
      l.shadow.map?.dispose();
      l.shadow.map = null;
    }
    this.r.setSize(w, h, false);
    this.camera.aspect = this.aspecto;
    this.camera.updateProjectionMatrix();
    if (Math.abs(this.montado - this.aspecto) > 0.02) this.montar();
  }

  /** Retângulo da porta da capa na tela, com a câmera parada na calçada. */
  retanguloCapa(): Rect {
    const ppu = this.h / (2 * TAN * (D0 - Z_PORTA));
    const width = this.larguraCapa * ppu;
    const height = ALTURA * ppu;
    return { left: this.w / 2 - width / 2, top: this.h / 2 - (ALTURA - CENTRO) * ppu, width, height };
  }

  private montar() {
    this.montado = this.aspecto;
    this.lixo.forEach((x) => x.dispose());
    this.lixo = [];
    this.acendem = [];
    this.luzPoste = [];
    this.portas = [];
    this.frente.clear();
    this.rua.clear();

    const vista = VISTA * this.aspecto;
    this.larguraCapa = vista - Math.min(0.34, vista * 0.05);
    this.largura = Math.min(vista - Math.min(0.9, vista * 0.13), 6.4);
    this.passo = this.largura + Math.max(0.36, Math.min(1.1, vista * 0.17));

    this.portaCapa = this.fachadaCapa();
    LOJAS_RUA.forEach((l, i) => this.portas.push(this.loja(l, i)));
    this.chao(this.frente, 60);
    this.chao(this.rua, 160);
    this.postes();
  }

  // ------------------------------------------------------------------ peças

  private material(mapa: THREE.Texture | null, c = "#ffffff", extra: THREE.MeshStandardMaterialParameters = {}) {
    return this.guardar(new THREE.MeshStandardMaterial({ map: mapa, color: cor(c), roughness: 0.85, metalness: 0, ...extra }));
  }

  private caixa(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, pai: THREE.Object3D) {
    const g = this.guardar(new THREE.BoxGeometry(w, h, d));
    const me = new THREE.Mesh(g, m);
    me.position.set(x, y, z);
    me.castShadow = true;
    me.receiveShadow = true;
    pai.add(me);
    return me;
  }

  private novaPorta(largura: number, mapa: THREE.Texture, pai: THREE.Object3D, corLuz = LUZ): Porta {
    const grupo = new THREE.Group();
    grupo.position.z = Z_PORTA;
    const mat = this.guardar(
      new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.42, metalness: 0.12, vertexColors: true, clippingPlanes: [this.corte], side: THREE.DoubleSide }),
    );
    const m = new THREE.Mesh(this.guardar(chapa(largura, ALTURA)), mat);
    m.receiveShadow = true;
    grupo.add(m);

    // Soleira de ferro, puxadores e cadeado: sobem junto.
    const ferro = this.material(null, "#3a4152", { roughness: 0.5, metalness: 0.4, clippingPlanes: [this.corte] });
    const s = this.caixa(largura, 0.075, 0.07, ferro, 0, 0.0375, 0.03, grupo);
    s.castShadow = false;
    for (const lado of [-1, 1]) {
      const x = lado * Math.min(largura * 0.3, 1.25);
      this.caixa(0.2, 0.026, 0.03, ferro, x, 0.2, 0.1, grupo);
      this.caixa(0.02, 0.02, 0.09, ferro, x - 0.085, 0.2, 0.06, grupo);
      this.caixa(0.02, 0.02, 0.09, ferro, x + 0.085, 0.2, 0.06, grupo);
    }
    pai.add(grupo);

    // Luz que vaza por baixo e se espalha pela calçada.
    const luz = this.guardar(
      new THREE.MeshBasicMaterial({ map: this.guardar(clarao("chao")), color: cor(corLuz), transparent: true, depthWrite: false, opacity: 0, toneMapped: false }),
    );
    const facho = new THREE.Mesh(this.guardar(new THREE.PlaneGeometry(largura * 1.35, 3.6)), luz);
    facho.rotation.x = -Math.PI / 2;
    facho.position.set(0, 0.006, Z_PORTA + 1.8);
    facho.renderOrder = 2;
    pai.add(facho);
    return { grupo, chapa: m, luz };
  }

  private fachadaCapa(): Porta {
    const g = this.frente;
    const vista = VISTA * this.aspecto;
    const parede = this.material(this.guardar(reboco("#10162e", 5)), "#ffffff");
    // Letreiro (o menu da página fica por cima), guias laterais.
    this.caixa(vista * 3, 1.6, 0.3, parede, 0, ALTURA + 0.8, 0.0, g);
    const lado = vista * 1.2;
    for (const s of [-1, 1]) this.caixa(lado, ALTURA, 0.3, parede, s * (this.larguraCapa / 2 + lado / 2), ALTURA / 2, 0.0, g);
    const vazia = this.guardar(textura(tela(4, 4).c));
    const p = this.novaPorta(this.larguraCapa, vazia, g);
    // Piso logo atrás da porta, aceso.
    const piso = new THREE.Mesh(this.guardar(new THREE.PlaneGeometry(this.larguraCapa, 0.5)), this.guardar(new THREE.MeshBasicMaterial({ color: cor(LUZ) })));
    piso.rotation.x = -Math.PI / 2;
    piso.position.set(0, 0.002, Z_PORTA - 0.25);
    g.add(piso);
    return p;
  }

  private pinturas = new Map<string, THREE.Texture>();

  /** Pinta a porta grande (capa ou fecho). As linhas chegam em pixels da tela, relativos à porta. */
  pintarCapa(chave: string, linhas: LinhaPintada[], rect: Rect, semente: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const e = Math.min(dpr, 4096 / rect.width);
    const c = pintarPorta(rect.width * e, rect.height * e, {
      fundo: "#0865fe",
      tinta: "#ffffff",
      semente,
      uso: 0.55,
      linhas: linhas.map((l) => ({ ...l, x: l.x * e, y: l.y * e, tamanho: l.tamanho * e })),
    });
    this.pinturas.get(chave)?.dispose();
    this.pinturas.set(chave, textura(c));
  }

  private usarPintura(chave: string) {
    const t = this.pinturas.get(chave);
    const m = this.portaCapa.chapa.material;
    if (!t || m.map === t) return;
    m.map = t;
    m.needsUpdate = true;
  }

  private loja(l: Loja, i: number): Porta {
    const g = new THREE.Group();
    g.position.x = i * this.passo;
    this.rua.add(g);
    const W = this.largura;
    const pil = this.passo - W;
    const r = sorteio(300 + i * 17);
    const parede = this.material(this.guardar(reboco(l.parede, 20 + i)));
    const mapa = parede.map as THREE.Texture;
    mapa.repeat.set(0.4, 0.4);

    // Pilares, verga e o andar de cima, cada prédio com a sua altura.
    const alto = [2.4, 3.3, 1.5, 3.9, 2.0][i] ?? 2.5;
    this.caixa(pil / 2, ALTURA, 0.34, parede, -(W / 2 + pil / 4), ALTURA / 2, 0, g);
    this.caixa(pil / 2, ALTURA, 0.34, parede, W / 2 + pil / 4, ALTURA / 2, 0, g);
    this.caixa(this.passo, 0.62 + alto, 0.34, parede, 0, ALTURA + (0.62 + alto) / 2, 0, g);
    this.caixa(this.passo + 0.04, 0.1, 0.46, parede, 0, ALTURA + 0.62 + alto, 0, g);

    // Letreiro.
    const lp = W * 0.985;
    const hp = 0.44;
    const pxp = 230 * Math.min(window.devicePixelRatio || 1, 2);
    const face = this.material(this.guardar(pintarPlaca(lp * pxp, hp * pxp, { nome: l.nome, relogio: l.relogio, fundo: l.placa, tinta: l.tintaPlaca })), "#ffffff", { roughness: 0.6 });
    const corpo = this.material(null, "#141826");
    const placa = new THREE.Mesh(this.guardar(new THREE.BoxGeometry(lp, hp, 0.2)), [corpo, corpo, corpo, corpo, face, corpo]);
    placa.position.set(0, ALTURA + 0.3, 0.2);
    placa.castShadow = true;
    g.add(placa);

    // Janelas do andar de cima.
    const andares = Math.max(1, Math.floor((alto - 0.3) / 1.45));
    const colunas = Math.max(2, Math.round(W / 1.45));
    for (let a = 0; a < andares; a++)
      for (let c = 0; c < colunas; c++) {
        const acesa = r() > 0.8;
        const m = this.guardar(new THREE.MeshBasicMaterial({ color: cor(acesa ? "#f0cf62" : "#121936") }));
        this.acendem.push({ m, noite: cor(acesa ? "#e8c65a" : "#111833"), dia: cor("#5f7bb5") });
        const x = ((c + 0.5) / colunas - 0.5) * W;
        const y = ALTURA + 1.35 + a * 1.45;
        const jw = Math.min(0.78, (W / colunas) * 0.6);
        const jan = new THREE.Mesh(this.guardar(new THREE.PlaneGeometry(jw, 0.82)), m);
        jan.position.set(x, y, 0.176);
        g.add(jan);
        this.caixa(jw + 0.12, 0.05, 0.12, parede, x, y - 0.45, 0.2, g);
      }

    // Caixa d'água no telhado de uma delas, antena em outra.
    if (i === 2 || i === 0) {
      const azul = this.material(null, "#2d7bd8", { roughness: 0.6 });
      const cx = new THREE.Mesh(this.guardar(new THREE.CylinderGeometry(0.62, 0.52, 0.82, 28)), azul);
      cx.position.set(W * 0.22, ALTURA + 0.62 + alto + 0.46, -0.9);
      const tampa = new THREE.Mesh(this.guardar(new THREE.CylinderGeometry(0.3, 0.68, 0.14, 28)), azul);
      tampa.position.set(W * 0.22, ALTURA + 0.62 + alto + 0.94, -0.9);
      g.add(cx, tampa);
    }
    if (i === 4) {
      const ferro = this.material(null, "#2a3042");
      const ax = -W * 0.28;
      const ay = ALTURA + 0.62 + alto;
      this.caixa(0.035, 1.5, 0.035, ferro, ax, ay + 0.75, -0.6, g);
      [0.95, 1.12, 1.3].forEach((dy, k) => this.caixa(0.9 - k * 0.2, 0.025, 0.025, ferro, ax, ay + dy, -0.6, g));
    }

    // Porta pintada.
    const px = this.w < 760 ? 1024 / W : Math.min(2560 / W, 460);
    const tw = W * px;
    const th = ALTURA * px;
    const p = this.novaPorta(W, this.guardar(textura(pintarPorta(tw, th, { fundo: l.porta, tinta: l.tinta, semente: 40 + i, uso: 0.6, linhas: this.letreiro(l, tw, th) }))), g, l.luz);

    // Por dentro: paredes chapadas, cada lado num tom da mesma luz. O fundo fica aberto para a página.
    const tons = l.luz === LUZ ? ["#d9b428", "#fff0a0", "#eec93a", "#f4d243"] : ["#a9b9dc", "#ffffff", "#cfdaf2", "#dde6f8"];
    const dentro = new THREE.Group();
    const tom = (h: string) => this.guardar(new THREE.MeshBasicMaterial({ color: cor(h), side: THREE.DoubleSide }));
    const plano = (w: number, h: number, m: THREE.Material) => new THREE.Mesh(this.guardar(new THREE.PlaneGeometry(w, h)), m);
    const zc = Z_PORTA - FUNDO / 2;
    const piso = plano(W, FUNDO, tom(tons[0]));
    piso.rotation.x = -Math.PI / 2;
    piso.position.set(0, 0.003, zc);
    const teto = plano(W, FUNDO, tom(tons[1]));
    teto.rotation.x = Math.PI / 2;
    teto.position.set(0, ALTURA, zc);
    const esq = plano(FUNDO, ALTURA, tom(tons[2]));
    esq.rotation.y = Math.PI / 2;
    esq.position.set(-W / 2, ALTURA / 2, zc);
    const dir = plano(FUNDO, ALTURA, tom(tons[3]));
    dir.rotation.y = -Math.PI / 2;
    dir.position.set(W / 2, ALTURA / 2, zc);
    dentro.add(piso, teto, esq, dir);
    g.add(dentro);
    return { ...p, interior: dentro };
  }

  /** Letreiro da porta: duas linhas tão grandes quanto a porta permite e o nome do serviço embaixo. */
  private letreiro(l: Loja, w: number, h: number): LinhaPintada[] {
    const { ctx } = tela(4, 4);
    const margem = w * (this.aspecto < 1 ? 0.06 : 0.045);
    ctx.font = "800 100px Porta";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "-1.8px";
    const largo = Math.max(...l.linhas.map((t) => ctx.measureText(t).width));
    let corpo = Math.min(((w - margem * 2) / largo) * 100, h * 0.36);
    if (this.aspecto < 1) corpo = Math.min(corpo, h * 0.2);
    const sub = this.aspecto < 1 ? w * 0.078 : h * 0.078;
    const topo = this.aspecto < 1 ? h * 0.13 : h * 0.09;
    const y1 = topo + corpo * 0.74;
    return [
      { texto: l.linhas[0], x: margem, y: y1, tamanho: corpo },
      { texto: l.linhas[1], x: margem, y: y1 + corpo * 0.92, tamanho: corpo },
      { texto: l.servico, x: margem, y: h * 0.86, tamanho: sub, espaco: -0.005 },
    ];
  }

  private chao(pai: THREE.Object3D, largura: number) {
    const t = this.guardar(calcada());
    t.repeat.set(largura / 1.0, 2.2);
    const calc = new THREE.Mesh(this.guardar(new THREE.PlaneGeometry(largura, 2.2)), this.material(t, "#ffffff", { roughness: 0.75 }));
    calc.rotation.x = -Math.PI / 2;
    calc.position.set(0, 0, 0.94);
    calc.receiveShadow = true;
    pai.add(calc);
    const guia = this.material(null, "#8b93a6");
    this.caixa(largura, 0.14, 0.14, guia, 0, -0.07, 2.1, pai);
    const asfalto = this.guardar(reboco("#1a1e2b", 91));
    asfalto.repeat.set(largura / 4, 4);
    const rua = new THREE.Mesh(this.guardar(new THREE.PlaneGeometry(largura, 26)), this.material(asfalto, "#ffffff", { roughness: 0.9 }));
    rua.rotation.x = -Math.PI / 2;
    rua.position.set(0, -0.13, 15.1);
    rua.receiveShadow = true;
    pai.add(rua);
  }

  private postes() {
    const ferro = this.material(null, "#5a6274", { roughness: 0.7 });
    const fio = this.guardar(new THREE.LineBasicMaterial({ color: cor("#05070f") }));
    const xs = [-1, 1, 3, 5].map((n) => (n - 0.5) * this.passo);
    const z = 1.75;
    const topo = 6.9;
    xs.forEach((x) => {
      const p = new THREE.Mesh(this.guardar(new THREE.CylinderGeometry(0.075, 0.11, topo, 14)), ferro);
      p.position.set(x, topo / 2, z);
      p.castShadow = false;
      this.rua.add(p);
      this.caixa(1.5, 0.09, 0.09, ferro, x, topo - 0.35, z, this.rua).castShadow = false;
      // Braço e luminária.
      this.caixa(0.06, 0.06, 1.1, ferro, x, 5.4, z - 0.5, this.rua).castShadow = false;
      const lum = this.guardar(new THREE.MeshBasicMaterial({ color: cor("#fff6d8") }));
      this.acendem.push({ m: lum, noite: cor("#fff3c8"), dia: cor("#aab3c4") });
      const cab = new THREE.Mesh(this.guardar(new THREE.BoxGeometry(0.2, 0.07, 0.42)), lum);
      cab.position.set(x, 5.36, z - 1.05);
      this.rua.add(cab);
      const halo = this.guardar(new THREE.MeshBasicMaterial({ map: this.guardar(clarao("poste")), color: cor("#ffe9a6"), transparent: true, opacity: 0.5, depthWrite: false }));
      this.luzPoste.push(halo);
      const hm = new THREE.Mesh(this.guardar(new THREE.PlaneGeometry(4.6, 4.6)), halo);
      hm.position.set(x, 5.3, z - 1);
      hm.renderOrder = 3;
      this.rua.add(hm);
    });
    for (let k = 0; k < xs.length - 1; k++)
      for (const dz of [-0.6, 0, 0.6]) {
        const pts = Array.from({ length: 25 }, (_, i) => {
          const t = i / 24;
          return new THREE.Vector3(misturar(xs[k], xs[k + 1], t) + dz * 0.9, topo - 0.28 - Math.sin(Math.PI * t) * 0.62 - Math.abs(dz) * 0.1, z);
        });
        this.rua.add(new THREE.Line(this.guardar(new THREE.BufferGeometry().setFromPoints(pts)), fio));
      }
  }

  // ------------------------------------------------------------------ quadros

  private iluminar(manha: number, alvoX: number, amplo: number) {
    this.hemi.color.copy(cor("#8ea2ea")).lerp(cor("#f6f9ff"), manha);
    this.hemi.groundColor.copy(cor("#5560a0")).lerp(cor("#c9d2e6"), manha);
    this.hemi.intensity = misturar(1.5, 2.6, manha);
    // À noite manda o poste: forte no meio da porta, caindo para os lados.
    this.lampada.intensity = 3.7 * (1 - manha);
    this.lampada.castShadow = manha < 0.6;
    const aberto = Math.max(this.larguraCapa * 0.62, 3.1);
    this.lampada.angle = Math.min(1.1, Math.atan(aberto / 5.4) + 0.16);
    this.lampada.position.set(alvoX - 0.7, 5.1, 5.2);
    this.lampada.target.position.set(alvoX, 1.75, 0);
    this.sol.color.set("#fff6e6");
    this.sol.intensity = 2.1 * manha;
    this.sol.castShadow = manha >= 0.6;
    this.sol.position.set(alvoX - 2.2, 6.0, 7.2);
    this.sol.target.position.set(alvoX, 1.4, 0);
    const s = this.sol.shadow.camera;
    const meio = Math.max(6, amplo);
    s.left = -meio;
    s.right = meio;
    s.top = Math.max(6, amplo * 0.6);
    s.bottom = -6;
    s.near = 0.5;
    s.far = 40;
    s.updateProjectionMatrix();
    this.acendem.forEach((a) => a.m.color.copy(a.noite).lerp(a.dia, manha));
    this.luzPoste.forEach((m) => (m.opacity = 0.42 * (1 - manha)));
  }

  private subir(p: Porta, quanto: number, forca = 1) {
    const s = FRESTA + (1 - FRESTA) * limitar(quanto);
    p.grupo.position.y = s * (ALTURA + 0.05);
    p.grupo.visible = quanto < 0.999;
    p.luz.opacity = (0.34 + 0.4 * suave(quanto * 1.6)) * forca;
  }

  /** Capa e fecho: porta única. `subida` 0–1, `entra` 0–1 (a câmera atravessa o vão). */
  quadroCapa(chave: string, subida: number, entra: number, luz: number, olhar: { x: number; y: number }) {
    this.frente.visible = true;
    this.rua.visible = false;
    this.usarPintura(chave);
    this.subir(this.portaCapa, subida, luz);
    this.iluminar(0, 0, 6);
    const e = suave(entra);
    // De perto o bastante para a moldura sair do quadro.
    const perto = Math.min((ALTURA * 0.94) / 2 / TAN, (this.larguraCapa * 0.94) / (2 * TAN * this.aspecto));
    this.camera.position.set(olhar.x * 0.16, misturar(CENTRO, ALTURA / 2, e) + olhar.y * 0.08, misturar(D0, perto * 0.94, e));
    this.camera.lookAt(this.camera.position.x * 0.4, this.camera.position.y - olhar.y * 0.04, -4);
    if (olhar.x === 0 && olhar.y === 0) this.camera.rotation.set(0, 0, 0);
    this.r.render(this.cena, this.camera);
  }

  /** Quanto a porta da capa subiu, em pixels, para o papel colado acompanhar. */
  subidaPx(subida: number) {
    const s = (1 - FRESTA) * limitar(subida);
    return s * (ALTURA + 0.05) * (this.h / (2 * TAN * (D0 - Z_PORTA)));
  }

  /** Rua. Devolve onde fica o fundo de cada loja na tela. */
  quadroRua(e: EstadoRua): Painel[] {
    this.frente.visible = false;
    this.rua.visible = true;
    this.portas.forEach((p, i) => this.subir(p, e.portas[i], 1 - 0.75 * e.manha));
    const meio = ((LOJAS_RUA.length - 1) / 2) * this.passo;
    const zFundo = Z_PORTA - FUNDO;
    const vb = Math.min(ALTURA * 0.97, (this.largura * 0.97) / this.aspecto);
    const zDentro = zFundo + vb / 2 / TAN;
    let x = e.x * this.passo;
    let y = misturar(CENTRO, ALTURA / 2, e.dentro);
    let z = misturar(D0, zDentro, e.dentro);
    if (e.longe > 0) {
      const larguraRua = LOJAS_RUA.length * this.passo * (this.aspecto < 1 ? 1.0 : 1.02);
      const zLonge = larguraRua / (2 * TAN * this.aspecto);
      const altura = 2 * TAN * zLonge;
      x = misturar(x, meio, e.longe);
      z = misturar(z, zLonge, e.longe);
      // A rua fica no pé da tela; o céu, com o texto, em cima.
      y = misturar(y, altura * (this.aspecto < 1 ? 0.43 : 0.45), e.longe);
    }
    this.iluminar(e.manha, x, misturar(7, larguraSombra(this.passo), e.longe));
    this.camera.position.set(x, y, z);
    this.camera.rotation.set(0, 0, 0);
    this.r.render(this.cena, this.camera);

    const visivelFundo = 2 * TAN * (z - zFundo);
    const ppu = this.h / visivelFundo;
    return this.portas.map((_, i) => {
      const dx = (i * this.passo - x) * ppu;
      const escala = vb / visivelFundo;
      return {
        x: dx,
        y: (y - ALTURA / 2) * ppu,
        escala,
        visivel: e.portas[i] > 0.001 && Math.abs(dx) < (this.w + this.largura * ppu) / 2 + 40,
      };
    });
  }

  destruir() {
    this.lixo.forEach((x) => x.dispose());
    this.pinturas.forEach((t) => t.dispose());
    this.sol.shadow.map?.dispose();
    this.r.dispose();
  }
}

const larguraSombra = (passo: number) => (LOJAS_RUA.length * passo) / 2 + 3;
