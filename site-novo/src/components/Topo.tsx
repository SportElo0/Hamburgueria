"use client";

import { useRef } from "react";
import { conversaTopo, hero, links } from "@/content/site";
import { ConversaAnimada } from "./ConversaAnimada";
import { CURVA, gsap, MIDIA, registrar, subirBloco, subirTitulo, useGSAP } from "@/lib/movimento";

registrar();

/** 01 Topo: mantido como o Lucas aprovou. Título-tese + celular com a conversa acontecendo. */
export function Topo() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MIDIA.movimento, () => {
        subirTitulo(ref.current!.querySelector("h1")!, { atraso: 0.15, gatilho: false });
        subirBloco(ref.current!.querySelectorAll("[data-apoio]"), null, 0.55);
        gsap.set("[data-cel]", { visibility: "visible" });
        gsap.from("[data-cel]", { y: 60, autoAlpha: 0, duration: 1.2, delay: 0.7, ease: CURVA });
        // Parallax sutil: o celular sobe um pouco mais devagar que a página.
        gsap.to("[data-cel-parallax]", {
          yPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-tema="claro" aria-labelledby="t-topo" className="relative pt-28 pb-20 lg:min-h-svh lg:pt-[148px] lg:pb-24">
      <div className="grade gap-y-10">
        <h1 id="t-topo" data-entra className="t-mega col-span-full lg:col-span-10 lg:row-start-1 relative z-[2]">
          {hero.titulo}
        </h1>
        <div className="col-span-full lg:col-span-5 lg:row-start-2">
          <p data-entra data-apoio className="max-w-[34em] text-[clamp(18px,1.45vw,21px)] text-grafite">{hero.apoio}</p>
          <div data-entra data-apoio className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-azul" href={links.agenda} target="_blank" rel="noopener">
              {hero.ctaPrincipal}<span className="sr-only"> (abre a agenda em outra aba)</span>
            </a>
            <a className="btn btn-linha" href="#solucoes">{hero.ctaSecundario}</a>
          </div>
        </div>
        <figure data-cel-parallax className="col-span-full mt-4 justify-self-start lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:row-start-1 lg:mt-2 lg:justify-self-end">
          <div data-cel data-entra>
            <ConversaAnimada conversa={conversaTopo} modo="uma-vez" atraso={1.6} />
          </div>
          <figcaption className="mt-3.5 text-sm text-grafite">{conversaTopo.legenda}</figcaption>
        </figure>
      </div>
    </section>
  );
}
