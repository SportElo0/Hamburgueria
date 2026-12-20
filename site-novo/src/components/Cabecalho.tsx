"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { links, menu } from "@/content/site";

/** Cabeçalho fixo. Acompanha o tema da seção que está embaixo dele (claro, escuro, azul). */
export function Cabecalho() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const topo = ref.current!;
    let pedido = 0;
    const atualizar = () => {
      pedido = 0;
      const y = 40;
      for (const s of document.querySelectorAll<HTMLElement>("main [data-tema]")) {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) { topo.dataset.tema = s.dataset.tema; return; }
      }
    };
    const aoRolar = () => { if (!pedido) pedido = requestAnimationFrame(atualizar); };
    addEventListener("scroll", aoRolar, { passive: true });
    addEventListener("resize", aoRolar);
    atualizar();
    return () => { removeEventListener("scroll", aoRolar); removeEventListener("resize", aoRolar); cancelAnimationFrame(pedido); };
  }, []);

  return (
    <header
      ref={ref}
      data-tema="claro"
      className="group fixed inset-x-0 top-0 z-40 border-b border-linha bg-papel/90 backdrop-blur-md transition-colors duration-500 ease-corte data-[tema=escuro]:border-linha-noite data-[tema=escuro]:bg-noite/90 data-[tema=escuro]:text-white"
    >
      <div className="grade h-[72px] items-center">
        <Link href="/" className="col-span-3 flex items-center gap-3 text-[19px] font-bold tracking-[-0.02em] no-underline max-[480px]:text-[17px]" aria-label="GrowLift, início">
          <Image src="/img/logo.png" alt="" width={36} height={36} priority className="size-9 max-[480px]:size-8" />
          <span className="max-[340px]:hidden">GrowLift</span>
        </Link>
        <nav aria-label="Principal" className="col-span-6 hidden justify-center gap-9 text-[15px] font-medium lg:flex">
          {menu.map((m) => (
            <Link key={m.href} href={m.href} className="opacity-75 transition-opacity duration-300 hover:opacity-100">{m.rotulo}</Link>
          ))}
        </nav>
        <div className="col-span-3 justify-self-end">
          <a className="btn btn-azul btn-pequeno" href={links.agenda} target="_blank" rel="noopener">
            Marcar conversa<span className="sr-only"> (abre a agenda em outra aba)</span>
          </a>
        </div>
      </div>
    </header>
  );
}
