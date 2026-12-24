"use client";

// A linguagem de movimento do site num lugar só (ver 02-conceito.md, seção 7).
// Três gestos: subida por máscara (títulos), corte diagonal (blocos e imagens) e
// leitura palavra por palavra (frases). Tudo o resto deriva deles.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let registrado = false;
export function registrar() {
  if (registrado || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: CURVA });
  registrado = true;
}

/** A curva da marca: rápida no começo, firme no fim. */
export const CURVA = "expo.out";

/** Inclinação da barra do "A" do logo: 225 de largura para 402 de altura. */
export const INCLINACAO = 225 / 402;

/** Condições do gsap.matchMedia usadas em todas as seções. */
export const MIDIA = {
  movimento: "(prefers-reduced-motion: no-preference)",
  computador: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  celular: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
} as const;

/** Mostra de uma vez o que estava escondido esperando o movimento. */
export function mostrar(alvos: gsap.TweenTarget) {
  gsap.set(alvos, { visibility: "visible" });
}

/** Gesto 1: cada linha do título sobe de dentro de uma máscara. */
export function subirTitulo(el: HTMLElement, opcoes: { atraso?: number; gatilho?: boolean } = {}) {
  const { atraso = 0, gatilho = true } = opcoes;
  return SplitText.create(el, {
    type: "lines",
    mask: "lines",
    linesClass: "linha",
    autoSplit: true,
    onSplit(self) {
      mostrar(el);
      return gsap.from(self.lines, {
        yPercent: 115,
        duration: 1.15,
        stagger: 0.085,
        delay: atraso,
        scrollTrigger: gatilho ? { trigger: el, start: "top 86%", once: true } : undefined,
      });
    },
  });
}

/** Texto de apoio: sobe 32px e aparece. */
export function subirBloco(alvos: gsap.TweenTarget, gatilho?: Element | null, atraso = 0.1) {
  mostrar(alvos);
  return gsap.from(alvos, {
    y: 32,
    autoAlpha: 0,
    duration: 1,
    stagger: 0.08,
    delay: atraso,
    scrollTrigger: gatilho ? { trigger: gatilho, start: "top 88%", once: true } : undefined,
  });
}

/** Polígono do corte: uma faixa com a inclinação do logo, em pixels. */
export function poligonoCorte(largura: number, altura: number, x: number) {
  const o = Math.round(altura * INCLINACAO);
  return `polygon(${-2 * o}px 0px, ${x + o}px 0px, ${x}px ${altura}px, ${-2 * o}px ${altura}px)`;
}

/** Gesto 2: o bloco abre da esquerda para a direita, cortado na diagonal do logo. */
export function cortar(el: HTMLElement, vars: gsap.TweenVars = {}) {
  const largura = el.offsetWidth;
  const altura = el.offsetHeight;
  const o = Math.round(altura * INCLINACAO);
  mostrar(el);
  return gsap.fromTo(
    el,
    { clipPath: poligonoCorte(largura, altura, -o) },
    { clipPath: poligonoCorte(largura, altura, largura + o), duration: 1.3, ease: "power3.inOut", clearProps: "clipPath", ...vars },
  );
}

/** Gesto 3: as palavras acendem conforme a rolagem. */
export function lerPalavras(el: HTMLElement, gatilho: gsap.DOMTarget, vars: ScrollTrigger.Vars) {
  const split = SplitText.create(el, { type: "words", wordsClass: "palavra" });
  mostrar(el);
  gsap.fromTo(
    split.words,
    { opacity: 0.18 },
    { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: gatilho, scrub: true, ...vars } },
  );
  return split;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
