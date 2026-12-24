import type { Projeto } from "@/content/site";

// Telas dos projetos conceito, desenhadas em HTML (nada de captura de site real).
// Cada empresa fictícia tem a sua paleta, para mostrar que cada site nasce com a cara do negócio.
// Os tamanhos usam cqw (largura do quadro), então a tela escala junto com o quadro.

const temas = {
  clinica: {
    fundo: "#f2f6f4", tinta: "#173a32", suave: "#5a6f69", acento: "#2f6f5e", botao: "#2f6f5e", botaoTexto: "#fff", foto: "#d6e5df",
    menu: ["Tratamentos", "Equipe", "Como chegar"],
    titulo: "Odontologia em Moema, de segunda a sábado.",
    apoio: "Consultas com hora marcada. Fale com a recepção pelo WhatsApp.",
    botaoRotulo: "Agendar pelo WhatsApp",
    fotoTexto: "Espaço para foto real da clínica",
    bolha: "Oi! Tem horário sábado?",
  },
  clima: {
    fundo: "#eef5fb", tinta: "#0d2a45", suave: "#4d6378", acento: "#0b5fa5", botao: "#f26b1d", botaoTexto: "#1a0d00", foto: "#d3e5f4",
    menu: ["Instalação", "Limpeza", "Conserto"],
    titulo: "Instalação e conserto de ar-condicionado em Campinas.",
    apoio: "Conte o modelo e o lugar. A visita técnica é marcada na mesma conversa.",
    botaoRotulo: "Pedir orçamento",
    fotoTexto: "Espaço para foto real da equipe",
    bolha: "Quanto fica a instalação de um split?",
  },
  solar: {
    fundo: "#16150f", tinta: "#f6f1e3", suave: "#b8b09a", acento: "#f5b400", botao: "#f5b400", botaoTexto: "#16150f", foto: "#2a2818",
    menu: ["Como funciona", "Para casa", "Para empresa"],
    titulo: "Entenda se energia solar faz sentido na sua casa.",
    apoio: "Mande a sua conta de luz e a equipe faz a análise, sem compromisso.",
    botaoRotulo: "Enviar minha conta de luz",
    fotoTexto: "Espaço para foto real de uma instalação",
    bolha: "Minha conta veio alta, vale a pena?",
  },
} as const;

export function SiteConceito({ projeto }: { projeto: Projeto }) {
  const t = temas[projeto.tema];
  return (
    <div
      data-parallax-interno
      className="@container relative h-full w-full overflow-hidden"
      style={{ background: t.fundo, color: t.tinta }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between px-[4cqw] pt-[3cqw] text-[1.5cqw] font-semibold">
        <span className="text-[1.9cqw] tracking-[-0.02em]">{projeto.marca}</span>
        <span className="flex gap-[3cqw] font-medium" style={{ color: t.suave }}>
          {t.menu.map((m) => <span key={m}>{m}</span>)}
        </span>
      </div>
      <div className="grid grid-cols-[1.1fr_1fr] gap-[4cqw] px-[4cqw] pt-[6cqw]">
        <div>
          <p className="text-[5.2cqw] font-semibold leading-[0.95] tracking-[-0.045em]">{t.titulo}</p>
          <p className="mt-[2.4cqw] max-w-[30ch] text-[1.7cqw] leading-snug" style={{ color: t.suave }}>{t.apoio}</p>
          <span className="mt-[3cqw] inline-block rounded-full px-[2.6cqw] py-[1.2cqw] text-[1.6cqw] font-semibold" style={{ background: t.botao, color: t.botaoTexto }}>
            {t.botaoRotulo}
          </span>
        </div>
        <div className="flex aspect-[4/5] items-end p-[2cqw] text-[1.3cqw]" style={{ background: t.foto, color: t.suave }}>
          {t.fotoTexto}
        </div>
      </div>
      <p className="absolute right-[4cqw] bottom-[3cqw] max-w-[26cqw] rounded-[1.6cqw] bg-[#d9fdd3] px-[1.8cqw] py-[1.2cqw] text-[1.4cqw] text-[#0a1633]">
        {t.bolha}
      </p>
    </div>
  );
}
