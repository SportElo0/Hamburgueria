"use client";

import { useCallback, useRef, useState } from "react";
import { gsap, useGSAP, registrarV3 } from "@/components/v3/gsap";
import { SERVICOS } from "@/lib/v4/servicos";
import { Brilho, DuploCheck, Estrela, Lupa, SetaDireita, SetaEsquerda } from "./icones";

registrarV3();

type Etapa = { nome: string; titulo: [string, string]; texto: string; proxima: string; fecho?: string };

const ETAPAS: Etapa[] = [
  { nome: "Seja encontrado", titulo: ["Seja", "encontrado."], texto: "Ajudamos sua empresa a aparecer nas buscas do Google e nas respostas de assistentes de IA.", proxima: "Próxima etapa: conquistar confiança" },
  { nome: "Conquiste confiança", titulo: ["Conquiste", "confiança."], texto: "Um site claro mostra o que você faz e facilita o primeiro contato.", proxima: "Próxima etapa: responder na hora" },
  { nome: "Responda na hora", titulo: ["Responda", "na hora."], texto: "A IA responde às primeiras dúvidas no WhatsApp e encaminha o pedido para sua equipe.", proxima: "Próxima etapa: fortalecer a reputação" },
  { nome: "Fortaleça sua reputação", titulo: ["Fortaleça sua", "reputação."], texto: "Após o atendimento, a Growlift pede uma avaliação pelo WhatsApp. Boas avaliações ajudam sua empresa a ganhar destaque nas buscas locais do Google.", proxima: "Próxima etapa: trazer clientes de volta" },
  { nome: "Traga clientes de volta", titulo: ["Traga clientes", "de volta."], texto: "Retome a conversa com quem já conhece sua empresa e autorizou o contato.", fecho: "Cada cliente atendido pode ajudar a conquistar o próximo.", proxima: "Fazer diagnóstico" },
];

/** Inclinação e escala do aparelho em cada estado (poucos graus, no máximo 5%). */
// O estado 01 é frontal: é nele que a borda da fita da abertura pousa sobre a barra de busca.
const POSES = [
  { rotationY: 0, rotationX: 0, rotationZ: 0, scale: 1 },
  { rotationY: -7, rotationX: 2, rotationZ: 0.5, scale: 1.03 },
  { rotationY: -4, rotationX: 1.5, rotationZ: 0.3, scale: 1 },
  { rotationY: -8, rotationX: 2, rotationZ: 0.6, scale: 1.045 },
  { rotationY: -5, rotationX: 1.5, rotationZ: 0.4, scale: 1.02 },
];

const doisDigitos = (n: number) => String(n).padStart(2, "0");

