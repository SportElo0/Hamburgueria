import { FitaEstatica } from "./FitaEstatica";

export function Hero() {
  return (
    <section className="v4-hero" id="topo" aria-labelledby="v4-titulo">
      <FitaEstatica />
      <div className="v4-hero-texto">
        <h1 id="v4-titulo" className="v4-h1">
          <span className="v4-azul">Mais clientes.</span> <span>Menos trabalho.</span>
        </h1>
        <p className="v4-apoio">
          Conectamos seu site, a busca no Google e o atendimento no WhatsApp para atrair clientes e trazer de volta quem já comprou.
        </p>
        <a className="v4-cta" href="#diagnostico">
          Diagnóstico gratuito
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </a>
      </div>
    </section>
  );
}
