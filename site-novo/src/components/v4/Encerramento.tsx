"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP, registrarV3, QUERO_MOVIMENTO } from "@/components/v3/gsap";
import { Foto } from "@/components/v3/Foto";
import { INSTAGRAM, WHATSAPP } from "@/lib/v3/config";
import { linkWhatsApp } from "@/lib/v3/diagnostico";

registrarV3();

/** Piscina azul de margem a margem e rodapé de uma linha. Sem novo pin. */
export function Encerramento() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(QUERO_MOVIMENTO, () => {
        const raiz = ref.current!;
        const caixa = raiz.querySelector(".g-piscina")!;
        const leve = raiz.querySelector(".g-piscina h2 .leve")!;
        const forte = raiz.querySelector(".g-piscina h2 .forte")!;
        const btn = raiz.querySelector(".g-piscina .g-btn")!;
        const sl = SplitText.create(leve, { type: "lines", mask: "lines" });
        const sf = SplitText.create(forte, { type: "lines", mask: "lines" });

        // Um corte de azul cresce da borda inferior até revelar a piscina.
        gsap.fromTo(caixa, { clipPath: "inset(62% 0% 0% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", ease: "none",
          scrollTrigger: { trigger: caixa, start: "top bottom", end: "top 25%", scrub: 0.5 },
        });
        // A água desliza devagar sob o texto, como a esteira do nadador.
        gsap.fromTo(raiz.querySelector(".g-piscina__img"), { scale: 1.08, xPercent: -2 }, {
          scale: 1, xPercent: 1.5, ease: "none",
          scrollTrigger: { trigger: caixa, start: "top bottom", end: "bottom top", scrub: 0.8 },
        });
        // O texto aparece em dois tempos.
        const tl = gsap.timeline({ scrollTrigger: { trigger: caixa, start: "top 45%", once: true }, defaults: { ease: "power3.out" } });
        tl.from(sl.lines, { yPercent: 105, duration: 0.8 })
          .from(sf.lines, { yPercent: 105, duration: 0.8 }, 0.32)
          .from(btn, { y: 18, autoAlpha: 0, duration: 0.7 }, 0.6);
        return () => { sl.revert(); sf.revert(); };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const zap = linkWhatsApp([]);

  return (
    <section ref={ref} id="contato" className="g-fim" aria-labelledby="g-fim-h2">
      <div className="g-piscina">
        <div className="g-piscina__fundo" aria-hidden="true">
          <Foto nome="piscina" className="g-piscina__img" />
        </div>
        <div className="g-piscina__conteudo">
          <h2 id="g-fim-h2">
            <span className="leve">Menos esforço.</span>
            <span className="forte">Mais resultado.</span>
          </h2>
          <a className="g-btn g-btn--branco" href="#diagnostico">Quero meu diagnóstico gratuito</a>
        </div>
      </div>
      <footer className="g-rodape">
        <a className="v4-marca" href="#topo" aria-label="Growlift, voltar ao início">Growlift</a>
        <nav aria-label="Rodapé">
          <a href="#solucoes">Soluções</a>
          <a href="#diagnostico">Diagnóstico</a>
        </nav>
        <nav aria-label="Redes">
          <a href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a>
          {zap && <a href={zap} target="_blank" rel="noopener" data-numero={WHATSAPP}>WhatsApp</a>}
        </nav>
      </footer>
    </section>
  );
}
