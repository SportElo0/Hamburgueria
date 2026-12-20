"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, SplitText, useGSAP, registrarV3, QUERO_MOVIMENTO } from "./gsap";
import { Marca } from "./Marca";
import { Pausa, Tocar } from "./icones";
import { INSTAGRAM, WHATSAPP } from "@/lib/v3/config";
import { linkWhatsApp } from "@/lib/v3/diagnostico";
import type { Agua } from "./agua";

registrarV3();

/** Piscina azul de margem a margem e rodapé de uma linha. Sem novo pin. */
export function Encerramento() {
  const ref = useRef<HTMLElement>(null);
  const piscina = useRef<HTMLDivElement>(null);
  const agua = useRef<Agua | null>(null);
  const [tocando, setTocando] = useState(true);
  const [temAgua, setTemAgua] = useState(false);

  // A água só começa quando a cena está chegando; movimento reduzido mostra um quadro parado.
  useEffect(() => {
    const el = piscina.current!;
    const movimento = matchMedia(QUERO_MOVIMENTO).matches;
    if (!movimento) setTocando(false); // eslint-disable-line react-hooks/set-state-in-effect
    let vivo = true;
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      try {
        const { montarAgua } = await import("./agua");
        if (!vivo) return;
        agua.current = montarAgua(el, movimento);
        if (agua.current) setTemAgua(true);
      } catch { /* fica o degradê em CSS */ }
    }, { rootMargin: "500px 0px" });
    io.observe(el);
    return () => { vivo = false; io.disconnect(); agua.current?.destruir(); agua.current = null; };
  }, []);

  useEffect(() => { agua.current?.pausar(!tocando); }, [tocando]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(QUERO_MOVIMENTO, () => {
        const raiz = ref.current!;
        const caixa = raiz.querySelector(".v3-piscina")!;
        const leve = raiz.querySelector(".v3-piscina h2 .leve")!;
        const forte = raiz.querySelector(".v3-piscina h2 .forte")!;
        const btn = raiz.querySelector(".v3-piscina .v3-btn")!;
        const sl = SplitText.create(leve, { type: "lines", mask: "lines" });
        const sf = SplitText.create(forte, { type: "lines", mask: "lines" });

        // Um corte de azul cresce da borda inferior até revelar a piscina.
        gsap.fromTo(caixa, { clipPath: "inset(62% 0% 0% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", ease: "none",
          scrollTrigger: { trigger: caixa, start: "top bottom", end: "top 25%", scrub: 0.5 },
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
    <section ref={ref} id="contato" className="v3-fim" aria-labelledby="v3-fim-h2">
      <div className="v3-piscina" ref={piscina}>
        <div className="v3-piscina__fundo" aria-hidden="true" />
        <div className="v3-piscina__conteudo">
          <h2 id="v3-fim-h2">
            <span className="leve">Menos esforço.</span>
            <span className="forte">Mais resultado.</span>
          </h2>
          <a className="v3-btn v3-btn--branco" href="#diagnostico">Quero meu diagnóstico gratuito</a>
        </div>
        {temAgua && (
          <button type="button" className="v3-pausa" onClick={() => setTocando((t) => !t)} aria-label={tocando ? "Pausar a água" : "Retomar a água"}>
            {tocando ? <Pausa /> : <Tocar />}
          </button>
        )}
        <p className="v3-pendente v3-pendente--escuro">Nadador: aguardando Higgsfield</p>
      </div>
      <footer className="v3-rodape">
        <Marca icone={false} />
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
