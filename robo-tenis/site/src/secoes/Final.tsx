import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BotaoReserva, Foto, movimentoReduzido, Trajetoria, type TrajetoriaApi } from "../componentes";
import { CANCELA_ATE_HORAS, EXTRA_A_CADA_MIN, EXTRA_REAIS, linkApp, linkWhatsAcademia, PRECO_HORA, TOLERANCIA_MIN } from "../config";
import { gsap, revelarTitulos, ScrollTrigger } from "../movimento";

const DUVIDAS: [string, string][] = [
  ["Preciso jogar bem para usar o robô?", "Não. A inteligência artificial ajusta velocidade, efeito e ângulo ao seu nível de jogo."],
  ["A quadra está incluída nos R$ 80?", `Não. Os R$ ${PRECO_HORA} são pela hora do robô. A quadra é paga à parte, direto à academia.`],
  ["Como recebo a senha do armário?", "No dia da reserva, a senha da fechadura digital aparece no aplicativo, em Minhas reservas."],
  [
    "O que acontece se eu passar do horário?",
    `Você tem ${TOLERANCIA_MIN} minutos de tolerância. Depois disso, são cobrados R$ ${EXTRA_REAIS} a cada ${EXTRA_A_CADA_MIN} minutos no cartão salvo, até o robô voltar ao carregador.`,
  ],
  ["Posso cancelar?", `Sim. Cancelando até ${CANCELA_ATE_HORAS} horas antes do horário, você recebe o valor integral de volta.`],
  ["Posso reservar duas horas seguidas?", "Não. Cada reserva é de uma hora, e não dá para marcar dois horários seguidos."],
  ["E se chover?", "Se houver previsão de chuva para o horário, o robô não é alugado e o valor que você pagou fica como crédito para reservar outro horário."],
];

