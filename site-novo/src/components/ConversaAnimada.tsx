"use client";

import { useRef, useState } from "react";
import type { Conversa } from "@/content/site";
import { gsap, MIDIA, registrar, ScrollTrigger, useGSAP } from "@/lib/movimento";

registrar();

type Props = {
  conversa: Conversa;
  /** "uma-vez": toca ao abrir e para (topo). "repetir": roda em loop enquanto está na tela, com botão de pausa. */
  modo: "uma-vez" | "repetir";
  atraso?: number;
};

/**
 * Conversa de WhatsApp que se escreve sozinha. É o "vídeo" do atendimento feito em HTML:
 * leve, nítido e editável. Leitores de tela recebem a conversa inteira em texto (lista oculta),
 * e com movimento reduzido as mensagens já aparecem prontas.
 */
export function ConversaAnimada({ conversa, modo, atraso = 0 }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const linha = useRef<gsap.core.Timeline | null>(null);
  const [pausado, setPausado] = useState(false);
  const [temMovimento, setTemMovimento] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MIDIA.movimento, () => {
        setTemMovimento(true);
        const el = raiz.current!;
        const msgs = gsap.utils.toArray<HTMLElement>(".msg", el);
        const digCliente = el.querySelector<HTMLElement>(".digitando:not(.eu)")!;
        const digEmpresa = el.querySelector<HTMLElement>(".digitando.eu")!;
        const status = el.querySelector<HTMLElement>("[data-status]")!;

        gsap.set(msgs, { display: "none", autoAlpha: 0, y: 14 });
        const tl = gsap.timeline({ paused: true, delay: atraso, repeat: modo === "repetir" ? -1 : 0, repeatDelay: 0.4 });
        tl.set(msgs, { display: "none", autoAlpha: 0, y: 14 });
        tl.set([digCliente, digEmpresa], { display: "none" });
        conversa.falas.forEach((fala, i) => {
          const empresa = fala.de === "empresa";
          const dig = empresa ? digEmpresa : digCliente;
          tl.set(dig, { display: "flex" }, i === 0 ? "+=0.3" : "+=0.45");
          if (empresa) tl.call(() => { status.textContent = "digitando..."; }, undefined, "<");
          tl.to({}, { duration: empresa ? 1.1 : 0.8 });
          tl.set(dig, { display: "none" });
          if (empresa) tl.call(() => { status.textContent = "online"; });
          tl.set(msgs[i], { display: "block" });
          tl.to(msgs[i], { autoAlpha: 1, y: 0, duration: 0.5 });
        });
        if (modo === "repetir") tl.to(msgs, { autoAlpha: 0, duration: 0.5, delay: 3.2, ease: "power2.in" });
        linha.current = tl;

        // Só toca quando está na tela; fora dela, pausa (economiza bateria no celular).
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top 90%",
          end: "bottom 5%",
          onToggle: (s) => {
            if (modo === "uma-vez") { if (s.isActive && tl.progress() === 0) tl.play(); return; }
            if (s.isActive && !el.dataset.pausadoPeloUsuario) tl.play();
            else tl.pause();
          },
        });
        return () => { st.kill(); tl.kill(); linha.current = null; setTemMovimento(false); };
      });
    },
    { scope: raiz },
  );

  function alternar() {
    const tl = linha.current;
    const el = raiz.current;
    if (!tl || !el) return;
    if (tl.paused()) { tl.play(); delete el.dataset.pausadoPeloUsuario; setPausado(false); }
    else { tl.pause(); el.dataset.pausadoPeloUsuario = "1"; setPausado(true); }
  }

  return (
    <div ref={raiz} className="relative">
      <div className="cel">
        <div className="tela">
          <span className="selo-ex">Exemplo</span>
          <div className="zap-topo">
            <span className="avatar" aria-hidden="true">{conversa.inicial}</span>
            <div>
              <b>{conversa.empresa}</b>
              <small data-status>online</small>
            </div>
          </div>
          <div className="conversa" aria-hidden="true">
            {conversa.falas.map((f, i) => (
              <p key={i} className={f.de === "empresa" ? "msg eu" : "msg"}>
                {f.texto}
                <time>{f.hora}</time>
              </p>
            ))}
            <p className="digitando" style={{ display: "none" }}><i /><i /><i /></p>
            <p className="digitando eu" style={{ display: "none" }}><i /><i /><i /></p>
          </div>
          <div className="zap-base" aria-hidden="true"><span>Mensagem</span><i /></div>
        </div>
      </div>
      <ol className="sr-only" aria-label={`Conversa de exemplo com a ${conversa.empresa}`}>
        {conversa.falas.map((f, i) => (
          <li key={i}>{f.de === "empresa" ? conversa.empresa : "Cliente"}: {f.texto}</li>
        ))}
      </ol>
      {modo === "repetir" && temMovimento ? (
        <button
          type="button"
          onClick={alternar}
          aria-pressed={pausado}
          className="absolute -right-3 bottom-16 z-10 grid size-11 place-items-center rounded-full border border-linha bg-white text-tinta transition-colors duration-300 hover:bg-tinta hover:text-white"
        >
          <span className="sr-only">{pausado ? "Continuar animação" : "Pausar animação"}</span>
          {pausado ? (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
          )}
        </button>
      ) : null}
    </div>
  );
}
