"use client";

import { useEffect } from "react";
import type { Cena, Rect } from "./cena/cena";
import type { LinhaPintada } from "./cena/texturas";
import { LOJAS_RUA } from "@/lib/v5/conteudo";
import { estadoRua, limitar, suave, TELAS_RUA, trecho } from "@/lib/v5/roteiro";

/*
  Liga a página à cena 3D. Sem WebGL, sem JavaScript ou com movimento reduzido, nada daqui roda
  e a página fica na versão em blocos, com todo o conteúdo.
*/

const TELAS_ABRE = 1.35;
const TELAS_FECHA = 1.25;

/** Mede as linhas do título em HTML para pintar a porta exatamente no mesmo lugar. */
function medirLinhas(el: HTMLElement, porta: Rect, palco: DOMRect): LinhaPintada[] {
  const ctx = document.createElement("canvas").getContext("2d");
  return [...el.querySelectorAll<HTMLElement>("[data-linha]")].map((s) => {
    const r = s.getBoundingClientRect();
    const corpo = parseFloat(getComputedStyle(s).fontSize);
    let base = r.top + r.height / 2 + corpo * 0.34;
    if (ctx) {
      ctx.font = `800 ${corpo}px Porta`;
      const m = ctx.measureText("H");
      const alto = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
      base = r.top + (r.height - alto) / 2 + m.fontBoundingBoxAscent;
    }
    return { texto: s.textContent ?? "", x: r.left - palco.left - porta.left, y: base - palco.top - porta.top, tamanho: corpo };
  });
}

