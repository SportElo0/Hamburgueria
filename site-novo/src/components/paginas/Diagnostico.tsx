"use client";

import { useState } from "react";
import { links } from "@/content/site";

// Três perguntas que ficam só no navegador: nada é enviado nem guardado (sem dado pessoal).
// No fim, a pessoa marca a conversa pela agenda.
const perguntas = [
  { id: "negocio", texto: "Qual é o seu negócio?", opcoes: ["Clínica", "Assistência técnica", "Ar-condicionado", "Energia solar", "Outro"] },
  { id: "quem", texto: "Hoje, quem responde o WhatsApp?", opcoes: ["Eu mesmo", "Alguém da equipe", "Fora do horário, ninguém"] },
  {
    id: "atrapalha",
    texto: "O que mais atrapalha hoje?",
    opcoes: ["Demoro para responder", "Pouca gente me encontra no Google", "Orçamentos que somem", "Poucas avaliações no Google"],
  },
] as const;

const comeco: Record<string, string> = {
  "Demoro para responder": "o atendimento do WhatsApp respondendo na hora",
  "Pouca gente me encontra no Google": "o site e o trabalho para aparecer no Google e nas respostas de IA",
  "Orçamentos que somem": "a retomada de quem pediu orçamento e sumiu",
  "Poucas avaliações no Google": "o convite de avaliação depois do atendimento",
};

export function Diagnostico() {
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const prontas = perguntas.every((p) => respostas[p.id]);

  return (
    <form onSubmit={(e) => e.preventDefault()} aria-describedby="diag-nota">
      <ol className="grid gap-12">
        {perguntas.map((p, i) => (
          <li key={p.id}>
            <fieldset>
              <legend className="t-item">
                <span className="mr-3 text-azul-escuro">{i + 1}</span>
                {p.texto}
              </legend>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {p.opcoes.map((o) => (
                  <label key={o} className="cursor-pointer">
                    <input
                      type="radio"
                      name={p.id}
                      value={o}
                      className="peer sr-only"
                      checked={respostas[p.id] === o}
                      onChange={() => setRespostas((r) => ({ ...r, [p.id]: o }))}
                    />
                    <span className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-linha bg-white px-4 text-[15px] font-medium transition-colors duration-300 peer-checked:border-azul peer-checked:bg-azul peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-azul">
                      {o}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <p id="diag-nota" className="mt-8 text-sm text-grafite">As respostas ficam só no seu navegador. Nada é enviado nem guardado.</p>

      <div aria-live="polite" className="mt-10">
        {prontas ? (
          <div className="border-t border-linha pt-8">
            <p className="t-item">Pelo que você contou, um bom começo é {comeco[respostas.atrapalha]}.</p>
            <p className="mt-3 text-grafite">Na conversa, a gente olha o seu caso com calma e mostra por onde começar. Sem compromisso.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn btn-azul" href={links.agenda} target="_blank" rel="noopener">Marcar a conversa<span className="sr-only"> (abre a agenda em outra aba)</span></a>
              <a className="btn btn-linha" href={links.whatsapp} target="_blank" rel="noopener">Chamar no WhatsApp</a>
            </div>
          </div>
        ) : (
          <p className="text-grafite">Responda as três para ver por onde começar.</p>
        )}
      </div>
    </form>
  );
}
