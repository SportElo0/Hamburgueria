import { CHEGOU, LOJAS_RUA } from "@/lib/v5/conteudo";

const em = (v: number) => ({ "data-em": v });

function Lupa() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ico">
      <path fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" d="M16.5 16.5 21 21M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
    </svg>
  );
}

function Telefone() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ico">
      <path fill="currentColor" d="M6.6 2.6 9.3 2l2.1 5-2 1.7a13 13 0 0 0 5.9 5.9l1.7-2 5 2.1-.6 2.7A3.4 3.4 0 0 1 18 20.2C10.2 20.2 3.8 13.8 3.8 6A3.4 3.4 0 0 1 6.6 2.6Z" />
    </svg>
  );
}

function Estrela() {
  return (
    <svg viewBox="0 0 100 96" aria-hidden="true">
      <path d="M50 4 63.7 34.4 96.6 38 72 60.4 79 92.8 50 76.2 21 92.8 28 60.4 3.4 38 36.3 34.4Z" />
    </svg>
  );
}

type FalaProps = { de: "cliente" | "loja"; hora: string; em: number; children: React.ReactNode };
function Fala({ de, hora, em: quando, children }: FalaProps) {
  return (
    <li className={`fala fala--${de}`} {...em(quando)}>
      <span className="sr">{de === "cliente" ? "Cliente: " : "Empresa: "}</span>
      {children} <time>{hora}</time>
    </li>
  );
}

const DEMOS: Record<string, React.ReactNode> = {
  site: (
    <div className="d-site">
      <p className="d-site__busca">
        <Lupa />
        <span data-digitar="conserto de ar-condicionado perto de mim">conserto de ar-condicionado perto de mim</span>
      </p>
      <p className="d-site__ia" {...em(0.36)}>
        <strong>Resposta da IA</strong>
        A Clima Exemplo conserta e instala ar-condicionado na sua região e atende pelo WhatsApp.
      </p>
      <div className="d-site__pagina" {...em(0.52)} data-ui>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/v5/clima.webp" width={640} height={427} alt="Técnicos ao lado de aparelhos de ar-condicionado em uma laje" loading="lazy" />
        <div>
          <strong>Ar gelado de novo, com hora marcada.</strong>
          <span className="falso-botao" {...em(0.72)}>
            Chamar no WhatsApp
          </span>
        </div>
      </div>
    </div>
  ),
  whatsapp: (
    <ol className="conversa conversa--mural">
      <Fala de="cliente" hora="22:41" em={0.04}>
        Boa noite! Vocês atendem sábado?
      </Fala>
      <Fala de="loja" hora="22:41" em={0.26}>
        Boa noite, Ana! Atendemos sim, das 8h às 12h. Quer que eu veja um horário?
      </Fala>
      <Fala de="cliente" hora="22:42" em={0.5}>
        Quero, bem cedo.
      </Fala>
      <Fala de="loja" hora="22:42" em={0.72}>
        Tenho às 9h. Já deixo encaminhado para a recepção confirmar.
      </Fala>
    </ol>
  ),
  ligacao: (
    <div className="d-lig">
      <p className="d-lig__perdida" {...em(0.02)}>
        <Telefone />
        <span>
          Ligação perdida <time>12:20</time>
        </span>
      </p>
      <ol className="conversa">
        <Fala de="loja" hora="12:20" em={0.3}>
          Oi! Aqui é do Conserto Exemplo. Vi que você ligou e não conseguimos atender. Posso ajudar por aqui?
        </Fala>
        <Fala de="cliente" hora="12:22" em={0.52}>
          Pode! Minha máquina parou de centrifugar.
        </Fala>
      </ol>
      <p className="papel d-lig__aviso" {...em(0.76)}>
        <strong>Para a equipe</strong> Ligar de volta para o Carlos. Máquina de lavar, não centrifuga.
      </p>
    </div>
  ),
  avaliacao: (
    <div className="d-aval">
      <p className="d-aval__estrelas" aria-label="Cinco estrelas vazias: quem escolhe a nota é o cliente">
        {[0.02, 0.1, 0.18, 0.26, 0.34].map((v) => (
          <span key={v} {...em(v)}>
            <Estrela />
          </span>
        ))}
      </p>
      <ol className="conversa">
        <Fala de="loja" hora="18:10" em={0.5}>
          Oi, Bia! Obrigado por vir hoje. Pode contar no Google como foi o atendimento? A nota é sua.
        </Fala>
      </ol>
    </div>
  ),
  retorno: (
    <div className="d-ret">
      <ol className="d-ret__meses" aria-label="De junho a dezembro">
        {["jun", "jul", "ago", "set", "out", "nov", "dez"].map((m, i) => (
          <li key={m} {...em(0.03 + i * 0.06)} data-ponta={i === 0 || i === 6 ? "" : undefined}>
            <span>{m}</span>
            {i === 0 && <small>pediu orçamento</small>}
            {i === 6 && <small>a gente chama</small>}
          </li>
        ))}
      </ol>
      <ol className="conversa">
        <Fala de="loja" hora="9:02" em={0.52}>
          Oi, Marina! Em junho você pediu um orçamento de energia solar. Quer que a gente atualize?
        </Fala>
        <Fala de="cliente" hora="9:05" em={0.76}>
          Quero sim! Ainda não fiz.
        </Fala>
      </ol>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...em(0.4)} src="/img/v5/solar.webp" width={900} height={750} alt="Mãos com luvas parafusando uma placa solar em um telhado de barro" loading="lazy" />
    </div>
  ),
};

export function Vitrines() {
  return (
    <section className="rua" id="solucoes" data-rua aria-label="Soluções da Growlift, em cinco portas">
      <div className="rua__palco" data-palco>
        <div className="sol" aria-hidden="true" />
        {LOJAS_RUA.map((l) => (
          <article key={l.id} className={`loja loja--${l.id}`} style={{ "--parede": l.luz } as React.CSSProperties} aria-labelledby={`loja-${l.id}`}>
            <h2 id={`loja-${l.id}`} className="loja__porta" style={{ "--porta": l.porta, "--tinta-porta": l.tinta } as React.CSSProperties}>
              <span>{l.linhas[0]}</span> <span>{l.linhas[1]}</span>
            </h2>
            <div className="vitrine" data-vitrine>
              <div className="vitrine__dentro">
                <div className="vitrine__demo">{DEMOS[l.id]}</div>
                <div className="vitrine__texto">
                  <h3>{l.servico}</h3>
                  <p>{l.texto}</p>
                  <small>Exemplo ilustrativo. Empresa e nomes fictícios.</small>
                </div>
              </div>
            </div>
          </article>
        ))}
        <div className="manha" data-manha>
          <h2 className="titulo" data-em="0.42">
            Bom dia. Olha o que chegou.
          </h2>
          <ul>
            {CHEGOU.map((c, i) => (
              <li key={c.t} data-em={0.56 + i * 0.09}>
                <strong>{c.t}</strong>
                <span>{c.d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
