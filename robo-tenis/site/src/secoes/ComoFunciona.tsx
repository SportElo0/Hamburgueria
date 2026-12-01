import { useEffect, useRef } from "react";
import { Foto, Trajetoria, type TrajetoriaApi } from "../componentes";
import { CANCELA_ATE_HORAS, EXTRA_A_CADA_MIN, EXTRA_REAIS, PRECO_HORA, TOLERANCIA_MIN } from "../config";
import { gsap, ligarSegmento, revelarPiso, revelarTitulos, ScrollTrigger } from "../movimento";

const PASSOS = [
  { rotulo: "reserva", titulo: "Reserve e pague pelo aplicativo", texto: "Escolha a academia, o dia e o horário. O pagamento é no cartão, que fica salvo para a próxima." },
  { rotulo: "senha", titulo: "Receba a senha do armário", texto: "No dia da reserva, a senha da fechadura digital aparece no aplicativo." },
  { rotulo: "jogo", titulo: "Retire o robô e jogue", texto: "Abra o armário, leve o robô para a quadra e jogue 50 minutos no seu ritmo." },
  { rotulo: "carregador", titulo: "Recolha as bolas e conecte", texto: "Nos 10 minutos finais, recolha as bolas, guarde o robô e conecte no carregador." },
];

export function ComoFunciona() {
  const raiz = useRef<HTMLElement>(null);
  const passos = useRef<HTMLOListElement>(null);
  const traj = useRef<TrajetoriaApi>(null);
  const novo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const secao = raiz.current;
      if (!secao || !passos.current) return;
      revelarPiso(secao, novo.current, 34);
      revelarTitulos(secao);
      ligarSegmento(passos.current, traj, { inicio: "top 65%", fim: "bottom 55%" });
      gsap.utils.toArray<HTMLElement>(".passo", secao).forEach((p) =>
        ScrollTrigger.create({ trigger: p, start: "top 62%", end: "bottom 38%", toggleClass: "ativo" }),
      );
    }, raiz);
    return () => ctx.revert();
  }, []);

  return (
    <section id="como-funciona" ref={raiz} className="piso piso-rapida como" aria-labelledby="titulo-como">
      <div className="como-quadra">
        <div className="como-fixo">
          <div className="piso-camadas" aria-hidden="true">
            <Foto unica="grama-close" className="piso-foto" alt="" />
            <div ref={novo} className="piso-novo">
              <Foto nome="rapida" className="piso-foto" alt="" />
            </div>
          </div>
          <Trajetoria
            ref={traj}
            className="como-traj"
            desktop={{
              d: "M 34 0 Q 40 12 26 24 Q 8 34 38 46 Q 46 58 20 68 Q 6 80 32 90 Q 40 96 34 104",
              quiques: PASSOS.map((p, i) => ({ x: [26, 38, 20, 32][i], y: [24, 46, 68, 90][i], rotulo: p.rotulo })),
            }}
            celular={{
              d: "M 34 0 Q 20 10 9 22 Q 2 34 9 44 Q 16 56 9 66 Q 2 78 9 88 Q 14 96 12 104",
              quiques: [22, 44, 66, 88].map((y) => ({ x: 9, y })),
            }}
          />
        </div>
        <div className="como-conteudo">
          <h2 id="titulo-como" className="headline sobre-foto" data-revela>
            <span className="linha">
              <span className="linha-dentro">Você escolhe o horário.</span>
            </span>{" "}
            <span className="linha">
              <span className="linha-dentro">Ele aparece para jogar.</span>
            </span>
          </h2>
          <ol ref={passos} className="como-passos">
            {PASSOS.map((p) => (
              <li className="passo" key={p.rotulo}>
                <h3 className="titulo sobre-foto">{p.titulo}</h3>
                <p className="sobre-foto">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="hora">
        <div className="hora-dentro">
          <h3 className="titulo" data-surge>
            Cada reserva é uma hora
          </h3>
          <div className="hora-barra" role="img" aria-label="Uma hora: 50 minutos de jogo e 10 minutos para recolher as bolas e carregar o robô">
            <span className="hora-jogo">
              <b>50 min</b>
            </span>
            <span className="hora-fim">
              <b>10</b>
            </span>
          </div>
          <p className="hora-legenda">
            <span>50 minutos de jogo.</span> <span>10 minutos para recolher as bolas, guardar o robô e conectar no carregador.</span>
          </p>
          <dl className="regras">
            <div>
              <dt>R$ {PRECO_HORA} por hora</dt>
              <dd>A quadra é paga à parte, direto à academia.</dd>
            </div>
            <div>
              <dt>Tempo extra</dt>
              <dd>
                {TOLERANCIA_MIN} minutos de tolerância. Depois, R$ {EXTRA_REAIS} a cada {EXTRA_A_CADA_MIN} minutos, no cartão salvo, até o robô voltar ao
                carregador.
              </dd>
            </div>
            <div>
              <dt>Cancelamento</dt>
              <dd>Devolução integral até {CANCELA_ATE_HORAS} horas antes do horário.</dd>
            </div>
            <div>
              <dt>Uma hora por vez</dt>
              <dd>Não dá para reservar dois horários seguidos.</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
