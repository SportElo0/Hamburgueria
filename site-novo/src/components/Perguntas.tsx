import type { Pergunta } from "@/content/perguntas";

/** Perguntas frequentes visíveis (o schema FAQPage da página usa a mesma lista). */
export function Perguntas({ lista, titulo = "Perguntas frequentes", id = "perguntas", nivel = 2 }: { lista: Pergunta[]; titulo?: string; id?: string; nivel?: 2 | 3 }) {
  const Titulo = nivel === 2 ? "h2" : "h3";
  const Item = nivel === 2 ? "h3" : "h4";
  return (
    <div>
      <Titulo id={id} className={nivel === 2 ? "t-secao" : "t-item"}>{titulo}</Titulo>
      <div className="mt-10 border-t border-linha">
        {lista.map((q) => (
          <details key={q.p} className="group border-b border-linha" data-confirmar={q.confirmar ? "" : undefined}>
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
              <Item className="text-[clamp(19px,1.6vw,24px)] font-medium leading-snug tracking-[-0.02em]">{q.p}</Item>
              <span aria-hidden="true" className="mt-1 grid size-7 flex-none place-items-center rounded-full border border-linha transition-transform duration-300 ease-corte group-open:rotate-45">
                <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </span>
            </summary>
            <p className="max-w-[46em] pb-6 text-grafite">{q.r}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