export function Sistema() {
  const ref = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const modo = useRef<"pin" | "solto" | "reduzido">("solto");
  const atual = useRef(0);
  const [ativo, setAtivo] = useState(0);
  const [js, setJs] = useState(false);

  useGSAP(
    () => {
      const raiz = ref.current!;
      setJs(true);
      const mm = gsap.matchMedia();

      mm.add(
        // "sempre" garante que a função rode também no celular (o matchMedia só roda se alguma condição bater).
        { sempre: "(min-width: 0px)", grande: "(min-width: 1024px) and (min-height: 640px)", reduz: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { grande, reduz } = ctx.conditions as { grande: boolean; reduz: boolean };
          modo.current = reduz ? "reduzido" : grande ? "pin" : "solto";
          const pin = modo.current === "pin";

          const q = gsap.utils.selector(raiz);
          const palco = q(".g-sis__palco")[0] as HTMLElement;
          const etapas = q(".g-etapa") as HTMLElement[];
          const aparelho = q(".g-aparelho")[0] as HTMLElement;
          const sombra = q(".g-sombra-contato")[0] as HTMLElement;
          const tela = q(".g-tela")[0] as HTMLElement;
          const busca = q(".g-busca")[0] as HTMLElement;
          const res = q(".g-res")[0] as HTMLElement;
          const site = q(".g-site")[0] as HTMLElement;
          const btnSite = q(".g-site__btn")[0] as HTMLElement;
          const chat = q(".g-chat")[0] as HTMLElement;
          const fio = q(".g-fio")[0] as HTMLElement;
          const m = (id: string) => q(`[data-m="${id}"]`)[0] as HTMLElement;
          const perfil = q(".g-perfil")[0] as HTMLElement;

          const W = () => tela.offsetWidth;
          const H = () => tela.offsetHeight;
          const insetRes = () => {
            const t = res.offsetTop, l = res.offsetLeft;
            return `inset(${t}px ${W() - l - res.offsetWidth}px ${H() - t - res.offsetHeight}px ${l}px round 14px)`;
          };
          const centroBtn = () => `${btnSite.offsetLeft + btnSite.offsetWidth / 2}px ${btnSite.offsetTop + btnSite.offsetHeight / 2}px`;
          const subir = (el: HTMLElement) => () => -Math.max(0, el.offsetTop - 14);

          const tl = gsap.timeline({
            paused: !pin,
            defaults: { ease: "power2.inOut", duration: 0.3 },
            onUpdate() {
              const i = Math.max(0, Math.min(4, Math.round(tl.time())));
              if (i !== atual.current) { atual.current = i; setAtivo(i); }
            },
            scrollTrigger: pin
              ? { trigger: palco, start: "top top", end: () => `+=${Math.round(innerHeight * 2)}`, pin: palco, scrub: 0.45, invalidateOnRefresh: true, anticipatePin: 1 }
              : undefined,
          });
          for (let i = 0; i <= 4; i++) tl.addLabel(`s${i}`, i);
          tl.set({}, {}, 4);

          // Texto: leitura, passagem, estabilização em cada intervalo.
          gsap.set(etapas.slice(1), { autoAlpha: 0, y: 28 });
          for (let k = 0; k < 4; k++) {
            tl.to(etapas[k], { autoAlpha: 0, y: -24, duration: 0.18, ease: "power2.in" }, k + 0.34);
            tl.to(etapas[k + 1], { autoAlpha: 1, y: 0, duration: 0.24, ease: "power3.out" }, k + 0.52);
          }

          // Aparelho: o mesmo corpo, inclinação e luz mudando com a história.
          gsap.set(aparelho, POSES[0]);
          for (let k = 1; k <= 4; k++) {
            tl.to(aparelho, { ...POSES[k], duration: 0.46 }, k - 1 + 0.32);
            tl.to(sombra, { scaleX: 0.92 + POSES[k].scale * 0.08 + (POSES[k].rotationY + 17) * 0.004, opacity: 0.8 + (POSES[k].scale - 1) * 3, duration: 0.46 }, k - 1 + 0.32);
          }

          // 1 → 2: o resultado da busca se amplia até virar o topo do site.
          tl.to(res, { scale: 0.97, duration: 0.08, ease: "power1.out" }, 0.22)
            .to(res, { scale: 1, duration: 0.08 }, 0.3)
            .fromTo(site, { clipPath: insetRes, autoAlpha: 0 }, { clipPath: "inset(0px 0px 0px 0px round 0px)", autoAlpha: 1, duration: 0.4 }, 0.36)
            .from(gsap.utils.toArray(site.children), { y: 14, autoAlpha: 0, stagger: 0.03, duration: 0.2, ease: "power2.out" }, 0.56)
            .to(busca, { autoAlpha: 0, duration: 0.1 }, 0.72);

          // 2 → 3: o botão de contato vira a primeira mensagem.
          tl.to(btnSite, { scale: 0.94, duration: 0.07 }, 1.24)
            .to(btnSite, { scale: 1, duration: 0.07 }, 1.31)
            .fromTo(chat, { clipPath: () => `circle(0px at ${centroBtn()})` }, { clipPath: () => `circle(${Math.round(H() * 1.3)}px at ${centroBtn()})`, duration: 0.36, ease: "power2.in" }, 1.34)
            .to(site, { autoAlpha: 0, duration: 0.1 }, 1.72);

          // Estado 3: bolhas em sequência; o "digitando" some quando a resposta chega.
          const bolha = { autoAlpha: 1, y: 0, scale: 1, duration: 0.07, ease: "back.out(1.7)" };
          gsap.set(q(".g-fio [data-m]"), { autoAlpha: 0, y: 12, scale: 0.94 });
          gsap.set(q(".g-digitando"), { autoAlpha: 0 });
          const dig = (id: string) => m(id).querySelector(".g-digitando")!;
          const balao = (id: string) => m(id).querySelector(".g-msg")!;
          gsap.set([balao("r1"), balao("r2"), balao("v1")], { autoAlpha: 0 });
          tl.to(m("c1"), bolha, 1.62)
            .to(m("r1"), { ...bolha, duration: 0.01 }, 1.68).to(dig("r1"), { autoAlpha: 1, duration: 0.04 }, 1.68)
            .to(dig("r1"), { autoAlpha: 0, duration: 0.03 }, 1.79).fromTo(balao("r1"), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.06, ease: "back.out(1.7)" }, 1.79)
            .to(m("c2"), bolha, 1.87)
            .to(m("r2"), { ...bolha, duration: 0.01 }, 1.92).to(dig("r2"), { autoAlpha: 1, duration: 0.04 }, 1.92)
            .to(dig("r2"), { autoAlpha: 0, duration: 0.03 }, 2.01).fromTo(balao("r2"), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.06, ease: "back.out(1.7)" }, 2.01);

          // 3 → 4: "Após o atendimento". A conversa vira o convite e, por um instante, o perfil da busca.
          tl.to(fio, { y: subir(m("t4")), duration: 0.32 }, 2.34)
            .to(m("t4"), bolha, 2.5)
            .to(m("a1"), bolha, 2.58)
            .to(m("a2"), bolha, 2.66)
            // o convite fica legível em repouso; o perfil da busca aparece de passagem, na saída do estado 04
            .fromTo(perfil, { autoAlpha: 0, y: -18, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.1, ease: "power3.out" }, 3.12)
            .to(perfil, { autoAlpha: 0, y: -12, duration: 0.08, ease: "power2.in" }, 3.34);

          // 4 → 5: "Algum tempo depois", de volta à mesma conversa.
          tl.to(fio, { y: subir(m("t5")), duration: 0.32 }, 3.36)
            .to(m("t5"), bolha, 3.52)
            .to(m("v1"), { ...bolha, duration: 0.01 }, 3.58).to(dig("v1"), { autoAlpha: 1, duration: 0.04 }, 3.58)
            .to(dig("v1"), { autoAlpha: 0, duration: 0.03 }, 3.66).fromTo(balao("v1"), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.06, ease: "back.out(1.7)" }, 3.66)
            .to(m("v2"), bolha, 3.76);

          tlRef.current = tl;
          // Retoma o estado em que a pessoa estava ao trocar de modo (ex.: girar o celular).
          if (!pin && atual.current > 0) tl.seek(`s${atual.current}`);

          return () => { tlRef.current = null; };
        },
      );
      return () => mm.revert();
    },
    { scope: ref },
  );

  /** Botões e scroll usam a mesma fonte de estado: a linha do tempo. */
  const ir = useCallback((i: number) => {
    const tl = tlRef.current;
    const alvo = Math.max(0, Math.min(4, i));
    if (!tl) return;
    if (modo.current === "pin" && tl.scrollTrigger) {
      const y = tl.scrollTrigger.labelToScroll(`s${alvo}`);
      window.scrollTo({ top: Math.ceil(y) + 1, behavior: "smooth" });
    } else if (modo.current === "reduzido") {
      tl.seek(`s${alvo}`);
    } else {
      tl.tweenTo(`s${alvo}`, { duration: 0.6 + Math.abs(alvo - tl.time()) * 0.45, ease: "power2.inOut" });
    }
    atual.current = alvo;
    setAtivo(alvo);
  }, []);

  return (
    <section ref={ref} id="solucoes" className={`g-sis${js ? " is-js" : ""}`} aria-labelledby="g-sis-h2">
      <div className="g-sis__palco">
        <h2 id="g-sis-h2" className="sr-only">Como a Growlift ajuda: cinco momentos</h2>
        <div className="g-sis__texto">
          <div className="g-passos" role="group" aria-label="Etapas da demonstração">
            <ol>
              {ETAPAS.map((e, i) => (
                <li key={e.nome}>
                  <button
                    type="button"
                    className={`g-passo${i < ativo ? " visto" : ""}`}
                    aria-label={SERVICOS[i].rotulo}
                    aria-current={ativo === i ? "step" : undefined}
                    onClick={() => ir(i)}
                  />
                </li>
              ))}
            </ol>
            <span className="g-contador" aria-hidden="true">{doisDigitos(ativo + 1)} / 05</span>
          </div>

          <div className="g-etapas">
            {ETAPAS.map((e, i) => (
              <article key={e.nome} className="g-etapa" inert={js && i !== ativo ? true : undefined} aria-labelledby={`g-et-${i}`}>
                <h3 id={`g-et-${i}`}><span>{e.titulo[0]}</span><span className="azul">{e.titulo[1]}</span></h3>
                <p className="corpo">{SERVICOS[i].beneficio}</p>
                {i === 0 && (
                  <details>
                    <summary>O que é SEO e GEO?</summary>
                    <p>SEO é o cuidado para sua empresa aparecer nas buscas do Google. GEO é o mesmo cuidado para as respostas de assistentes de IA. Ninguém garante primeiro lugar: o trabalho é deixar sua empresa clara e fácil de encontrar.</p>
                  </details>
                )}
                {e.fecho && <p className="fecho">{e.fecho}</p>}
                {i < 4 ? (
                  <button type="button" className="g-proxima" onClick={() => ir(i + 1)}>{e.proxima} <SetaDireita /></button>
                ) : (
                  <a className="g-proxima" href="#diagnostico">{e.proxima} <SetaDireita /></a>
                )}
              </article>
            ))}
          </div>


        </div>

        <div className="g-sis__fone">
          <div className="g-aparelho-cena" aria-hidden="true">
            <div className="g-aparelho">
              <span className="g-aparelho__botao" style={{ top: "22%", height: "9%" }} />
              <span className="g-aparelho__botao" style={{ top: "33%", height: "9%" }} />
              <div className="g-aparelho__corpo">
                <Tela />
              </div>
            </div>
            <div className="g-sombra-contato" />
          </div>
          <p className="g-ilustrativa">Demonstração ilustrativa</p>
          <div className="g-controles">
            <button type="button" aria-label="Etapa anterior" disabled={ativo === 0} onClick={() => ir(ativo - 1)}><SetaEsquerda /></button>
            <button type="button" aria-label="Próxima etapa" disabled={ativo === 4} onClick={() => ir(ativo + 1)}><SetaDireita /></button>
          </div>
        </div>
        <a className="g-pular" href="#diagnostico">Pular demonstração</a>
      </div>
    </section>
  );
}

