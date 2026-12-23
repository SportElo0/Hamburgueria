"use client";

import { useState } from "react";
import { mensagemDiagnostico } from "@/lib/v5/semana";
import { INSTAGRAM, linkZap } from "./contato";
import { useSemana } from "./estado";
import { Marca } from "./Marca";

export function Fecha() {
  const s = useSemana();
  const [copiado, setCopiado] = useState(false);
  const msg = mensagemDiagnostico(s.descricao, s.horas);
  return (
    <section className="fecha" id="contato" data-fecha aria-labelledby="fecha-h2">
      <div className="fecha__trilho">
      <div className="fecha__palco" data-palco>
        <p className="fecha__frase">
          Seu negócio não precisa de mais ferramentas. Precisa de um sistema que faça tudo funcionar junto.
        </p>
        <div className="vao">
          <div className="abre__colado" data-colado>
          <h2 id="fecha-h2" className="letreiro letreiro--fim">
            <span data-linha>Pode fechar</span> <span data-linha>tranquilo.</span>
          </h2>
          <div className="papel papel--fim">
            <p className="papel__msg">{msg}</p>
            <div>
              <a className="botao" href={linkZap(msg)} target="_blank" rel="noopener">
                Mandar no WhatsApp
              </a>
              <button
                type="button"
                className="ligacao"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(msg);
                    setCopiado(true);
                    window.setTimeout(() => setCopiado(false), 2200);
                  } catch {
                    /* sem área de transferência: o botão do WhatsApp continua valendo */
                  }
                }}
              >
                {copiado ? "Mensagem copiada" : "Copiar mensagem"}
              </button>
            </div>
            <small>O diagnóstico é gratuito. Nada é enviado sem você apertar enviar.</small>
          </div>
        </div>
        </div>
      </div>
      </div>
      <footer className="rodape">
        <Marca />
        <nav aria-label="Rodapé">
          <a href="#solucoes">Soluções</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#perguntas">Perguntas</a>
          <a href={INSTAGRAM} target="_blank" rel="noopener">
            Instagram
          </a>
          <a href="https://growlift.com.br/privacidade.html">Privacidade</a>
        </nav>
        <p>São Paulo. Atendemos o Brasil todo.</p>
      </footer>
    </section>
  );
}
