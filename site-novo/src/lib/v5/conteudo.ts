// Todo o texto da V5. Empresas e conversas são fictícias e aparecem como "Exemplo".
export const LUZ = "#ffe14d";
/** Lâmpada fria, para revezar com a quente. */
export const LUZ_FRIA = "#eef3ff";
export const AZUL = "#0865fe";
export const TINTA = "#0a0d1a";

export type Loja = {
  id: string;
  /** Letreiro da fachada. */
  nome: string;
  relogio: string;
  /** Pintado na porta. */
  linhas: readonly [string, string];
  servico: string;
  texto: string;
  porta: string;
  tinta: string;
  parede: string;
  placa: string;
  /** Cor da luz e da parede de dentro. */
  luz: string;
  tintaPlaca: string;
};

export const LOJAS_RUA: readonly Loja[] = [
  {
    id: "site",
    nome: "Clima Exemplo",
    relogio: "ter 20:52",
    linhas: ["Procurou,", "achou."],
    servico: "Site com IA",
    texto:
      "A gente monta um site rápido e claro, feito para o Google e para as respostas de IA entenderem o que a sua empresa faz e onde atende. De lá, a pessoa vai direto para o seu WhatsApp.",
    porta: "#eef1f6",
    tinta: "#0865fe",
    parede: "#4a5c9e",
    placa: "#0a0d1a",
    luz: LUZ,
    tintaPlaca: "#ffffff",
  },
  {
    id: "whatsapp",
    nome: "Clínica Exemplo",
    relogio: "ter 22:41",
    linhas: ["Chamou,", "respondeu."],
    servico: "Atendente de IA no WhatsApp",
    texto:
      "Ela responde na hora, de dia e de noite, com os serviços, preços e horários que você passou. O que ela não sabe, passa para alguém da sua equipe.",
    porta: "#0865fe",
    tinta: "#ffffff",
    parede: "#8d95ab",
    placa: "#eef1f6",
    luz: LUZ_FRIA,
    tintaPlaca: "#0a0d1a",
  },
  {
    id: "ligacao",
    nome: "Conserto Exemplo",
    relogio: "qua 12:20",
    linhas: ["Ligou, caiu,", "a gente volta."],
    servico: "Retorno de ligação perdida",
    texto:
      "Ninguém pôde atender o telefone? Quem ligou recebe uma mensagem no WhatsApp e a conversa continua por lá. Sua equipe fica com o aviso de ligar de volta.",
    porta: "#a9b0be",
    tinta: "#0a0d1a",
    parede: "#2f55ad",
    placa: "#ffe14d",
    luz: LUZ,
    tintaPlaca: "#0a0d1a",
  },
  {
    id: "avaliacao",
    nome: "Estética Exemplo",
    relogio: "sex 18:10",
    linhas: ["Atendeu bem?", "Pergunte."],
    servico: "Pedido de avaliação no Google",
    texto:
      "Depois do serviço, todo cliente recebe o mesmo convite para contar no Google como foi. Ninguém da equipe precisa lembrar de pedir.",
    porta: "#101b3f",
    tinta: "#ffe14d",
    parede: "#b9c0d0",
    placa: "#0865fe",
    luz: LUZ_FRIA,
    tintaPlaca: "#ffffff",
  },
  {
    id: "retorno",
    nome: "Solar Exemplo",
    relogio: "seg 9:02",
    linhas: ["Sumiu?", "A gente lembra."],
    servico: "Reativação de clientes antigos",
    texto:
      "Quem pediu orçamento e parou de responder, ou já comprou uma vez, volta a ouvir de você. Só recebe mensagem quem aceitou receber.",
    porta: "#8db8ff",
    tinta: "#0a0d1a",
    parede: "#6b78ad",
    placa: "#eef1f6",
    luz: LUZ,
    tintaPlaca: "#0865fe",
  },
];

export const CHEGOU = [
  { t: "Conversas respondidas", d: "Com nome, bairro e o que a pessoa precisa." },
  { t: "Visitas na agenda", d: "Nos horários que você liberou." },
  { t: "Ligações para retornar", d: "Com o motivo de cada uma já anotado." },
  { t: "O que a IA não soube", d: "Separado para alguém da equipe responder." },
] as const;

export const ETAPAS = [
  { t: "Conversa", d: "A gente entende o seu negócio e onde o cliente se perde hoje." },
  { t: "Plano", d: "Você recebe por escrito o que vamos fazer e em que ordem." },
  { t: "Construção", d: "Montamos o site, os textos e o atendimento, e testamos com você." },
  { t: "No ar", d: "Publicamos, acompanhamos e ajustamos junto com você." },
] as const;

export const PERGUNTAS = [
  {
    p: "Quanto custa?",
    r: "Depende do que a sua empresa vai usar. O valor é apresentado na conversa de diagnóstico, que é gratuita e sem compromisso.",
  },
  {
    p: "E se a IA não souber responder?",
    r: "Ela passa a conversa para alguém da sua equipe. A atendente só usa as informações que você passou: serviços, preços, horários e regras.",
  },
  { p: "Já tenho site. Preciso trocar?", r: "Não necessariamente. A gente olha o seu site e diz se dá para montar o atendimento em cima dele." },
  {
    p: "Vocês garantem o primeiro lugar no Google?",
    r: "Não, e ninguém pode garantir. O que fazemos é deixar o site rápido, claro e bem estruturado, que é o que o Google e as IAs levam em conta.",
  },
  {
    p: "Quem paga o WhatsApp oficial?",
    r: "O custo cobrado pela Meta fica com a sua empresa, porque depende de quantas mensagens ela troca. O número continua sendo seu.",
  },
  { p: "Atendem fora de São Paulo?", r: "Sim. Ficamos em São Paulo e atendemos o Brasil todo, por WhatsApp e videochamada." },
] as const;
