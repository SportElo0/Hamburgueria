"use client";

import { useRef } from "react";
import { final, links } from "@/content/site";
import { IconeWhatsapp } from "./IconeWhatsapp";
import { cortar, gsap, MIDIA, registrar, ScrollTrigger, subirBloco, subirTitulo, useGSAP } from "@/lib/movimento";

registrar();

/**
 * 06 Chamada final (refeita). Fundo claro; a lâmina azul do logo entra pelo corte e cresce
 * com a rolagem; sobre ela, a conversa que está para começar se escreve: uma mensagem
 * chegando e a resposta na hora. Fecha o tema do site: quem responde primeiro.
 */
export function Final({ titulo = final.titulo }: { titulo?: string }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const raiz = ref.current!;
      const lamina = raiz.querySelector<HTMLElement>("[data-lamina]")!;
      const bolhas = gsap.utils.toArray<HTMLElement>("[data-bolha]", raiz);
      const mm = gsap.matchMedia();
      mm.add(MIDIA.movimento, () => {
        subirTitulo(raiz.querySelector("h2")!);
        subirBloco(raiz.querySelectorAll("[data-apoio]"), raiz.querySelector("h2"), 0.35);
        gsap.set([lamina, ...bolhas], { visibility: "hidden" });
        ScrollTrigger.create({
          trigger: raiz, start: "top 70%", once: true,
          onEnter: () => {
            cortar(lamina, { duration: 1.3 });
            gsap.set(bolhas, { visibility: "visible" });
            gsap.from(bolhas, { autoAlpha: 0, y: 20, scale: 0.96, transformOrigin: "left bottom", duration: 0.7, stagger: 1.1, delay: 0.9 });
          },
        });
        gsap.fromTo(lamina, { xPercent: 6 }, { xPercent: -4, ease: "none", scrollTrigger: { trigger: raiz, start: "top bottom", end: "bottom bottom", scrub: true } });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="conversa" data-tema="claro" aria-labelledby="t-final" className="relative overflow-hidden border-t border-linha">
      <div className="grade relative min-h-[88svh] items-center gap-y-14 py-28 lg:py-40">
        <div className="relative z-[2] col-span-full lg:col-span-7">
          <h2 id="t-final" data-entra className="t-mega">{titulo}</h2>
          <p data-apoio data-entra className="mt-8 text-[clamp(18px,1.45vw,21px)] text-grafite">{final.apoio}</p>
          <div data-apoio data-entra className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-azul" href={links.agenda} target="_blank" rel="noopener">
              {final.ctaPrincipal}<span className="sr-only"> (abre a agenda em outra aba)</span>
            </a>
            <a className="btn btn-linha" href={links.whatsapp} target="_blank" rel="noopener">
              <IconeWhatsapp />{final.ctaWhatsapp}
            </a>
          </div>
        </div>

        <div className="relative col-span-full min-h-[340px] lg:col-span-5 lg:min-h-[520px]" aria-hidden="true">
          <div data-lamina data-entra className="absolute inset-y-[-8%] right-[-30vw] left-[-6%] bg-azul [clip-path:polygon(28%_0,100%_0,100%_100%,0_100%)]" />
          <div className="relative flex h-full flex-col justify-center gap-3 py-10 pl-[22%] pr-2 lg:pl-[30%]">
            <p data-bolha data-entra className="max-w-[20em] self-start rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-[15px] shadow-[0_1px_0_rgba(10,22,51,.08)]">{final.cena[0].texto}</p>
            <p data-bolha data-entra className="max-w-[20em] self-end rounded-2xl rounded-br-sm bg-zap px-4 py-3 text-[15px]">{final.cena[1].texto}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
