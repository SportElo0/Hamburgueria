import { useEffect, useRef, useState } from "react";
import { BotaoReserva, Foto, Titulo, Trajetoria, movimentoReduzido, type TrajetoriaApi } from "../componentes";
import { linkApp, PRECO_HORA } from "../config";
import { gsap, irPara, ScrollTrigger } from "../movimento";

const LINKS = [
  ["#robo", "O robô"],
  ["#como-funciona", "Como funciona"],
  ["#onde-esta", "Onde está"],
  ["#academias", "Para academias"],
] as const;

export function Topo() {
  const [aberto, setAberto] = useState(false);
  const [solido, setSolido] = useState(false);
  useEffect(() => {
    const t = ScrollTrigger.create({ start: () => window.innerHeight * 0.85, end: "max", onToggle: (s) => setSolido(s.isActive) });
    return () => t.kill();
  }, []);
  useEffect(() => {
    document.body.classList.toggle("menu-aberto", aberto);
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberto]);

  const ir = (e: React.MouseEvent<HTMLAnchorElement>, alvo: string) => {
    e.preventDefault();
    setAberto(false);
    irPara(alvo);
  };

  return (
    <header className={`topo ${solido || aberto ? "solido" : ""}`}>
      <a className="marca-nome" href="#inicio" onClick={(e) => ir(e, "#inicio")} aria-label="Robô de Tênis, início">
        <span className="marca-bola" aria-hidden="true" />
        Robô de Tênis
      </a>
      <nav className="topo-links" aria-label="Seções">
        {LINKS.map(([h, t]) => (
          <a key={h} href={h} onClick={(e) => ir(e, h)}>
            {t}
          </a>
        ))}
      </nav>
      <a className="botao botao-principal botao-pequeno" href={linkApp("/")}>
        Reservar
      </a>
      <button className="topo-menu" type="button" aria-expanded={aberto} aria-controls="menu-celular" onClick={() => setAberto((a) => !a)}>
        <span className="sr">{aberto ? "Fechar menu" : "Abrir menu"}</span>
        <i aria-hidden="true" />
        <i aria-hidden="true" />
      </button>
      <div id="menu-celular" className="menu-celular" hidden={!aberto}>
        <nav aria-label="Seções">
          {LINKS.map(([h, t]) => (
            <a key={h} href={h} onClick={(e) => ir(e, h)}>
              {t}
            </a>
          ))}
          <a href={linkApp("/entrar")}>Entrar</a>
        </nav>
        <BotaoReserva href={linkApp("/")}>Reservar horário</BotaoReserva>
      </div>
    </header>
  );
}

export function Abertura() {
  const raiz = useRef<HTMLElement>(null);
  const traj = useRef<TrajetoriaApi>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (movimentoReduzido()) {
        traj.current?.progresso(0.9);
        return;
      }
      // o primeiro saque acontece sozinho; o resto do rali segue a rolagem
      const bola = { p: 0 };
      const saque = gsap.to(bola, {
        p: 0.9,
        duration: 2.4,
        delay: 0.6,
        ease: "power1.inOut",
        onUpdate: () => traj.current?.progresso(bola.p),
      });
      ScrollTrigger.create({
        trigger: raiz.current,
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
        onUpdate: (s) => {
          if (s.progress <= 0) return;
          if (saque.isActive()) saque.progress(1);
          traj.current?.progresso(0.9 + 0.1 * s.progress);
        },
      });
      gsap.from(".abertura .linha-dentro", { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.15 });
      gsap.from(".abertura [data-entra]", { y: 18, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08, delay: 0.55 });
    }, raiz);
    return () => ctx.revert();
  }, []);

  return (
    <section id="inicio" ref={raiz} className="piso piso-saibro abertura" aria-labelledby="titulo-abertura">
      <Foto nome="saibro" prioridade className="piso-foto" alt="Quadra de saibro vazia vista de cima, no fim da tarde, com sombras de árvores." />
      <Trajetoria
        ref={traj}
        desktop={{
          d: "M 3 26 Q 38 -6 72 44 Q 58 30 45 86 Q 53 80 64 104",
          quiques: [
            { x: 72, y: 44, rotulo: "seu saque" },
            { x: 45, y: 86, rotulo: "ele devolve" },
          ],
        }}
        celular={{
          d: "M 98 4 Q 100 28 96 42 Q 50 40 26 56 Q 60 46 80 70 Q 99 80 97 104",
          quiques: [
            { x: 26, y: 54, rotulo: "seu saque" },
            { x: 80, y: 70, rotulo: "ele devolve" },
          ],
        }}
      />
      <div className="abertura-conteudo">
        <Titulo como="h1" id="titulo-abertura" className="display sobre-foto" linhas={["O adversário", "que nunca", "cancela."]} />
        <p className="abertura-sub sobre-foto" data-entra>
          Treine com inteligência artificial. Reserve uma hora, entre na quadra e jogue no seu ritmo.
        </p>
        <div className="acoes" data-entra>
          <BotaoReserva href={linkApp("/")}>Reservar horário</BotaoReserva>
          <a
            className="botao botao-contorno"
            href="#como-funciona"
            onClick={(e) => {
              e.preventDefault();
              irPara("#como-funciona");
            }}
          >
            Descobrir como funciona
          </a>
        </div>
        <p className="abertura-preco sobre-foto" data-entra>
          R$ {PRECO_HORA} por hora · quadra paga à parte · academias de São Paulo
        </p>
      </div>
    </section>
  );
}
