import { useEffect, useRef, useState } from "react";
import { BotaoReserva } from "../componentes";
import { linkApp, PLANO_2027 } from "../config";
import { gsap, revelarTitulos } from "../movimento";
import { carregarRodizio, dataCurta, hojeSP, periodo, type Bloco } from "../rodizio";

type Estado = { tipo: "carregando" } | { tipo: "erro" } | { tipo: "ok"; blocos: Bloco[] };

const somaDias = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export function OndeEsta() {
  const raiz = useRef<HTMLElement>(null);
  const [estado, setEstado] = useState<Estado>({ tipo: "carregando" });

  useEffect(() => {
    const ab = new AbortController();
    carregarRodizio(ab.signal)
      .then((blocos) => setEstado({ tipo: "ok", blocos }))
      .catch((e) => {
        if (!ab.signal.aborted) {
          console.warn("Rodízio indisponível", e);
          setEstado({ tipo: "erro" });
        }
      });
    return () => ab.abort();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => raiz.current && revelarTitulos(raiz.current), raiz);
    return () => ctx.revert();
  }, []);

  const hoje = hojeSP();
  const blocos = estado.tipo === "ok" ? estado.blocos : [];
  const atual = blocos.find((b) => b.inicio <= hoje && b.fim >= hoje);
  const proximos = blocos.filter((b) => b !== atual);
  // datas planejadas que ainda não têm academia cadastrada no sistema
  const planejados = PLANO_2027.filter((d) => d >= hoje && !blocos.some((b) => b.inicio === d));

  return (
    <section id="onde-esta" ref={raiz} className="papel onde" aria-labelledby="titulo-onde">
      <div className="onde-cabeca">
        <h2 id="titulo-onde" className="headline" data-revela>
          <span className="linha">
            <span className="linha-dentro">Onde o robô está</span>
          </span>
        </h2>
        <p className="corpo-lg suave" data-surge>
          Ele passa duas semanas em cada academia de São Paulo e depois muda de quadra.
        </p>
      </div>

      <div className="onde-agora" aria-live="polite">
        {estado.tipo === "carregando" && (
          <div className="onde-carregando">
            <span className="bola-quica" aria-hidden="true" />
            <p>Procurando o robô no rodízio…</p>
          </div>
        )}
        {estado.tipo === "erro" && (
          <div className="onde-vazio">
            <p className="titulo">Não deu para carregar o rodízio agora.</p>
            <p className="suave">As academias e horários continuam disponíveis direto na reserva.</p>
            <BotaoReserva href={linkApp("/")}>Ver academias e horários</BotaoReserva>
          </div>
        )}
        {estado.tipo === "ok" &&
          (atual ? (
            <article className="agora">
              <h3 className="agora-nome">{atual.academias?.nome}</h3>
              <p className="agora-onde">
                <span className="agora-ponto" aria-hidden="true" />
                {[atual.academias?.bairro, atual.academias?.endereco, `aqui até ${dataCurta(atual.fim)}`].filter(Boolean).join(" · ")}
              </p>
              <p className="agora-horas">
                Horários das {atual.hora_abre}h às {atual.hora_fecha}h · R$ {Math.round(atual.preco_centavos / 100)} por hora
              </p>
              <BotaoReserva href={linkApp("/")}>Ver horários e reservar</BotaoReserva>
            </article>
          ) : (
            <div className="onde-vazio">
              <p className="titulo">O robô está entre uma academia e outra.</p>
              <p className="suave">Veja abaixo os próximos períodos.</p>
            </div>
          ))}
      </div>

      {estado.tipo === "ok" && (proximos.length > 0 || planejados.length > 0) && (
        <div className="linha-rodizio">
          <h3 className="titulo">Próximas paradas</h3>
          <ol className="paradas">
            {proximos.map((b) => (
              <li key={b.id} className="parada confirmada">
                <i className="parada-quique" aria-hidden="true" />
                <p className="parada-data">{periodo(b)}</p>
                <p className="parada-nome">{b.academias?.nome}</p>
                <p className="parada-bairro">{b.academias?.bairro}</p>
                <a className="link-seta" href={linkApp("/")}>
                  Ver horários
                </a>
              </li>
            ))}
            {planejados.map((d) => (
              <li key={d} className="parada planejada">
                <i className="parada-quique" aria-hidden="true" />
                <p className="parada-data">{periodo({ inicio: d, fim: somaDias(d, 13) })}</p>
                <p className="parada-nome">Academia a confirmar</p>
                <p className="parada-bairro">Período planejado</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
