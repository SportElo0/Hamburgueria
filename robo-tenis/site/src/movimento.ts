import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { movimentoReduzido } from "./componentes";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const EASE_SAIDA = "expo.out";
export const EASE_TROCA = "power2.inOut";

let lenis: Lenis | null = null;

/** Rolagem suave só em computador com mouse e sem pedido de movimento reduzido. */
export function iniciarRolagem() {
  const fino = window.matchMedia("(pointer: fine)").matches;
  if (!fino || movimentoReduzido() || lenis) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** Leva até uma âncora usando a rolagem suave quando ela existe. */
export function irPara(alvo: string) {
  const el = document.querySelector(alvo);
  if (!el) return;
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -8, duration: 1.4 });
  else el.scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
}

/** Títulos: cada linha sobe de dentro da própria máscara, uma vez. O texto já está no HTML. */
export function revelarTitulos(escopo: Element) {
  if (movimentoReduzido()) return;
  escopo.querySelectorAll<HTMLElement>("[data-revela]").forEach((t) => {
    const linhas = t.querySelectorAll(".linha-dentro");
    const alvo = linhas.length ? linhas : [t];
    gsap.from(alvo, {
      yPercent: 105,
      opacity: 0,
      duration: 0.9,
      ease: EASE_SAIDA,
      stagger: 0.07,
      scrollTrigger: { trigger: t, start: "top 86%", once: true },
    });
  });
  escopo.querySelectorAll<HTMLElement>("[data-surge]").forEach((t) => {
    gsap.from(t, {
      y: 24,
      opacity: 0,
      duration: 0.8,
      ease: EASE_SAIDA,
      scrollTrigger: { trigger: t, start: "top 90%", once: true },
    });
  });
}

/** Números contam uma vez quando aparecem. */
export function contar(el: HTMLElement, ate: number) {
  if (movimentoReduzido()) {
    el.textContent = String(ate);
    return;
  }
  const obj = { v: 0 };
  gsap.to(obj, {
    v: ate,
    duration: 1.2,
    ease: "power3.out",
    onUpdate: () => (el.textContent = String(Math.round(obj.v))),
    scrollTrigger: { trigger: el, start: "top 85%", once: true },
  });
}

type ApiTraj = { current: { progresso: (p: number) => void } | null };

/** O trecho do rali acompanha a seção: a bola fica sempre perto do meio da tela. */
export function ligarSegmento(secao: Element, traj: ApiTraj, opcoes: { inicio?: string; fim?: string } = {}) {
  if (movimentoReduzido()) {
    traj.current?.progresso(1);
    return;
  }
  ScrollTrigger.create({
    trigger: secao,
    start: opcoes.inicio ?? "top 60%",
    end: opcoes.fim ?? "bottom 60%",
    scrub: 0.6,
    onUpdate: (s) => traj.current?.progresso(s.progress),
    onRefresh: (s) => traj.current?.progresso(s.progress),
  });
}

/** Troca de piso: a marca do quique se abre e revela a foto do novo piso. */
export function revelarPiso(secao: Element, camada: Element | null, x = 50) {
  if (!camada || movimentoReduzido()) return;
  gsap.fromTo(
    camada,
    { clipPath: `circle(0% at ${x}% 0%)` },
    {
      clipPath: `circle(150% at ${x}% 0%)`,
      ease: "none",
      scrollTrigger: { trigger: secao, start: "top 95%", end: "top 5%", scrub: 0.4 },
    },
  );
}