export function Duvidas() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => raiz.current && revelarTitulos(raiz.current), raiz);
    return () => ctx.revert();
  }, []);
  return (
    <section id="duvidas" ref={raiz} className="papel duvidas" aria-labelledby="titulo-duvidas">
      <h2 id="titulo-duvidas" className="headline" data-revela>
        <span className="linha">
          <span className="linha-dentro">Dúvidas</span>
        </span>
      </h2>
      <div className="duvidas-lista">
        {DUVIDAS.map(([p, r]) => (
          <details key={p}>
            <summary>
              <span>{p}</span>
              <i aria-hidden="true" />
            </summary>
            <p>{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Academias() {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => raiz.current && revelarTitulos(raiz.current), raiz);
    return () => ctx.revert();
  }, []);
  return (
    <section id="academias" ref={raiz} className="academias" aria-labelledby="titulo-academias">
      <div className="academias-foto">
        <Foto unica="academia-16x9" alt="Academia de tênis com uma quadra de saibro e uma quadra rápida, árvores e a cidade ao fundo." />
      </div>
      <div className="academias-texto">
        <h2 id="titulo-academias" className="headline" data-revela>
          <span className="linha">
            <span className="linha-dentro">Leve o robô para</span>
          </span>{" "}
          <span className="linha">
            <span className="linha-dentro">a sua quadra.</span>
          </span>
        </h2>
        <p className="corpo-lg" data-surge>
          Uma nova experiência para seus alunos, sem investimento em equipamento.
        </p>
        <ul className="academias-lista" data-surge>
          <li>Sem custo para a academia.</li>
          <li>O equipamento fica sob nossa responsabilidade.</li>
          <li>Manutenção e atendimento por nossa conta.</li>
          <li>O robô fica duas semanas em cada academia.</li>
        </ul>
        <div className="acoes" data-surge>
          <a className="botao botao-principal" href={linkWhatsAcademia} target="_blank" rel="noopener noreferrer">
            <span>Quero receber o robô na minha academia</span>
            <span className="botao-bola" aria-hidden="true" />
          </a>
          <p className="suave whats-numero">WhatsApp (11) 99446-3234</p>
        </div>
      </div>
    </section>
  );
}

export function Fechamento() {
  const raiz = useRef<HTMLElement>(null);
  const alvo = useRef<HTMLDivElement>(null);
  const traj = useRef<TrajetoriaApi>(null);
  const [fim, setFim] = useState({ x: 50, y: 70 });

  // a bola termina exatamente no botão de reservar
  useLayoutEffect(() => {
    const medir = () => {
      const s = raiz.current?.getBoundingClientRect();
      const b = alvo.current?.getBoundingClientRect();
      if (!s || !b || !s.width || !s.height) return;
      setFim({ x: ((b.left + b.width / 2 - s.left) / s.width) * 100, y: ((b.top + b.height / 2 - s.top) / s.height) * 100 });
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (raiz.current) ro.observe(raiz.current);
    if (alvo.current) ro.observe(alvo.current);
    document.fonts?.ready.then(medir);
    window.addEventListener("load", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", medir);
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!raiz.current) return;
      revelarTitulos(raiz.current);
      if (movimentoReduzido()) {
        traj.current?.progresso(1);
        return;
      }
      ScrollTrigger.create({
        trigger: raiz.current,
        start: "top 70%",
        end: "center 45%",
        scrub: 0.6,
        onUpdate: (s) => {
          traj.current?.progresso(s.progress);
          alvo.current?.classList.toggle("chegou", s.progress > 0.98);
        },
      });
    }, raiz);
    return () => ctx.revert();
  }, []);

  // entra pela direita, quica no espaço livre ao lado do botão e termina no centro dele
  const q1 = { x: 86, y: Math.max(fim.y - 22, 18) };
  const q2 = { x: Math.min(fim.x + 34, 92), y: fim.y + 4 };
  const d = `M 34 -2 Q 74 4 ${q1.x} ${q1.y} Q ${q1.x - 4} ${fim.y - 10} ${q2.x} ${q2.y} Q ${fim.x + 14} ${fim.y - 8} ${fim.x} ${fim.y}`;
  const seg = { d, quiques: [q1, q2] };

  return (
    <section ref={raiz} className="piso piso-rapida fechamento" aria-labelledby="titulo-fim">
      <Foto nome="fundo" className="piso-foto" alt="Linha de fundo de uma quadra rápida azul vista de perto, no fim da tarde, com a rede ao fundo." />
      <Trajetoria ref={traj} desktop={seg} celular={seg} />
      <div className="fechamento-conteudo">
        <h2 id="titulo-fim" className="display sobre-foto" data-revela>
          <span className="linha">
            <span className="linha-dentro">Sua próxima hora</span>
          </span>{" "}
          <span className="linha">
            <span className="linha-dentro">de treino já tem</span>
          </span>{" "}
          <span className="linha">
            <span className="linha-dentro">adversário.</span>
          </span>
        </h2>
        <div ref={alvo} className="fechamento-acao">
          <BotaoReserva href={linkApp("/")}>Reservar meu horário</BotaoReserva>
        </div>
        <p className="abertura-preco sobre-foto">R$ {PRECO_HORA} por hora · quadra paga à parte</p>
      </div>
    </section>
  );
}

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-marca">
        <p className="marca-nome">
          <span className="marca-bola" aria-hidden="true" />
          Robô de Tênis
        </p>
        <p className="suave">Robô de tênis com inteligência artificial, por hora, em academias de São Paulo.</p>
      </div>
      <nav className="rodape-links" aria-label="Sistema de reservas">
        <a href={linkApp("/")}>Reservar</a>
        <a href={linkApp("/entrar")}>Entrar</a>
        <a href={linkApp("/reservas")}>Minhas reservas</a>
        <a href={linkApp("/termos")}>Termos</a>
      </nav>
      <div className="rodape-contato">
        <a href={linkWhatsAcademia} target="_blank" rel="noopener noreferrer">
          WhatsApp (11) 99446-3234
        </a>
        <p className="suave pequeno">Acemate e S10 Pro são marcas de seus respectivos donos.</p>
      </div>
    </footer>
  );
}
