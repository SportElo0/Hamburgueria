"use client";

import { useEffect, useRef } from "react";
import { Marca } from "./Marca";

/** Cabeçalho fixo: some ao descer, volta ao subir, ganha fundo depois do primeiro quadro. */
export function Topo() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let ultimo = scrollY;
    let pedido = 0;
    const atualizar = () => {
      pedido = 0;
      const y = scrollY;
      el.dataset.fundo = y > 40 ? "sim" : "nao";
      const descendo = y > ultimo + 4;
      const subindo = y < ultimo - 4;
      if (descendo && y > 200 && !el.contains(document.activeElement)) el.dataset.escondido = "sim";
      else if (subindo || y < 200) el.dataset.escondido = "nao";
      ultimo = y;
    };
    const aoRolar = () => { if (!pedido) pedido = requestAnimationFrame(atualizar); };
    const aoFocar = () => { el.dataset.escondido = "nao"; };
    addEventListener("scroll", aoRolar, { passive: true });
    el.addEventListener("focusin", aoFocar);
    atualizar();
    return () => { removeEventListener("scroll", aoRolar); el.removeEventListener("focusin", aoFocar); cancelAnimationFrame(pedido); };
  }, []);

  return (
    <header ref={ref} className="v3-topo" data-fundo="nao" data-escondido="nao">
      <Marca />
      <nav aria-label="Principal">
        <ul className="v3-menu">
          <li><a href="#solucoes">Soluções</a></li>
          <li><a href="#diagnostico">Diagnóstico</a></li>
          <li><a href="#contato">Contato</a></li>
        </ul>
      </nav>
    </header>
  );
}
