// Os cinco momentos, num lugar só. Na fase B, aparelho, progressão e diagnóstico leem daqui.
export type ServicoId = "visibilidade" | "conversao" | "atendimento" | "reputacao" | "reativacao";

export interface Servico {
  id: ServicoId;
  titulo: string;
  beneficio: string;
  rotulo: string;
}

export const SERVICOS: readonly Servico[] = [
  {
    id: "visibilidade",
    titulo: "Seja encontrado.",
    beneficio: "Ajudamos sua empresa a aparecer nas buscas do Google e nas respostas de assistentes de IA.",
    rotulo: "Etapa 1 de 5: seja encontrado",
  },
  {
    id: "conversao",
    titulo: "Conquiste confiança.",
    beneficio: "Um site claro mostra o que você faz e facilita o primeiro contato.",
    rotulo: "Etapa 2 de 5: conquiste confiança",
  },
  {
    id: "atendimento",
    titulo: "Responda na hora.",
    beneficio: "A IA responde às primeiras dúvidas no WhatsApp e encaminha o pedido para sua equipe.",
    rotulo: "Etapa 3 de 5: responda na hora",
  },
  {
    id: "reputacao",
    titulo: "Fortaleça sua reputação.",
    beneficio:
      "Após o atendimento, a Growlift pede uma avaliação pelo WhatsApp. Boas avaliações ajudam sua empresa a ganhar destaque nas buscas locais do Google.",
    rotulo: "Etapa 4 de 5: fortaleça sua reputação",
  },
  {
    id: "reativacao",
    titulo: "Traga clientes de volta.",
    beneficio: "Retome a conversa com quem já conhece sua empresa e autorizou o contato.",
    rotulo: "Etapa 5 de 5: traga clientes de volta",
  },
] as const;
