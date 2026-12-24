"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, registrarV3, QUERO_MOVIMENTO } from "@/components/v3/gsap";
import { OPCOES, alternar, linkWhatsApp, mensagem, resumo, type IdOpcao } from "@/lib/v3/diagnostico";
import { Check, Seta } from "./icones";
import type { Vidro } from "@/components/v3/vidro";

registrarV3();

const CHAVE = "growlift-g-foco";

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
  const [copiado, setCopiado] = useState(false);
  const primeira = useRef(true);

  // Escolhas preservadas na sessão (o botão da piscina volta para cá com elas).
  useEffect(() => {
    try {
      const salvo = JSON.parse(sessionStorage.getItem(CHAVE) ?? "[]") as IdOpcao[];
      if (Array.isArray(salvo) && salvo.length) setSel(salvo.filter((s) => OPCOES.some((o) => o.id === s))); // eslint-disable-line react-hooks/set-state-in-effect
    } catch { /* sem armazenamento: segue vazio */ }
  }, []);
  useEffect(() => { setCopiado(false); try { sessionStorage.setItem(CHAVE, JSON.stringify(sel)); } catch { /* ignora */ } }, [sel]); // eslint-disable-line react-hooks/set-state-in-effect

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
        const { montarVidro } = await import("@/components/v3/vidro");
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
      gsap.from(".g-diag__texto > *", {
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
    <section ref={ref} id="diagnostico" className="g-diag" aria-labelledby="g-diag-h2">
      <div className="g-diag__texto">
        <h2 id="g-diag-h2" className="g-h2 g-diag__titulo">
          <span className="g-linha">Onde seu negócio</span>
          <span className="g-linha l2">precisa de ajuda?</span>
        </h2>
        <p className="g-diag__instrucao" id="g-diag-instr">Escolha uma ou mais opções.</p>
        <ul className="g-opcoes" aria-describedby="g-diag-instr">
          {OPCOES.map((o) => {
            const on = sel.includes(o.id);
            return (
              <li key={o.id}>
                <button type="button" className="g-opcao" aria-pressed={on} onClick={() => setSel((s) => alternar(s, o.id))}>
                  <span className="ok"><Check /></span>{o.rotulo}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="g-diag__resumo-m" aria-hidden="true"><small>Seu foco</small><strong>{texto}</strong></div>
        <div className="g-diag__cta">
          {link ? (
            <a className="g-btn g-btn--tinta" href={link} target="_blank" rel="noopener">
              Pedir diagnóstico gratuito <Seta />
            </a>
          ) : null}
          <button
            type="button"
            className="g-diag__copiar"
            data-feito={copiado ? "1" : undefined}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(mensagem(sel));
                setCopiado(true);
                setTimeout(() => setCopiado(false), 2200);
              } catch {
                /* sem área de transferência: o link do WhatsApp continua disponível */
              }
            }}
          >
            {copiado ? "Mensagem copiada" : "Copiar mensagem"}
          </button>
          <span className="g-diag__nota">Abre o WhatsApp com a mensagem pronta. Nada é enviado sem você.</span>
        </div>
      </div>
      <div className="g-diag__vidro" ref={caixa}>
        {svg && <SetaSvg />}
        <p className="g-diag__foco" aria-live="polite">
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
    <svg className="g-seta-svg" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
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
