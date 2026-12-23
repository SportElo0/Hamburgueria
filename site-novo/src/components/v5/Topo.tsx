"use client";

import { useEffect, useRef } from "react";
import { mensagemDiagnostico } from "@/lib/v5/semana";
import { linkZap } from "./contato";
import { Marca } from "./Marca";

/** Menu: no alto, faz parte do letreiro da porta. Depois some ao descer e volta ao subir. */
export function Topo() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let antes = window.scrollY;
    const ver = () => {
      const y = window.scrollY;
      const naCapa = y < window.innerHeight * 0.5;
      el.dataset.estado = naCapa ? "capa" : y > antes + 4 ? "fora" : y < antes - 4 ? "dentro" : (el.dataset.estado ?? "capa");
      antes = y;
    };
    ver();
    window.addEventListener("scroll", ver, { passive: true });
    return () => window.removeEventListener("scroll", ver);
  }, []);

  return (
    <header className="v5-topo" ref={ref} data-estado="capa">
      <Marca />
      <nav aria-label="Principal">
        <a href="#solucoes">Soluções</a>
        <a href="#como-funciona">Como funciona</a>
        <a href="#perguntas">Perguntas</a>
      </nav>
      <a className="v5-topo__acao" href={linkZap(mensagemDiagnostico(null, 0))} target="_blank" rel="noopener">
        Diagnóstico gratuito
      </a>
    </header>
  );
}