/** A tela do aparelho: busca, site e conversa, tudo em HTML. Empresa fictícia. */
function Tela() {
  return (
    <div className="g-tela">
      <div className="g-ilha" />
      <div className="g-status">
        <span>10:24</span>
        <svg viewBox="0 0 54 14" fill="currentColor"><rect x="0" y="9" width="3" height="5" rx="1" /><rect x="5" y="6" width="3" height="8" rx="1" /><rect x="10" y="3" width="3" height="11" rx="1" /><rect x="15" y="0" width="3" height="14" rx="1" /><path d="M27 13.5a1.8 1.8 0 1 0 0-.01zM22 8.5a7 7 0 0 1 10 0l-1.6 1.6a4.7 4.7 0 0 0-6.8 0zM19.4 5.9a10.7 10.7 0 0 1 15.2 0L33 7.5a8.4 8.4 0 0 0-12 0z" /><rect x="38" y="2" width="14" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="1.4" /><rect x="40" y="4" width="9" height="6" rx="1.5" /></svg>
      </div>

      {/* 01: busca */}
      <div className="g-camada g-busca">
        <div className="g-busca__campo v4-busca">
          <Lupa />
          <span className="v4-busca-texto">serviço perto de mim</span>
          <span className="v4-cursor" />
        </div>
        <div className="g-busca__ia"><b><Brilho /> Resposta de assistente de IA</b>A Empresa Exemplo atende na sua região, tem site com os serviços e responde pelo WhatsApp.</div>
        <div className="g-busca__mapa"><i style={{ left: "58%", top: "34%" }} /><i style={{ left: "24%", top: "58%", background: "#9aa3b2" }} /></div>
        <div className="g-res">
          <h4>Empresa Exemplo</h4>
          <p>Instalação e manutenção · <span className="aberto">Aberto agora</span></p>
          <div className="acoes"><span>Site</span><span>Rotas</span><span>WhatsApp</span></div>
        </div>
        <div className="g-esq"><i /><i /><i style={{ width: "70%" }} /></div>
      </div>

      {/* 02: site */}
      <div className="g-camada g-site">
        <div className="g-site__nav"><b>Empresa Exemplo</b><span>Serviços</span></div>
        <div className="g-site__capa" />
        <h4>Instalação e manutenção com hora marcada.</h4>
        <p>Equipe própria, atendimento na sua região.</p>
        <span className="g-site__btn">Pedir orçamento</span>
        <ul><li>Instalação <span>›</span></li><li>Manutenção <span>›</span></li><li>Visita técnica <span>›</span></li></ul>
      </div>

      {/* 03–05: a mesma conversa */}
      <div className="g-camada g-chat">
        <div className="g-chat__topo">
          <svg className="g-chat__voltar" viewBox="0 0 12 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M10 2 2 10l8 8" /></svg>
          <span className="av">E</span>
          <span><b>Empresa Exemplo</b><small>online</small></span>
          <span className="ic">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2.5" y="6" width="13" height="12" rx="3" /><path d="m15.5 10.5 6-3.5v10l-6-3.5" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 3.5h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6.5 6.5l1.4-2.3 4.6 1.8V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5.5a2 2 0 0 1 2-2Z" /></svg>
          </span>
        </div>
        <div className="g-chat__area">
          <div className="g-fio">
            <div data-m="c1" className="g-msg g-msg--sai">Oi! Como faço para pedir um orçamento?<time>10:24 <DuploCheck /></time></div>
            <Resposta id="r1" texto="Oi! Qual serviço você procura e em que bairro?" hora="10:24" />
            <div data-m="c2" className="g-msg g-msg--sai">Uma instalação na Vila Mariana.<time>10:25 <DuploCheck /></time></div>
            <Resposta id="r2" texto="Entendi. Qual período é melhor para a equipe falar com você?" hora="10:25" />

            <div data-m="t4" className="g-chip-tempo">Após o atendimento</div>
            <div data-m="a1" className="g-msg g-msg--entra">Oi! Como foi o atendimento? Conte sua experiência no Google.<time>16:40</time></div>
            <div data-m="a2" className="g-avaliar">
              <div className="estrelas"><Estrela /><Estrela /><Estrela /><Estrela /><Estrela /></div>
              <span className="link">Avaliar no Google ↗</span>
            </div>

            <div data-m="t5" className="g-chip-tempo">Algum tempo depois</div>
            <Resposta id="v1" texto="Oi! Quer conversar sobre um novo atendimento?" hora="09:12" />
            <div data-m="v2" className="g-msg g-msg--sai">Sim, pode me passar os horários?<time>09:15 <DuploCheck /></time></div>
          </div>
          <div className="g-perfil">
            <small>Perfil na busca</small>
            <b>Empresa Exemplo</b>
            <div className="estrelas"><Estrela /><Estrela /><Estrela /><Estrela /><Estrela /></div>
          </div>
        </div>
        <div className="g-chat__base">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          <span />
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
        </div>
      </div>
      <div className="g-tela__reflexo" />
    </div>
  );
}

/** Resposta da empresa, com o "digitando…" no mesmo lugar. */
function Resposta({ id, texto, hora }: { id: string; texto: string; hora: string }) {
  return (
    <div data-m={id} style={{ position: "relative", alignSelf: "flex-start", maxWidth: "80%" }}>
      <div className="g-msg g-msg--entra" style={{ maxWidth: "none" }}>{texto}<time>{hora}</time></div>
      <div className="g-digitando" style={{ position: "absolute", left: 0, top: 0 }}><i /><i /><i /></div>
    </div>
  );
}