export function Motor() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let vivo = true;
    let limpar = () => {};

    const iniciar = async () => {
      const raiz = document.querySelector<HTMLElement>(".v5");
      const abre = document.querySelector<HTMLElement>("[data-abre]");
      const rua = document.querySelector<HTMLElement>("[data-rua]");
      const fecha = document.querySelector<HTMLElement>("[data-fecha]");
      if (!raiz || !abre || !rua || !fecha) return;
      const [{ Cena }] = await Promise.all([import("./cena/cena"), document.fonts.load("800 40px Porta", "Fechado")]);
      if (!vivo) return;

      const canvas = document.createElement("canvas");
      canvas.className = "v5-canvas";
      canvas.setAttribute("aria-hidden", "true");
      let cena: Cena;
      try {
        cena = new Cena(canvas);
      } catch {
        return; // sem WebGL: fica a versão em blocos
      }
      // A altura da página muda ao ligar a cena: guarda onde a pessoa já estava lendo.
      const marcos = [abre, rua, ...raiz.querySelectorAll<HTMLElement>(".etapas, .quem, .perguntas"), fecha];
      const lendo = window.scrollY > 40 ? marcos.filter((m) => m.getBoundingClientRect().top <= 1).pop() : undefined;
      const jaLeu = lendo && ![abre, rua, fecha].includes(lendo) ? -lendo.getBoundingClientRect().top : 0;
      raiz.classList.add("viva");

      const palcoAbre = abre.querySelector<HTMLElement>("[data-palco]")!;
      const palcoRua = rua.querySelector<HTMLElement>("[data-palco]")!;
      const palcoFecha = fecha.querySelector<HTMLElement>("[data-palco]")!;
      const colados = abre.querySelector<HTMLElement>("[data-colado]")!;
      const coladosFim = fecha.querySelector<HTMLElement>("[data-colado]")!;
      const paineis = [...rua.querySelectorAll<HTMLElement>("[data-vitrine]")];
      const passos = paineis.map((p) =>
        [...p.querySelectorAll<HTMLElement>("[data-em]")].map((el) => ({ el, em: Number(el.dataset.em) })),
      );
      const digitar = paineis.map((p) => p.querySelector<HTMLElement>("[data-digitar]"));
      const textos = digitar.map((d) => d?.dataset.digitar ?? "");
      const manha = rua.querySelector<HTMLElement>("[data-manha]")!;
      const linhasManha = [...manha.querySelectorAll<HTMLElement>("[data-em]")];

      let h = 1;
      let w = 1;
      let luz = 0;
      const nascido = performance.now();
      const olhar = { x: 0, y: 0 };
      const alvoOlhar = { x: 0, y: 0 };
      const s = { abre: -1, rua: -1, fecha: -1 };
      let sujo = true;
      let onde = "";
      let antiga = "";
      let raf = 0;
      let antes = performance.now();
      // Média do tempo entre quadros seguidos; se passar de 45 ms, a cena corta qualidade.
      let seguidos = 0;
      let gasto = 0;
      let podeAliviar = true;

      const medir = () => {
        const r = palcoRua.getBoundingClientRect();
        w = Math.round(r.width);
        h = Math.round(r.height);
        raiz.toggleAttribute("data-baixa", w <= 860 && h <= 720);
        cena.medir(w, h);
        const porta = cena.retanguloCapa();
        for (const p of [palcoAbre, palcoFecha]) {
          p.style.setProperty("--porta-x", `${porta.left}px`);
          p.style.setProperty("--porta-y", `${porta.top}px`);
          p.style.setProperty("--porta-l", `${porta.width}px`);
          p.style.setProperty("--porta-a", `${porta.height}px`);
        }
        colados.style.transform = "none";
        coladosFim.style.transform = "none";
        cena.pintarCapa("abre", medirLinhas(colados, porta, palcoAbre.getBoundingClientRect()), porta, 11);
        cena.pintarCapa("fecha", medirLinhas(coladosFim, porta, palcoFecha.getBoundingClientRect()), porta, 23);
        sujo = true;
      };

      const por = (palco: HTMLElement, nome: string) => {
        if (onde === nome) return;
        onde = nome;
        palco.appendChild(canvas);
        sujo = true;
      };

      const quadro = (agora: number) => {
        raf = requestAnimationFrame(quadro);
        const passou = agora - antes;
        const dt = Math.min(0.1, passou / 1000);
        antes = agora;
        const y = window.scrollY;
        const tA = abre.offsetTop;
        const tR = rua.offsetTop;
        const tF = fecha.offsetTop;
        const alvo = {
          abre: limitar((y - tA) / h, 0, TELAS_ABRE),
          rua: limitar((y - tR) / h, 0, TELAS_RUA),
          fecha: limitar((y - tF) / h, 0, TELAS_FECHA),
        };
        const naAbre = y < tA + TELAS_ABRE * h + h * 0.5;
        const naRua = y > tR - h * 1.02 && y < tR + rua.offsetHeight + 10;
        const naFecha = y > tF - h * 1.02;

        const chave = naFecha ? "fecha" : naRua ? "rua" : naAbre ? "abre" : "";
        // Aproximação suave: a porta tem peso. Saltos longos (âncoras) vão direto.
        let mexeu = chave !== antiga;
        antiga = chave;
        for (const k of ["abre", "rua", "fecha"] as const) {
          const d = alvo[k] - s[k];
          if (s[k] < 0 || Math.abs(d) > 1.6 || k !== chave) {
            if (s[k] !== alvo[k]) mexeu = true;
            s[k] = alvo[k];
          } else if (Math.abs(d) > 0.0004) {
            s[k] += d * (1 - Math.exp(-dt * 11));
            mexeu = true;
          }
        }
        const dx = alvoOlhar.x - olhar.x;
        const dy = alvoOlhar.y - olhar.y;
        if (Math.abs(dx) + Math.abs(dy) > 0.002) {
          olhar.x += dx * (1 - Math.exp(-dt * 4));
          olhar.y += dy * (1 - Math.exp(-dt * 4));
          mexeu = mexeu || chave === "abre";
        }
        // A luz de dentro acende com um tremido de lâmpada fria.
        if (luz < 1) {
          const t = (agora - nascido) / 1000;
          luz = t < 0.5 ? 0 : t < 0.58 ? 0.8 : t < 0.72 ? 0.1 : t < 0.8 ? 0.9 : t < 0.95 ? 0.25 : 1;
          mexeu = true;
        }
        if (chave !== "abre") {
          colados.style.visibility = "hidden";
          palcoAbre.style.setProperty("--asfalto", "0");
        }
        if (!chave || !(mexeu || sujo)) {
          seguidos = gasto = 0;
          return;
        }
        if (podeAliviar && seguidos++ > 0) gasto += Math.min(passou, 250);
        if (seguidos > 45) {
          if (gasto / (seguidos - 1) > 45) podeAliviar = cena.aliviar();
          seguidos = gasto = 0;
        }
        sujo = false;

        if (chave === "abre") {
          por(palcoAbre, "abre");
          const sobe = suave(s.abre / (TELAS_ABRE * 0.74));
          // A câmera só avança com a porta quase toda em cima, para o papel colado não descolar dela.
          const entra = trecho(s.abre, TELAS_ABRE * 0.64, TELAS_ABRE * 0.99);
          const fora = s.abre >= TELAS_ABRE - 0.002;
          canvas.style.visibility = fora ? "hidden" : "visible";
          colados.style.visibility = sobe > 0.98 ? "hidden" : "visible";
          colados.style.transform = `translate3d(${(-olhar.x * h) / 60}px, ${-cena.subidaPx(sobe) + (olhar.y * h) / 90}px, 0)`;
          palcoAbre.style.setProperty("--asfalto", entra > 0.35 ? "0" : "1");
          if (!fora) cena.quadroCapa("abre", sobe, entra, luz, olhar);
        } else if (chave === "rua") {
          por(palcoRua, "rua");
          canvas.style.visibility = "visible";
          const e = estadoRua(s.rua);
          const pos = cena.quadroRua(e);
          pos.forEach((p, i) => {
            const el = paineis[i];
            el.style.visibility = p.visivel ? "visible" : "hidden";
            if (p.visivel) el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) scale(${p.escala.toFixed(4)})`;
            passos[i].forEach((x) => x.el.classList.toggle("on", e.demos[i] >= x.em));
            const d = digitar[i];
            if (d) d.textContent = textos[i].slice(0, Math.round(limitar(e.demos[i] / 0.3) * textos[i].length)) || "\u200b";
          });
          palcoRua.style.setProperty("--manha", e.manha.toFixed(3));
          rua.style.setProperty("--sob", e.dentro > 0.9 ? LOJAS_RUA[e.atual].luz : "#14182a");
          manha.style.visibility = e.longe > 0.3 ? "visible" : "hidden";
          linhasManha.forEach((l) => l.classList.toggle("on", e.longe >= Number(l.dataset.em)));
        } else {
          por(palcoFecha, "fecha");
          canvas.style.visibility = "visible";
          // Primeiro a câmera recua, depois a porta desce.
          const desce = suave((s.fecha - 0.32) / (TELAS_FECHA * 0.9 - 0.32));
          const sai = 1 - trecho(s.fecha, 0, 0.44);
          coladosFim.style.transform = `translate3d(0, ${-cena.subidaPx(1 - desce)}px, 0)`;
          palcoFecha.style.setProperty("--asfalto", sai < 0.6 ? "1" : "0");
          coladosFim.style.visibility = desce < 0.07 ? "hidden" : "visible";
          cena.quadroCapa("fecha", 1 - desce, sai, 1, { x: 0, y: 0 });
        }
      };

      const ponteiro = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        alvoOlhar.x = (e.clientX / window.innerWidth) * 2 - 1;
        alvoOlhar.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      // Segurar a porta e puxar para cima: com o mouse, arrasta a rolagem. No toque, o gesto já é esse.
      let mao: { y: number; topo: number } | null = null;
      const pegar = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("a, button, p")) return;
        mao = { y: e.clientY, topo: window.scrollY };
        colados.setPointerCapture(e.pointerId);
        colados.dataset.puxando = "1";
      };
      const puxar = (e: PointerEvent) => {
        if (mao) window.scrollTo(0, Math.max(0, mao.topo + (mao.y - e.clientY) * 1.5));
      };
      const largar = () => {
        mao = null;
        delete colados.dataset.puxando;
      };
      colados.addEventListener("pointerdown", pegar);
      colados.addEventListener("pointermove", puxar);
      colados.addEventListener("pointerup", largar);
      colados.addEventListener("pointercancel", largar);

      let espera = 0;
      const redimensionar = new ResizeObserver(() => {
        window.clearTimeout(espera);
        espera = window.setTimeout(medir, 120);
      });

      medir();
      redimensionar.observe(palcoRua);
      window.addEventListener("pointermove", ponteiro, { passive: true });
      raf = requestAnimationFrame(quadro);
      raiz.dataset.pronto = "1";
      // Endereço com âncora: a altura da página mudou, então refaz o salto.
      const ancora = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
      if (ancora && !lendo) ancora.scrollIntoView();
      else if (lendo) window.scrollTo(0, lendo.offsetTop + jaLeu);

      const perdeu = (e: Event) => {
        e.preventDefault();
        limpar();
      };
      canvas.addEventListener("webglcontextlost", perdeu);

      limpar = () => {
        cancelAnimationFrame(raf);
        redimensionar.disconnect();
        window.clearTimeout(espera);
        window.removeEventListener("pointermove", ponteiro);
        colados.removeEventListener("pointerdown", pegar);
        colados.removeEventListener("pointermove", puxar);
        colados.removeEventListener("pointerup", largar);
        colados.removeEventListener("pointercancel", largar);
        canvas.removeEventListener("webglcontextlost", perdeu);
        raiz.classList.remove("viva");
        delete raiz.dataset.pronto;
        delete raiz.dataset.baixa;
        [...paineis, colados, coladosFim, manha, palcoAbre, palcoRua, palcoFecha, rua].forEach((el) => el.removeAttribute("style"));
        digitar.forEach((d, i) => d && (d.textContent = textos[i]));
        canvas.remove();
        cena.destruir();
        limpar = () => {};
      };
    };

    void iniciar();
    return () => {
      vivo = false;
      limpar();
    };
  }, []);

  return null;
}
