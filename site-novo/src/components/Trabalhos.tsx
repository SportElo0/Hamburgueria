"use client";

import { useRef } from "react";
import { trabalhos } from "@/content/site";
import { SiteConceito } from "./SiteConceito";
import { cortar, gsap, MIDIA, registrar, ScrollTrigger, subirBloco, subirTitulo, useGSAP } from "@/lib/movimento";

registrar();

/**
 * 03 Trabalhos: três projetos conceito com empresas fictícias, telas desenhadas em HTML.
 * Computador: rolagem horizontal fixa, cada quadro abre pelo corte diagonal e a tela
 * de dentro tem um parallax leve. Celular: lista vertical.
 */
export function Trabalhos() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const raiz = ref.current!;
      const quadros = gsap.utils.toArray<HTMLElement>("[data-quadro]", raiz);
      const mm = gsap.matchMedia();

      mm.add(MIDIA.movimento, () => {
        subirTitulo(raiz.querySelector("h2")!);
        subirBloco(raiz.querySelectorAll("[data-apoio]"), raiz.querySelector("h2"));
      });

      mm.add(MIDIA.computador, () => {
        const trilho = raiz.querySelector<HTMLElement>("[data-trilho]")!;
        const vista = trilho.parentElement!;
        const distancia = () => trilho.scrollWidth - vista.clientWidth + parseFloat(getComputedStyle(vista).paddingLeft);
        const horizontal = gsap.to(trilho, {
          x: () => -distancia(),
          ease: "none",
          scrollTrigger: { trigger: raiz, start: "top top", end: () => "+=" + distancia(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
        });
        quadros.forEach((q, i) => {
          gsap.set(q, { visibility: "hidden" });
          ScrollTrigger.create({
            trigger: q,
            ...(i === 0 ? { start: "top 80%" } : { containerAnimation: horizontal, start: "left 85%" }),
            once: true,
            onEnter: () => { cortar(q); },
          });
          // Parallax interno: a tela anda um pouco dentro do quadro enquanto o trilho passa.
          gsap.fromTo(q.querySelector("[data-parallax-interno]"), { xPercent: 4 }, {
            xPercent: -4, ease: "none",
            scrollTrigger: { trigger: q, containerAnimation: horizontal, start: "left right", end: "right left", scrub: true },
          });
        });
      });

      mm.add(MIDIA.celular, () => {
        quadros.forEach((q) => {
          gsap.set(q, { visibility: "hidden" });
          ScrollTrigger.create({ trigger: q, start: "top 85%", once: true, onEnter: () => { cortar(q); } });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="trabalhos" data-tema="claro" aria-labelledby="t-trab" className="overflow-hidden border-t border-linha py-24 lg:flex lg:h-svh lg:min-h-[720px] lg:items-center lg:py-0 lg:pt-16">
      <div className="mx-auto w-full max-w-[1440px] px-[clamp(20px,5vw,80px)]">
        <div data-trilho className="flex flex-col gap-14 lg:flex-row lg:gap-16 lg:will-change-transform">
          <div className="flex flex-col gap-6 lg:w-[min(30vw,440px)] lg:flex-none lg:justify-end lg:pb-24">
            <h2 id="t-trab" data-entra className="t-secao">{trabalhos.titulo}</h2>
            <p data-entra data-apoio className="text-grafite">{trabalhos.apoio}</p>
            <p data-entra data-apoio className="text-sm text-grafite">{trabalhos.aviso}</p>
          </div>
          <ul className="flex flex-col gap-16 lg:flex-row lg:gap-16">
            {trabalhos.projetos.map((p) => (
              <li key={p.marca} className="lg:w-[min(1000px,calc((100svh-300px)*1.6))] lg:flex-none">
                <figure className="border border-linha bg-white p-[clamp(10px,1.2vw,18px)]">
                  <div data-quadro data-entra className="aspect-[16/10] overflow-hidden">
                    <SiteConceito projeto={p} />
                  </div>
                </figure>
                <div className="mt-5 grid gap-x-8 gap-y-2 lg:grid-cols-[1fr_auto]">
                  <h3 className="t-item">{p.marca}</h3>
                  <span className="self-center text-sm font-semibold text-azul-escuro lg:justify-self-end">Projeto conceito, empresa fictícia</span>
                  <p className="max-w-[40em] text-grafite">{p.ramo}. {p.descricao}</p>
                  <span className="text-sm text-grafite lg:col-start-1">{p.feito}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
