"use client";

import { useRef } from "react";
import { posicao } from "@/content/site";
import { gsap, MIDIA, registrar, SplitText, cortar, lerPalavras, mostrar, useGSAP } from "@/lib/movimento";

registrar();

/**
 * 02 Posicionamento (refeito). Fundo claro, a frase lida palavra por palavra e, ao lado,
 * o caminho do cliente desenhado com a diagonal do logo: Google, IA, WhatsApp.
 * No computador a seção fica fixa enquanto a linha se desenha; no celular, tudo em coluna.
 */
export function Posicao() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const raiz = ref.current!;
      const frase = raiz.querySelector<HTMLElement>("[data-frase]")!;
      const fecho = raiz.querySelector<HTMLElement>("[data-fecho]")!;
      const cenas = gsap.utils.toArray<HTMLElement>("[data-cena]", raiz);
      const risco = raiz.querySelector<SVGPathElement>("[data-risco]")!;
      const mm = gsap.matchMedia();

      mm.add(MIDIA.computador, () => {
        const palavras = SplitText.create(frase, { type: "words" });
        const linhas = SplitText.create(fecho, { type: "lines", mask: "lines" });
        mostrar([frase, fecho, ...cenas]);
        const comprimento = risco.getTotalLength();
        gsap.set(risco, { strokeDasharray: comprimento, strokeDashoffset: comprimento });
        gsap.set(palavras.words, { opacity: 0.16 });
        gsap.set(linhas.lines, { yPercent: 115 });
        gsap.set(cenas, { autoAlpha: 0, y: 24 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: raiz, start: "top top", end: "+=180%", pin: true, scrub: 0.5, anticipatePin: 1 },
        });
        tl.to(palavras.words, { opacity: 1, stagger: 0.06, duration: 0.3 }, 0)
          .to(risco, { strokeDashoffset: 0, duration: 1.6 }, 0.05);
        cenas.forEach((c, i) => tl.to(c, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.1 + i * 0.55));
        tl.to(linhas.lines, { yPercent: 0, duration: 0.35, stagger: 0.08, ease: "power3.out" }, 1.55).to({}, { duration: 0.3 });
      });

      mm.add(MIDIA.celular, () => {
        lerPalavras(frase, frase, { start: "top 80%", end: "bottom 45%" });
        mostrar(fecho);
        gsap.from(fecho, { y: 32, autoAlpha: 0, duration: 1, scrollTrigger: { trigger: fecho, start: "top 88%", once: true } });
        cenas.forEach((c) => {
          gsap.set(c, { visibility: "hidden" });
          gsap.timeline({ scrollTrigger: { trigger: c, start: "top 85%", once: true } }).add(() => { cortar(c); });
        });
      });
    },
    { scope: ref },
  );

  const [google, ia, zap] = posicao.paradas;

  return (
    <section ref={ref} data-tema="claro" aria-labelledby="t-posicao" className="relative overflow-hidden border-t border-linha py-24 lg:flex lg:h-svh lg:min-h-[720px] lg:items-center lg:py-0">
      <div className="grade w-full items-center gap-y-14">
        <div className="col-span-full lg:col-span-7">
          <h2 id="t-posicao" className="sr-only">O caminho do seu cliente</h2>
          <p data-frase data-entra className="t-frase">{posicao.frase}</p>
          <p data-fecho data-entra className="t-frase mt-8 text-azul-escuro lg:mt-12">{posicao.fecho}</p>
        </div>

        {/* O caminho: a linha tem a inclinação da barra do "A" do logo. */}
        <div className="relative col-span-full lg:col-span-5 lg:h-[min(640px,72svh)]" aria-label="O caminho do cliente, com telas de exemplo" role="group">
          <svg className="pointer-events-none absolute inset-0 hidden size-full lg:block" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true">
            <path d="M110 60 L215 300 L110 540" data-risco fill="none" stroke="#0865fe" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="relative flex flex-col gap-6 lg:block lg:h-full">
            <figure data-cena data-entra className="lg:absolute lg:top-[2%] lg:left-0 lg:w-[78%]">
              <figcaption className="mb-2 text-sm font-medium text-grafite">Pesquisa no {google.onde}</figcaption>
              <div className="flex items-center gap-3 rounded-full border border-linha bg-white px-5 py-3.5 text-[15px]">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="flex-none text-grafite"><path fill="currentColor" d="M10 2a8 8 0 1 0 4.9 14.3l5.4 5.4 1.4-1.4-5.4-5.4A8 8 0 0 0 10 2zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12z" /></svg>
                <span>{google.cena}</span>
              </div>
            </figure>
            <figure data-cena data-entra className="lg:absolute lg:top-[37%] lg:right-0 lg:w-[72%]">
              <figcaption className="mb-2 text-sm font-medium text-grafite">Pergunta para uma {ia.onde}</figcaption>
              <div className="rounded-2xl bg-[#e8f0ff] p-5 text-[15px] leading-snug">
                <span className="mb-1.5 block text-xs font-semibold text-azul-escuro">Resposta de IA (exemplo)</span>
                {ia.cena}
              </div>
            </figure>
            <figure data-cena data-entra className="lg:absolute lg:bottom-[4%] lg:left-0 lg:w-[66%]">
              <figcaption className="mb-2 text-sm font-medium text-grafite">Decide no {zap.onde}</figcaption>
              <p className="w-fit rounded-2xl bg-zap px-4 py-2.5 text-[15px]">
                {zap.cena}
                <time className="ml-3 text-[11px] text-[#5d6577]">21:47</time>
              </p>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
