import { useEffect, useRef } from "react";
import { Foto, Trajetoria, movimentoReduzido, type TrajetoriaApi } from "../componentes";
import { gsap, ligarSegmento, revelarTitulos } from "../movimento";

export function Problema() {
  const raiz = useRef<HTMLElement>(null);
  const traj = useRef<TrajetoriaApi>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!raiz.current) return;
      ligarSegmento(raiz.current, traj);
      revelarTitulos(raiz.current);
      if (!movimentoReduzido()) {
        gsap.from(".risco", {
          scaleX: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: ".palavra-cancelou", start: "top 70%", once: true },
        });
      }
    }, raiz);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={raiz} className="piso piso-saibro problema" aria-labelledby="titulo-problema">
      <Foto unica="saibro-close" className="piso-foto" alt="Detalhe do saibro com a linha branca e a marca de uma bola." />
      <Trajetoria
        ref={traj}
        desktop={{ d: "M 64 -4 Q 36 4 22 30 Q 58 22 52 62 Q 50 84 44 104", quiques: [{ x: 22, y: 30 }] }}
        celular={{ d: "M 97 -4 Q 99 14 94 32 Q 100 60 97 88 Q 70 98 40 104", quiques: [{ x: 94, y: 32 }] }}
      />
      <div className="problema-grade">
        <h2 id="titulo-problema" className="headline sobre-foto problema-palavras">
          <span className="linha" data-revela>
            <span className="linha-dentro">Marcou.</span>
          </span>
          <span className="linha" data-revela>
            <span className="linha-dentro">Confirmou.</span>
          </span>
          <span className="linha palavra-cancelou" data-revela>
            <span className="linha-dentro">
              Cancelou.
              <i className="risco" aria-hidden="true" />
            </span>
          </span>
        </h2>
        <div className="problema-texto sobre-foto" data-surge>
          <p className="corpo-lg">
            Parceiro do mesmo nível é difícil de achar. Um horário que bata com o seu, mais ainda. E quando finalmente
            marca, alguém cancela em cima da hora.
          </p>
          <p className="frase-forte">Seu treino não deveria depender da agenda de outra pessoa.</p>
          <p className="corpo-lg">O robô cuida do lado de lá da rede.</p>
        </div>
      </div>
    </section>
  );
}
