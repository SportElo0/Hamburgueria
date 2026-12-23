"use client";

import { useEffect, useState } from "react";
import { mensagemDiagnostico } from "@/lib/v5/semana";
import { linkZap } from "./contato";

/** A hora de agora no aparelho de quem visita. No servidor, a frase sai sem a hora. */
function useAgora() {
  const [hora, setHora] = useState<string | null>(null);
  useEffect(() => {
    const ver = () => {
      const d = new Date();
      setHora(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`);
    };
    ver();
    const t = window.setInterval(ver, 5000);
    return () => window.clearInterval(t);
  }, []);
  return hora;
}

export function Abre() {
  const hora = useAgora();
  const levantar = () => {
    // Com a cena ligada, a seção de baixo já está atrás da porta: basta rolar até ela subir.
    const viva = document.querySelector(".v5.viva");
    if (viva) window.scrollTo({ top: window.innerHeight * 1.36, behavior: "smooth" });
    else document.getElementById("semana")?.scrollIntoView();
  };
  return (
    <section className="abre__palco" data-palco aria-labelledby="v5-h1">
      <div className="vao">
      <div className="abre__colado" data-colado>
        <h1 id="v5-h1" className="letreiro">
          <span data-linha>Fechado,</span> <span data-linha>mas atendendo.</span>
        </h1>
        <div className="papel papel--capa">
          <p>
            A Growlift monta o site e a atendente de IA que respondem o seu cliente no WhatsApp quando não tem ninguém na
            empresa.
          </p>
          <a className="botao" href={linkZap(mensagemDiagnostico(null, 0))} target="_blank" rel="noopener">
            Diagnóstico gratuito
          </a>
        </div>
        <p className="abre__hora">
          {hora ? (
            <>
              Agora são <time>{hora}</time>.
            </>
          ) : (
            "Pense na sua empresa agora."
          )}{" "}
          Se um cliente chamar, quem responde?
        </p>
        <button type="button" className="abre__puxar" onClick={levantar}>
          Levantar a porta
        </button>
      </div>
      </div>
    </section>
  );
}
