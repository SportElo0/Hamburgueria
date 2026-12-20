// Seta de vidro cobalto em 3D (three.js), só na cena do diagnóstico.
// Carregada sob demanda: o resto da página não baixa three.js.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Vidro = { impulso: () => void; pausar: (p: boolean) => void; destruir: () => void };

/** Contorno de uma linha em zigue-zague com ponta de seta, a partir dos pontos do traço. */
function contornoSeta(pontos: THREE.Vector2[], larg: number, cabecaComp: number, cabecaLarg: number) {
  const n = pontos.length;
  const fim = pontos[n - 1];
  const dirFim = fim.clone().sub(pontos[n - 2]).normalize();
  const base = fim.clone().sub(dirFim.clone().multiplyScalar(cabecaComp));
  const traco = [...pontos.slice(0, -1), base];
  const h = larg / 2;
  const normal = (a: THREE.Vector2, b: THREE.Vector2) => { const d = b.clone().sub(a).normalize(); return new THREE.Vector2(-d.y, d.x); };
  const lado = (s: number) => {
    const out: THREE.Vector2[] = [];
    for (let i = 0; i < traco.length; i++) {
      if (i === 0) { out.push(traco[0].clone().add(normal(traco[0], traco[1]).multiplyScalar(h * s))); continue; }
      if (i === traco.length - 1) { out.push(traco[i].clone().add(normal(traco[i - 1], traco[i]).multiplyScalar(h * s))); continue; }
      const n1 = normal(traco[i - 1], traco[i]);
      const n2 = normal(traco[i], traco[i + 1]);
      const m = n1.clone().add(n2).normalize();
      const len = h / Math.max(0.35, m.dot(n1));
      out.push(traco[i].clone().add(m.multiplyScalar(len * s)));
    }
    return out;
  };
  const esq = lado(1);
  const dir = lado(-1);
  const nf = new THREE.Vector2(-dirFim.y, dirFim.x);
  const forma = new THREE.Shape();
  forma.moveTo(esq[0].x, esq[0].y);
  esq.slice(1).forEach((p) => forma.lineTo(p.x, p.y));
  const c1 = base.clone().add(nf.clone().multiplyScalar(cabecaLarg / 2));
  const c2 = base.clone().add(nf.clone().multiplyScalar(-cabecaLarg / 2));
  forma.lineTo(c1.x, c1.y);
  forma.lineTo(fim.x, fim.y);
  forma.lineTo(c2.x, c2.y);
  [...dir].reverse().forEach((p) => forma.lineTo(p.x, p.y));
  forma.closePath();
  return forma;
}

