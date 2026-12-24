"use client";

import { useRef } from "react";
import { processo } from "@/content/site";
import { gsap, MIDIA, mostrar, registrar, subirBloco, subirTitulo, useGSAP } from "@/lib/movimento";

registrar();

/**
 * 05 Como funciona (refeito). Fundo azul-noite que entra pelo corte diagonal.
 * Os quatro passos sobem como uma escada (o "lift" do nome): a linha azul se desenha
 * degrau por degrau e acende cada passo. Computador: fixa e com scrub. Celular: linha vertical.
 */
export function Processo() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const raiz = ref.current!;
      const etapas = gsap.utils.toArray<HTMLElement>("[data-etapa]", raiz);
      const mm = gsap.matchMedia();

      mm.add(MIDIA.movimento, () => {
        subirTitulo(raiz.querySelector("h2")!);
        subirBloco(raiz.querySelector("[data-apoio]"), raiz.querySelector("h2"));
        // Transição entre blocos: o azul-noite entra pela diagonal do logo enquanto a página rola.
        gsap.fromTo(raiz, { clipPath: "polygon(0 18%, 100% 0, 100% 100%, 0 100%)" }, {
          clipPath: "polygon(0 0%, 100% 0, 100% 100%, 0 100%)", ease: "none",
          scrollTrigger: { trigger: raiz, start: "top bottom", end: "top 30%", scrub: true },
        });
      });

      mm.add(MIDIA.computador, () => {
        const escada = raiz.querySelector<SVGPathElement>("[data-escada]")!;
        const total = escada.getTotalLength();
        mostrar(etapas);
        gsap.set(escada, { strokeDasharray: total, strokeDashoffset: total });
        gsap.set(etapas, { opacity: 0.22 });
        gsap.set(raiz.querySelectorAll("[data-numero]"), { yPercent: 100 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: raiz, start: "top top", end: "+=160%", pin: raiz.querySelector("[data-pin]"), scrub: 0.5, anticipatePin: 1 },
        });
        tl.to(escada, { strokeDashoffset: 0, duration: 4 }, 0);
        etapas.forEach((e, i) => {
          tl.to(e, { opacity: 1, duration: 0.4 }, i * 1.15)
            .to(e.querySelector("[data-numero]"), { yPercent: 0, duration: 0.5, ease: "power3.out" }, i * 1.15);
        });
        tl.to({}, { duration: 0.6 });
      });

      mm.add(MIDIA.celular, () => {
        mostrar(etapas);
        gsap.fromTo("[data-risco-vertical]", { scaleY: 0 }, {
          scaleY: 1, ease: "none",
          scrollTrigger: { trigger: raiz.querySelector("[data-lista]"), start: "top 75%", end: "bottom 60%", scrub: true },
        });
        etapas.forEach((e) => gsap.from(e, { opacity: 0.2, y: 24, duration: 0.8, scrollTrigger: { trigger: e, start: "top 78%", once: true } }));
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="processo" data-tema="escuro" aria-labelledby="t-proc" className="no-escuro relative bg-noite text-white">
      <div data-pin className="pt-28 pb-24 lg:flex lg:h-svh lg:min-h-[760px] lg:flex-col lg:pt-32 lg:pb-16">
        <div className="grade items-end gap-y-5">
          <h2 id="t-proc" data-entra className="t-secao col-span-full lg:col-span-6">{processo.titulo}</h2>
          <p data-entra data-apoio className="col-span-full max-w-[30em] text-texto-noite lg:col-span-5 lg:col-start-8">{processo.apoio}</p>
        </div>

        <div data-palco className="grade mt-16 lg:mt-auto">
          <div data-lista className="relative col-span-full">
            {/* Celular: linha vertical à esquerda */}
            <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-0.5 bg-linha-noite lg:hidden" />
            <span data-risco-vertical aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-0.5 origin-top bg-azul lg:hidden" />
            {/* Computador: a escada */}
            <svg className="pointer-events-none absolute top-0 left-0 hidden h-[34svh] w-full lg:block" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 300 H100 V200 H200 V100 H300 V0 H400" fill="none" stroke="#24304d" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path data-escada d="M0 300 H100 V200 H200 V100 H300 V0 H400" fill="none" stroke="#0865fe" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            </svg>
            <ol className="grid gap-12 pl-7 lg:grid-cols-4 lg:gap-6 lg:pl-0">
              {processo.etapas.map((e, i) => (
                <li
                  key={e.nome}
                  data-etapa
                  data-entra
                  className="lg:pt-[calc(var(--degrau)*34svh+28px)] lg:pr-6"
                  style={{ "--degrau": (3 - i) / 3 } as React.CSSProperties}
                >
                  <span className="block overflow-hidden">
                    <span data-numero className="block text-[clamp(56px,6vw,104px)] font-semibold leading-[0.9] tracking-[-0.05em] text-azul-claro" aria-hidden="true">{i + 1}</span>
                  </span>
                  <h3 className="mt-4 text-[clamp(26px,2.5vw,40px)] font-semibold leading-none tracking-[-0.04em]">
                    <span className="sr-only">Passo {i + 1}: </span>{e.nome}
                  </h3>
                  <p className="mt-3 max-w-[18em] text-texto-noite">{e.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
