"use client";

import { useEffect, useState } from "react";
import { links } from "@/content/site";
import { IconeWhatsapp } from "./IconeWhatsapp";

/** Celular: botão de WhatsApp fixo embaixo. Aparece depois do topo e some perto da chamada final. */
export function BarraWhatsapp() {
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    let pedido = 0;
    const atualizar = () => {
      pedido = 0;
      const fim = document.getElementById("conversa")?.getBoundingClientRect().top ?? Infinity;
      setVisivel(scrollY > innerHeight * 0.8 && fim > innerHeight);
    };
    const aoRolar = () => { if (!pedido) pedido = requestAnimationFrame(atualizar); };
    addEventListener("scroll", aoRolar, { passive: true });
    atualizar();
    return () => { removeEventListener("scroll", aoRolar); cancelAnimationFrame(pedido); };
  }, []);
  return (
    <a
      href={links.whatsapp}
      target="_blank"
      rel="noopener"
      tabIndex={visivel ? 0 : -1}
      aria-hidden={!visivel}
      className={`btn btn-azul fixed inset-x-3 bottom-3 z-50 shadow-[0_0_0_1px_rgba(255,255,255,.5)] transition-[transform,opacity] duration-500 ease-corte lg:hidden ${visivel ? "" : "pointer-events-none translate-y-[140%] opacity-0"}`}
    >
      <IconeWhatsapp />Chamar no WhatsApp
    </a>
  );
}
