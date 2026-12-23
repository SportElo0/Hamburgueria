import { ETAPAS, PERGUNTAS } from "@/lib/v5/conteudo";

/** Quatro etapas, a mesma porta subindo um quarto de cada vez. */
export function Etapas() {
  return (
    <section className="etapas" id="como-funciona" aria-labelledby="etapas-h2">
      <h2 id="etapas-h2" className="titulo" data-entra>
        Sua porta sobe em quatro etapas.
      </h2>
      <ol>
        {ETAPAS.map((e, i) => (
          <li key={e.t} data-entra style={{ "--sobe": (i + 1) / 4, "--ordem": i } as React.CSSProperties}>
            <div className="mini-porta" aria-hidden="true">
              <i />
            </div>
            <h3>{e.t}</h3>
            <p>{e.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Quem() {
  return (
    <section className="quem" aria-labelledby="quem-h2">
      <div className="quem__texto">
        <h2 id="quem-h2" className="titulo" data-entra>
          Quem faz é o Lucas e o Antônio.
        </h2>
        <p className="corpo" data-entra>
          A Growlift são os dois, de São Paulo. Eles montam o site, a automação e a atendente de IA, e são eles que conversam
          com você, do diagnóstico ao ajuste depois que está no ar.
        </p>
      </div>
      <div className="quem__cartazes">
        {[
          { n: "Lucas", src: "/img/v5/lucas.webp" },
          { n: "Antônio", src: "/img/v5/antonio.webp" },
        ].map((p) => (
          <figure key={p.n} data-entra>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} width={960} height={1200} alt={`Retrato de ${p.n}, da Growlift`} loading="lazy" />
            <figcaption>{p.n}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Perguntas() {
  return (
    <section className="perguntas" id="perguntas" aria-labelledby="perguntas-h2">
      <h2 id="perguntas-h2" className="titulo" data-entra>
        O que perguntam antes de abrir.
      </h2>
      <div className="perguntas__lista">
        {PERGUNTAS.map((q) => (
          <details key={q.p} name="perguntas" data-entra>
            <summary>
              {q.p} <i aria-hidden="true" />
            </summary>
            <p>{q.r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
