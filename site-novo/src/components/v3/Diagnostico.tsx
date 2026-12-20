"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, registrarV3, QUERO_MOVIMENTO } from "./gsap";
import { OPCOES, alternar, linkWhatsApp, resumo, type IdOpcao } from "@/lib/v3/diagnostico";
import { Check, Seta } from "./icones";
import type { Vidro } from "./vidro";

registrarV3();

const CHAVE = "growlift-v3-foco";

function temWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

export function Diagnostico() {
  const ref = useRef<HTMLElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const vidro = useRef<Vidro | null>(null);
  const focoRef = useRef<HTMLElement>(null);
  const [sel, setSel] = useState<IdOpcao[]>([]);
  const [svg, setSvg] = useState(false);
  const primeira = useRef(true);

  // Escolhas preservadas na sessão (o botão da piscina volta para cá com elas).
  useEffect(() => {
    try {
      const salvo = JSON.parse(sessionStorage.getItem(CHAVE) ?? "[]") as IdOpcao[];
      if (Array.isArray(salvo) && salvo.length) setSel(salvo.filter((s) => OPCOES.some((o) => o.id === s))); // eslint-disable-line react-hooks/set-state-in-effect
    } catch { /* sem armazenamento: segue vazio */ }
  }, []);
  useEffect(() => { try { sessionStorage.setItem(CHAVE, JSON.stringify(sel)); } catch { /* ignora */ } }, [sel]);

  // Vidro: só carrega three.js quando a cena está chegando.
  useEffect(() => {
    const el = caixa.current!;
    if (!temWebGL()) { setSvg(true); return; } // eslint-disable-line react-hooks/set-state-in-effect
    let vivo = true;
    const movimento = matchMedia(QUERO_MOVIMENTO).matches;
    const fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      try {
        const { montarVidro } = await import("./vidro");
        if (!vivo) return;
        vidro.current = montarVidro(el, { movimento, ponteiroFino: fino });
      } catch { if (vivo) setSvg(true); }
    }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => { vivo = false; io.disconnect(); vidro.current?.destruir(); vidro.current = null; };
  }, []);

  // Entrada do texto da cena (uma vez).
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(QUERO_MOVIMENTO, () => {
      gsap.from(".v3-diag__texto > *", {
        y: 26, autoAlpha: 0, stagger: 0.07, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: ref.current, start: "top 68%", once: true },
      });
    });
    return () => mm.revert();
  }, { scope: ref });

  // A palavra de foco troca em 220 ms; o vidro reage e repousa.
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    vidro.current?.impulso();
    const el = focoRef.current;
    if (el && matchMedia(QUERO_MOVIMENTO).matches) gsap.fromTo(el, { autoAlpha: 0.2, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out", overwrite: true });
  }, [sel]);

  const texto = resumo(sel);
  const link = linkWhatsApp(sel);

  return (
    <section ref={ref} id="diagnostico" className="v3-diag" aria-labelledby="v3-diag-h2">
      <div className="v3-diag__texto">
        <h2 id="v3-diag-h2" className="v3-h2 v3-diag__titulo">
          <span className="v3-linha">Onde seu negócio</span>
          <span className="v3-linha l2">precisa de ajuda?</span>
        </h2>
        <p className="v3-diag__instrucao" id="v3-diag-instr">Escolha uma ou mais opções.</p>
        <ul className="v3-opcoes" aria-describedby="v3-diag-instr">
          {OPCOES.map((o) => {
            const on = sel.includes(o.id);
            return (
              <li key={o.id}>
                <button type="button" className="v3-opcao" aria-pressed={on} onClick={() => setSel((s) => alternar(s, o.id))}>
                  <span className="ok"><Check /></span>{o.rotulo}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="v3-diag__resumo-m" aria-hidden="true"><small>Seu foco</small><strong>{texto}</strong></div>
        <div className="v3-diag__cta">
          {link ? (
            <a className="v3-btn v3-btn--tinta" href={link} target="_blank" rel="noopener">Pedir diagnóstico gratuito <Seta /></a>
          ) : (
            <span className="v3-diag__nota">Número do WhatsApp a confirmar.</span>
          )}
          <span className="v3-diag__nota">Abre o WhatsApp com a mensagem pronta. Nada é enviado sem você.</span>
        </div>
      </div>
      <div className="v3-diag__vidro" ref={caixa}>
        {svg && <SetaSvg />}
        <p className="v3-diag__foco" aria-live="polite">
          <small>Seu foco</small>
          <strong ref={focoRef}>{texto}</strong>
        </p>
      </div>
    </section>
  );
}

/** Reserva sem WebGL: a mesma seta, desenhada em SVG. */
function SetaSvg() {
  return (
    <svg className="v3-seta-svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="v3g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2945f0" /><stop offset=".55" stopColor="#4f6bff" /><stop offset="1" stopColor="#1530e0" />
        </linearGradient>
      </defs>
      <ellipse cx="300" cy="470" rx="210" ry="26" fill="#1430c8" opacity=".12" />
      <path d="M140 400 250 270l60 55 120-140-34-30 110-30-20 112-32-28-152 176-60-55-75 90z" fill="url(#v3g)" opacity=".92" />
      <path d="M140 400 250 270l60 55 120-140" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" />
    </svg>
  );
}
