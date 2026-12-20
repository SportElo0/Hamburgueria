"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, registrarV3, QUERO_MOVIMENTO } from "./gsap";
import { Seta } from "./icones";

registrarV3();

/** Momento em que a página começou: se a fonte demorar mais que isso, a entrada é dispensada. */
const LIMITE_ENTRADA_MS = 850;

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const raiz = ref.current!;
      raiz.classList.add("is-js");
      const mm = gsap.matchMedia();

      mm.add(QUERO_MOVIMENTO, () => {
        const linhas = gsap.utils.toArray<HTMLElement>(".v3-hero__titulo .v3-linha", raiz);
        const apoio = raiz.querySelector(".v3-hero__apoio");
        const cta = raiz.querySelector(".v3-hero__cta");
        let splits: SplitText[] = [];
        let entrada: gsap.core.Timeline | null = null;
        let cancelado = false;

        const comecar = () => {
          if (cancelado) return;
          if (performance.now() > LIMITE_ENTRADA_MS + 600) return; // carregou tarde: mostra pronto
          splits = linhas.map((l) => SplitText.create(l, { type: "lines", mask: "lines", linesClass: "v3-sl" }));
          entrada = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.72 } });
          splits.forEach((s, i) => entrada!.from(s.lines, { yPercent: 105, stagger: 0.09 }, i * 0.09));
          entrada.from([apoio, cta], { y: 22, autoAlpha: 0, stagger: 0.09, duration: 0.7 }, 0.18);
        };
        const pronto = document.fonts?.ready ?? Promise.resolve();
        const tempo = new Promise((r) => setTimeout(r, LIMITE_ENTRADA_MS));
        Promise.race([pronto, tempo]).then(comecar);

        // No primeiro scroll a foto assenta (1,035 → 1) e sobe até 4%.
        const cena = raiz.querySelector(".v3-hero__cena");
        const assentar = gsap.fromTo(cena, { scale: 1.035, yPercent: 0 }, {
          scale: 1, yPercent: 4, ease: "none",
          scrollTrigger: { trigger: raiz, start: "top top", end: "bottom top", scrub: 0.6 },
        });

        return () => {
          cancelado = true;
          entrada?.kill();
          splits.forEach((s) => s.revert());
          assentar.scrollTrigger?.kill();
          assentar.kill();
        };
      });

      // Fontes prontas mudam alturas: recalcula os gatilhos uma vez.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="topo" className="v3-hero" aria-labelledby="v3-h1">
      <div className="v3-hero__cena" aria-hidden="true">
        <div className="v3-hero__parede" />
        <div className="v3-hero__sombras" />
        <div className="v3-hero__janela" />
      </div>
      <div className="v3-hero__texto">
        <h1 id="v3-h1" className="v3-display v3-hero__titulo">
          <span className="v3-linha l1" data-entrada>Mais clientes.</span>
          <span className="v3-linha l2" data-entrada>Menos trabalho.</span>
        </h1>
        <p className="v3-hero__apoio" data-entrada>Tecnologia e estratégia conectadas para fazer seu negócio crescer.</p>
        <div className="v3-hero__cta" data-entrada>
          <a className="v3-btn v3-btn--azul" href="#diagnostico">Diagnóstico gratuito <Seta /></a>
        </div>
      </div>
      <p className="v3-pendente">Foto do escritório: aguardando Higgsfield</p>
    </section>
  );
}
