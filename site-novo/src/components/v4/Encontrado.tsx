import { SERVICOS } from "@/lib/v4/servicos";

// Primeiro estado estático de "Seja encontrado" (01/05). Fase A termina aqui.
export function Encontrado() {
  const s = SERVICOS[0];
  return (
    <section className="v4-sistema" id="solucoes" aria-labelledby="v4-encontrado">
      <div className="v4-sistema-texto">
        <div className="v4-progresso" aria-label={s.rotulo}>
          <ol aria-hidden="true">
            {SERVICOS.map((x, i) => (
              <li key={x.id} className={i === 0 ? "ativo" : undefined} />
            ))}
          </ol>
          <span aria-hidden="true">01 / 05</span>
        </div>
        <h2 id="v4-encontrado" className="v4-h2">
          Seja <span className="v4-azul">encontrado.</span>
        </h2>
        <p className="v4-corpo">{s.beneficio}</p>
        <details className="v4-detalhe">
          <summary>Como funciona</summary>
          <p>
            Cuidamos do SEO, que organiza seu site e seu perfil para as buscas do Google, e do GEO, que deixa as informações da sua empresa claras para
            assistentes de IA citarem. Não prometemos primeiro lugar: trabalhamos para sua empresa ser encontrada por quem procura o que você faz.
          </p>
        </details>
        <a className="v4-pular" href="#diagnostico">
          Pular demonstração
        </a>
      </div>

      <figure className="v4-aparelho">
        <div className="v4-corpo-aparelho">
          <div className="v4-tela">
            <div className="v4-status" aria-hidden="true">
              <span>10:24</span>
              <span className="v4-ilha" />
              <span className="v4-sinais">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="v4-busca" role="img" aria-label="Busca ilustrativa: serviço perto de mim">
              <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="m13 13 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="v4-busca-texto">serviço perto de mim</span>
              <span className="v4-cursor" aria-hidden="true" />
            </div>
            <ul className="v4-abas" aria-hidden="true">
              <li className="ativo">Tudo</li>
              <li>Mapas</li>
              <li>Assistente</li>
            </ul>
            <div className="v4-ia">
              <span className="v4-ia-rotulo">Resposta de assistente de IA</span>
              <p>Perto de você, a Empresa Exemplo faz esse serviço e responde pelo WhatsApp.</p>
            </div>
            <div className="v4-perfil">
              <div className="v4-mapa" aria-hidden="true">
                <span className="v4-pino" />
              </div>
              <div className="v4-perfil-info">
                <strong>Empresa Exemplo</strong>
                <span>Aberto agora · Vila Mariana</span>
                <ul aria-hidden="true">
                  <li>Ligar</li>
                  <li>Rota</li>
                  <li>Site</li>
                  <li>WhatsApp</li>
                </ul>
              </div>
            </div>
            <div className="v4-resultado" aria-hidden="true">
              <span>Empresa Exemplo · Site</span>
              <strong>Serviço perto de você, com orçamento pelo WhatsApp</strong>
            </div>
          </div>
        </div>
        <figcaption>Demonstração ilustrativa</figcaption>
      </figure>
    </section>
  );
}
