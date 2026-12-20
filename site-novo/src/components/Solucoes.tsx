"use client";

import { useRef, useState } from "react";
import { conversaAtendimento, solucoes } from "@/content/site";
import { ConversaAnimada } from "./ConversaAnimada";
import { telasApoio } from "./TelasSolucoes";
import { cortar, gsap, MIDIA, registrar, ScrollTrigger, subirBloco, subirTitulo, useGSAP } from "@/lib/movimento";

registrar();

/**
 * 04 Soluções. Protagonista: "O seu WhatsApp responde sozinho", com a conversa rodando
 * sobre a lâmina azul (o corte do logo). Depois, em segundo plano e em palavras simples,
 * o que leva a pessoa até a conversa: o site (a base), Google e IA, avaliações, quem sumiu.
 */
export function Solucoes() {
  const ref = useRef<HTMLElement>(null);
  const [ativo, setAtivo] = useState(0);

  useGSAP(
    () => {
      const raiz = ref.current!;
      const lamina = raiz.querySelector<HTMLElement>("[data-lamina]")!;
      const mm = gsap.matchMedia();

      mm.add(MIDIA.movimento, () => {
        raiz.querySelectorAll<HTMLElement>("[data-titulo]").forEach((t) => subirTitulo(t));
        subirBloco(raiz.querySelectorAll("[data-apoio]"), raiz.querySelector("[data-titulo]"));
        gsap.set(raiz.querySelectorAll("[data-faz]"), { visibility: "visible" });
        gsap.from(raiz.querySelectorAll("[data-faz]"), {
          autoAlpha: 0, x: -24, duration: 0.9, stagger: 0.1,
          scrollTrigger: { trigger: raiz.querySelector("[data-lista-faz]"), start: "top 85%", once: true },
        });
        // A lâmina azul abre pelo corte e depois anda devagar (parallax).
        ScrollTrigger.create({ trigger: lamina, start: "top 80%", once: true, onEnter: () => { cortar(lamina, { duration: 1.4 }); } });
        gsap.set(lamina, { visibility: "hidden" });
        gsap.to(lamina, { yPercent: -10, ease: "none", scrollTrigger: { trigger: lamina, start: "top bottom", end: "bottom top", scrub: true } });
      });

      mm.add(MIDIA.computador, () => {
        // Itens de apoio: a coluna fica fixa e o celular troca de tela conforme o item ativo.
        const apoio = raiz.querySelector<HTMLElement>("[data-apoio-pin]")!;
        ScrollTrigger.create({
          trigger: apoio,
          start: "top top+=72",
          end: () => "+=" + innerHeight * 2.2,
          pin: true,
          anticipatePin: 1,
          onUpdate: (s) => setAtivo(Math.min(3, Math.floor(s.progress * 4))),
        });
      });

      mm.add(MIDIA.celular, () => {
        raiz.querySelectorAll<HTMLElement>("[data-mini]").forEach((m) => {
          gsap.set(m, { visibility: "hidden" });
          ScrollTrigger.create({ trigger: m, start: "top 85%", once: true, onEnter: () => { cortar(m); } });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="solucoes" data-tema="claro" aria-labelledby="t-sol" className="border-t border-linha pt-24 lg:pt-40">
      {/* Protagonista */}
      <div className="grade items-center gap-y-16 pb-24 lg:pb-40">
        <div className="col-span-full lg:col-span-6">
          <h2 id="t-sol" data-titulo data-entra className="t-secao">{solucoes.titulo}</h2>
          <p data-apoio data-entra className="mt-7 max-w-[32em] text-[clamp(18px,1.45vw,21px)] text-grafite">{solucoes.apoio}</p>
          <ul data-lista-faz className="mt-10 border-t border-linha">
            {solucoes.faz.map((f) => (
              <li key={f} data-faz data-entra className="flex gap-4 border-b border-linha py-4">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="mt-0.5 flex-none text-azul"><path fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7" /></svg>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative col-span-full flex min-h-[640px] items-center justify-center lg:col-span-6 lg:min-h-[760px]">
          <div
            data-lamina
            data-entra
            aria-hidden="true"
            className="absolute inset-y-0 right-[-20vw] left-[8%] bg-azul [clip-path:polygon(21%_0,100%_0,100%_100%,0_100%)] lg:left-[18%]"
          />
          <figure className="relative z-[1] lg:scale-[1.12]">
            <ConversaAnimada conversa={conversaAtendimento} modo="repetir" />
            <figcaption className="mt-3.5 rounded-full bg-white/95 px-3 py-1 text-center text-sm text-grafite">{conversaAtendimento.legenda}</figcaption>
          </figure>
        </div>
      </div>

      {/* Em segundo plano: o que leva até a conversa */}
      <div data-apoio-pin className="bg-papel lg:flex lg:h-[calc(100svh-72px)] lg:items-center">
        <div className="grade w-full items-center gap-y-10 pb-24 lg:pb-0">
          <div className="col-span-full lg:col-span-7">
            <h3 data-titulo data-entra className="t-frase max-w-[16em]">{solucoes.tituloJunto}</h3>
            <ol className="mt-10 border-t border-linha">
              {solucoes.junto.map((item, i) => {
                const Tela = telasApoio[i];
                return (
                  <li key={item.nome} className={`border-b border-linha py-5 transition-opacity duration-500 ease-corte lg:py-4 ${ativo === i ? "lg:opacity-100" : "lg:opacity-40"}`}>
                    <h4 className="t-item text-[clamp(22px,2vw,30px)]">
                      {item.nome}
                      {item.selo ? <span className="ml-3 inline-block translate-y-[-3px] rounded-full border-[1.5px] border-azul-escuro px-2.5 py-0.5 align-middle text-[13px] font-semibold tracking-normal text-azul-escuro">{item.selo}</span> : null}
                    </h4>
                    <p className="mt-2 max-w-[36em] text-grafite">{item.texto}</p>
                    <div data-mini data-entra className="mt-6 lg:hidden" aria-hidden="true">
                      <div className="cel !w-[260px]"><div className="tela"><Tela /></div></div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="relative col-span-5 col-start-9 hidden justify-self-center lg:block" aria-hidden="true">
            <div className="cel">
              <div className="tela">
                {telasApoio.map((Tela, i) => (
                  <div key={i} className={`absolute inset-0 flex flex-col transition-[opacity,transform] duration-500 ease-corte ${ativo === i ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}>
                    <Tela />
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-4 text-center text-sm text-grafite">Telas de exemplo, com empresas fictícias.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
