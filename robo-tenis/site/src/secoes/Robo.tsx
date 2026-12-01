import { useEffect, useRef } from "react";
import { Foto, Trajetoria, movimentoReduzido, type TrajetoriaApi } from "../componentes";
import { VIDEO_OFICIAL } from "../config";
import { contar, gsap, ligarSegmento, revelarPiso, revelarTitulos, ScrollTrigger } from "../movimento";

type Fato = { numero?: number; texto?: string; unidade?: string; titulo?: string; linha: string };

// Só fatos confirmados no briefing (validar com o distribuidor antes de publicar).
const FATOS: Fato[] = [
  { numero: 120, unidade: "km/h", linha: "Velocidade de bola de até 120 km/h." },
  { texto: "4K", unidade: "× 2", linha: "Duas câmeras 4K acompanham a bola o tempo todo." },
  { titulo: "Para qualquer lado", linha: "Rodas omnidirecionais: ele se desloca em qualquer direção da quadra." },
  { titulo: "No seu nível", linha: "A inteligência artificial ajusta velocidade, efeito e ângulo ao seu jogo." },
  { numero: 3, unidade: "pisos", linha: "Funciona em saibro, grama e quadra dura." },
];

export function Robo() {
  const raiz = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const traj = useRef<TrajetoriaApi>(null);
  const novo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const secao = raiz.current;
      if (!secao) return;
      revelarPiso(secao, novo.current, 44);
      revelarTitulos(secao);
      const mm = gsap.matchMedia();

      // computador: a quadra fica parada enquanto o rali acontece e os fatos entram, um por vez
      mm.add("(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)", () => {
        const fatos = gsap.utils.toArray<HTMLElement>(".fato", secao);
        gsap.set(fatos, { autoAlpha: 0, y: 40 });
        gsap.set(fatos[0], { autoAlpha: 1, y: 0 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: palco.current,
            start: "top top",
            end: () => `+=${window.innerHeight * 2.6}`,
            pin: true,
            scrub: 0.6,
            onUpdate: (s) => traj.current?.progresso(s.progress),
            onRefresh: (s) => traj.current?.progresso(s.progress),
          },
        });
        fatos.forEach((f, i) => {
          if (i === 0) return;
          tl.to(fatos[i - 1], { autoAlpha: 0, y: -40, duration: 0.35, ease: "power2.in" }, i);
          tl.to(f, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, i + 0.4);
        });
        tl.to({}, { duration: 0.6 });
        secao.querySelectorAll<HTMLElement>("[data-conta]").forEach((el) => {
          const alvo = Number(el.dataset.conta);
          const obj = { v: 0 };
          const conta = gsap.to(obj, { v: alvo, duration: 1.1, ease: "power3.out", paused: true, onUpdate: () => (el.textContent = String(Math.round(obj.v))) });
          ScrollTrigger.create({ trigger: palco.current, start: "top 40%", once: true, onEnter: () => conta.play() });
        });
      });

      // celular, telas baixas e movimento reduzido: fatos em sequência normal
      mm.add("(max-width: 1023px), (max-height: 639px), (prefers-reduced-motion: reduce)", () => {
        ligarSegmento(secao, traj);
        secao.querySelectorAll<HTMLElement>("[data-conta]").forEach((el) => contar(el, Number(el.dataset.conta)));
        if (!movimentoReduzido()) {
          gsap.utils.toArray<HTMLElement>(".fato", secao).forEach((f) =>
            gsap.from(f, { y: 30, opacity: 0, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: f, start: "top 88%", once: true } }),
          );
        }
      });
    }, raiz);
    return () => ctx.revert();
  }, []);

  return (
    <section id="robo" ref={raiz} className="piso piso-grama robo" aria-labelledby="titulo-robo">
      <div ref={palco} className="robo-palco">
        <div className="piso-camadas" aria-hidden="true">
          <Foto unica="saibro-close" className="piso-foto" alt="" />
          <div ref={novo} className="piso-novo">
            <Foto nome="grama" className="piso-foto" alt="" />
          </div>
        </div>
        <Trajetoria
          ref={traj}
          desktop={{
            d: "M 44 -2 Q 70 4 92 18 Q 50 4 8 16 Q 1 50 4 86 Q 50 100 92 84 Q 60 96 40 104",
            quiques: [{ x: 92, y: 18 }, { x: 8, y: 16 }, { x: 4, y: 86 }, { x: 92, y: 84 }],
          }}
          celular={{
            d: "M 40 -2 Q 90 4 96 14 Q 100 50 97 86 Q 70 98 34 104",
            quiques: [{ x: 96, y: 14 }, { x: 97, y: 86 }],
          }}
        />
        <div className="robo-grade">
          <div className="robo-intro">
            <h2 id="titulo-robo" className="headline sobre-foto" data-revela>
              <span className="linha">
                <span className="linha-dentro">Ele anda,</span>
              </span>{" "}
              <span className="linha">
                <span className="linha-dentro">acompanha a bola</span>
              </span>{" "}
              <span className="linha">
                <span className="linha-dentro">e devolve.</span>
              </span>
            </h2>
            <p className="corpo-lg sobre-foto" data-surge>
              O Acemate S10 Pro é um robô de tênis com inteligência artificial. Não é um lançador de bolas parado: ele se
              move pela quadra e sustenta o rali como um adversário.
            </p>
            <a className="link-video sobre-foto" href={VIDEO_OFICIAL} target="_blank" rel="noopener noreferrer" data-surge>
              <span className="play" aria-hidden="true" />
              Ver o robô jogando no vídeo oficial
            </a>
          </div>
          <ol className="robo-fatos" aria-label="O que o robô faz">
            {FATOS.map((f, i) => (
              <li className="fato" key={i}>
                {f.numero !== undefined ? (
                  <p className="fato-numero sobre-foto">
                    <span data-conta={f.numero}>{f.numero}</span>
                    <small>{f.unidade}</small>
                  </p>
                ) : f.texto ? (
                  <p className="fato-numero sobre-foto">
                    <span>{f.texto}</span>
                    <small>{f.unidade}</small>
                  </p>
                ) : (
                  <p className="fato-titulo sobre-foto">{f.titulo}</p>
                )}
                <p className="fato-linha sobre-foto">{f.linha}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
