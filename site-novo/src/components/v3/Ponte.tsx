"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, registrarV3, QUERO_MOVIMENTO } from "./gsap";

registrarV3();

/** A frase da marca, uma vez, como passagem entre o hero e o aparelho. Fluxo normal, sem pin. */
export function Ponte() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(QUERO_MOVIMENTO, () => {
        const raiz = ref.current!;
        const a = raiz.querySelector<HTMLElement>(".a")!;
        const b = raiz.querySelector<HTMLElement>(".b")!;
        const sinal = raiz.querySelector(".v3-ponte__sinal");
        const sa = SplitText.create(a, { type: "lines", mask: "lines" });
        const sb = SplitText.create(b, { type: "lines", mask: "lines" });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: raiz, start: "top 78%", end: "bottom 62%", scrub: 0.5 },
          defaults: { ease: "none" },
        });
        tl.from(sa.lines, { yPercent: 100, stagger: 0.12, duration: 0.5 })
          .fromTo(a, { color: "#c3c9d3" }, { color: "#8a93a3", duration: 0.5 }, 0)
          .from(sb.lines, { yPercent: 100, stagger: 0.12, duration: 0.5 }, 0.45)
          .fromTo(b, { color: "#b9c0cc" }, { color: "#10141d", duration: 0.7 }, 0.45)
          .from(sinal, { autoAlpha: 0, x: -24, duration: 0.4 }, 1.05);
        return () => { sa.revert(); sb.revert(); };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="v3-ponte" aria-label="O que a Growlift faz">
      <p className="v3-ponte__frase">
        <span className="a">Seu negócio não precisa de mais ferramentas.</span>
        <span className="b">Precisa de um sistema que faça tudo funcionar <span className="azul">junto.</span></span>
      </p>
      <p className="v3-ponte__sinal" aria-hidden="true"><i />01 / 05 · Seja encontrado</p>
    </section>
  );
}