function fundoLuz() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const g = c.getContext("2d")!;
  const lin = g.createLinearGradient(0, 0, 512, 512);
  lin.addColorStop(0, "#dfe5ee");
  lin.addColorStop(0.5, "#eef1f6");
  lin.addColorStop(1, "#fafbfd");
  g.fillStyle = lin; g.fillRect(0, 0, 512, 512);
  // faixas diagonais de sol
  g.globalAlpha = 0.55;
  g.filter = "blur(18px)";
  g.fillStyle = "#ffffff";
  g.beginPath(); g.moveTo(0, 210); g.lineTo(512, 40); g.lineTo(512, 140); g.lineTo(0, 330); g.fill();
  g.globalAlpha = 0.35;
  g.beginPath(); g.moveTo(0, 400); g.lineTo(512, 250); g.lineTo(512, 300); g.lineTo(0, 450); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function montarVidro(caixa: HTMLElement, opcoes: { movimento: boolean; ponteiroFino: boolean }): Vidro {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  caixa.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  cena.background = fundoLuz();
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.4, 9.5);

  const sol = new THREE.DirectionalLight(0xffffff, 2.4);
  sol.position.set(-5, 8, 6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.radius = 8;
  sol.shadow.camera.left = -6; sol.shadow.camera.right = 6; sol.shadow.camera.top = 6; sol.shadow.camera.bottom = -6;
  cena.add(sol, new THREE.AmbientLight(0xffffff, 0.5));

  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: 0x1430c8, opacity: 0.16 }));
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = -2.05;
  chao.receiveShadow = true;
  cena.add(chao);

  const pontos = [new THREE.Vector2(-2.3, -1.6), new THREE.Vector2(-0.6, 0.35), new THREE.Vector2(0.25, -0.45), new THREE.Vector2(2.35, 1.75)];
  const forma = contornoSeta(pontos, 0.62, 1.05, 1.55);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 6, curveSegments: 4 });
  geo.center();
  const vidro = new THREE.MeshPhysicalMaterial({
    color: 0x1f4dff,
    metalness: 0,
    roughness: 0.06,
    transmission: 0.78,
    thickness: 0.9,
    ior: 1.5,
    attenuationColor: new THREE.Color(0x0a36ff),
    attenuationDistance: 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.35,
    specularIntensity: 1,
  });
  const seta = new THREE.Mesh(geo, vidro);
  seta.castShadow = true;
  const grupo = new THREE.Group();
  grupo.add(seta);
  grupo.rotation.set(-0.42, -0.46, 0.06);
  cena.add(grupo);

  const base = { x: -0.42, y: -0.46 };
  const alvo = { x: 0, y: 0 };
  const atual = { x: 0, y: 0 };
  let impulso = 0;
  let entrada = opcoes.movimento ? 0 : 1;
  let pausado = false;
  let quadro = 0;
  let visivel = true;
  const relogio = new THREE.Clock();

  const desenhar = () => renderer.render(cena, camera);
  const ajustar = () => {
    const w = caixa.clientWidth, h = caixa.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Mantém a seta inteira em qualquer proporção.
    camera.position.z = w / h < 0.9 ? 14 : w / h < 1.3 ? 12 : 11;
    camera.updateProjectionMatrix();
    desenhar();
  };

  const passo = () => {
    quadro = 0;
    const dt = Math.min(relogio.getDelta(), 0.05);
    const t = relogio.elapsedTime;
    if (entrada < 1) entrada = Math.min(1, entrada + dt / 1.1);
    const e = 1 - Math.pow(1 - entrada, 3);
    atual.x += (alvo.x - atual.x) * 0.06;
    atual.y += (alvo.y - atual.y) * 0.06;
    impulso *= 0.94;
    const flutua = opcoes.movimento ? Math.sin(t * 0.8) * 0.05 : 0;
    grupo.position.y = flutua - (1 - e) * 0.24; // entrada: sobe ~24px
    grupo.rotation.x = base.x + atual.x + (1 - e) * 0.08;
    grupo.rotation.y = base.y + atual.y + impulso + (1 - e) * -0.12;
    sol.position.x = -5 + atual.y * 6 + impulso * 8; // o reflexo acompanha o gesto
    desenhar();
    const parado = entrada >= 1 && Math.abs(impulso) < 0.001 && Math.abs(alvo.x - atual.x) < 0.0005 && Math.abs(alvo.y - atual.y) < 0.0005;
    if (!pausado && visivel && (opcoes.movimento || !parado)) quadro = requestAnimationFrame(passo);
  };
  const rodar = () => { if (!quadro && !pausado && visivel) { relogio.getDelta(); quadro = requestAnimationFrame(passo); } };

  const aoMover = (ev: PointerEvent) => {
    const r = caixa.getBoundingClientRect();
    alvo.y = ((ev.clientX - r.left) / r.width - 0.5) * 0.28;
    alvo.x = ((ev.clientY - r.top) / r.height - 0.5) * 0.16;
    rodar();
  };
  const aoSair = () => { alvo.x = 0; alvo.y = 0; rodar(); };
  if (opcoes.ponteiroFino && opcoes.movimento) {
    caixa.addEventListener("pointermove", aoMover);
    caixa.addEventListener("pointerleave", aoSair);
  }

  const io = new IntersectionObserver(([en]) => { visivel = en.isIntersecting; if (visivel) rodar(); else { cancelAnimationFrame(quadro); quadro = 0; } });
  io.observe(caixa);
  const ro = new ResizeObserver(ajustar);
  ro.observe(caixa);
  ajustar();
  rodar();

  return {
    impulso() { if (!opcoes.movimento) return; impulso += 0.22; rodar(); },
    pausar(p) { pausado = p; if (!p) rodar(); },
    destruir() {
      cancelAnimationFrame(quadro);
      io.disconnect(); ro.disconnect();
      caixa.removeEventListener("pointermove", aoMover);
      caixa.removeEventListener("pointerleave", aoSair);
      geo.dispose(); vidro.dispose(); (cena.background as THREE.Texture).dispose(); cena.environment?.dispose(); pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
