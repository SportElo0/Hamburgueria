// Perguntas frequentes (pacote de SEO e GEO do Lucas, 19/12/2026).
// O schema FAQPage de cada página é gerado a partir destas mesmas listas, então só entra
// no schema o que está escrito na página.
// `confirmar: true` = o Lucas ainda vai revisar a resposta (TODO). Aparece na página, marcada no código.

export type Pergunta = { p: string; r: string; confirmar?: boolean };

export const perguntasGerais: Pergunta[] = [
  {
    p: "O que a GrowLift faz?",
    r: "A GrowLift é uma agência de IA e automação de São Paulo que monta o Site Inteligente com Atendimento IA para negócios locais. O site aparece no Google e nas respostas de IA, leva o visitante para o WhatsApp, responde na hora com uma atendente de IA, retoma quem sumiu e pede avaliação no Google.",
  },
  {
    p: "O que é o Site Inteligente com Atendimento IA?",
    r: "É o produto único da GrowLift. Ele junta cinco partes num sistema só: o site do negócio, SEO e GEO para aparecer no Google e nas IAs, uma IA no site que leva o visitante para o WhatsApp, o atendimento automático no WhatsApp e o acompanhamento depois da conversa, com retomada de orçamento e pedido de avaliação.",
  },
  {
    p: "Para quais negócios a GrowLift trabalha?",
    r: "A GrowLift atende principalmente clínicas odontológicas e médicas, assistências técnicas e empresas de ar-condicionado, e empresas de energia solar. São negócios em que o cliente chama várias empresas e fecha com a primeira que responde.",
  },
  {
    p: "Quanto custa o Site Inteligente da GrowLift?",
    r: "O valor depende do tamanho do negócio e do que ele precisa. A GrowLift apresenta o valor na conversa de diagnóstico, que é gratuita e sem compromisso.",
  },
  {
    p: "A GrowLift atende fora de São Paulo?",
    r: "Sim. A GrowLift fica em São Paulo e atende negócios do Brasil todo, à distância, por WhatsApp e videochamada.",
  },
  {
    // Conferido: o site oficial atual (growlift/index.html e termos.html) já diz que não cobra comissão.
    p: "A GrowLift cobra comissão sobre as vendas?",
    r: "Não. A GrowLift não cobra comissão sobre as vendas do cliente.",
  },
  {
    p: "A GrowLift garante o primeiro lugar no Google ou nas IAs?",
    r: "Não. Ninguém controla o ranking do Google nem as respostas do ChatGPT ou do Gemini. O que a GrowLift faz é deixar o site rápido, claro e bem estruturado, e ajudar o negócio a ser citado e bem avaliado, que é o que essas ferramentas levam em conta.",
  },
  {
    p: "O que é GEO?",
    r: "GEO, ou otimização para mecanismos generativos, é o trabalho para um negócio ser citado e recomendado nas respostas de IA, como ChatGPT, Gemini, Perplexity e a visão geral com IA do Google. Ele se apoia no SEO, que é o trabalho para aparecer na busca comum do Google.",
  },
  {
    // TODO(Lucas): confirmar a resposta.
    p: "Como a atendente de IA conversa com o cliente?",
    r: "A atendente de IA conversa em português pelo WhatsApp, usando os serviços, preços e horários que o próprio negócio informa. Quando a pergunta foge do que ela sabe, ela passa a conversa para a equipe.",
    confirmar: true,
  },
  {
    p: "Quem paga o WhatsApp oficial?",
    r: "O custo da API oficial do WhatsApp, cobrado pela Meta, fica com o cliente, porque depende do volume de mensagens de cada negócio.",
  },
  {
    p: "Tem fidelidade? Posso desistir?",
    r: "Depende do plano escolhido. As condições de fidelidade são combinadas na conversa de diagnóstico, antes de qualquer contratação.",
  },
  {
    p: "Eu já tenho site. Preciso trocar?",
    r: "Não precisa. A GrowLift avalia o site atual caso a caso e diz se dá para montar o atendimento com IA em cima dele.",
  },
  {
    p: "Como funciona o diagnóstico grátis?",
    r: "Você responde 3 perguntas e marca uma conversa com o Lucas ou o Antônio. Na conversa, a GrowLift mostra onde o seu atendimento perde clientes e por onde começar.",
  },
];

export const perguntasClinicas: Pergunta[] = [
  {
    // TODO(Lucas): confirmar a resposta.
    p: "A atendente de IA responde dúvidas de saúde?",
    r: "Não. Dúvidas de saúde, diagnóstico e orientação clínica ficam com a equipe da clínica. A atendente de IA cuida de horários, serviços, localização e agendamento.",
    confirmar: true,
  },
  {
    // TODO(Lucas): confirmar a resposta.
    p: "A IA marca a consulta sozinha?",
    r: "A atendente de IA ajuda o paciente a escolher um horário livre e deixa a consulta encaminhada para a agenda da clínica.",
    confirmar: true,
  },
  {
    p: "Funciona para clínica odontológica e médica?",
    r: "Sim. O Site Inteligente da GrowLift é montado para clínicas odontológicas e médicas, com os serviços, horários e regras de cada clínica.",
  },
  {
    p: "Como a clínica pede avaliação no Google sem constranger o paciente?",
    r: "Depois do atendimento, o sistema manda uma mensagem curta no WhatsApp com o link de avaliação. O pedido vai só para quem foi atendido, no momento certo, sem a recepção precisar lembrar.",
  },
];

const perguntaLigacao: Pergunta = {
  p: "O que acontece quando a assistência perde uma ligação?",
  r: "Se o cliente aceitar, ele recebe uma mensagem no WhatsApp e a conversa continua por lá. A equipe ganha a tarefa de ligar de volta, para a ligação perdida não virar cliente perdido.",
};
const perguntaRetomada: Pergunta = {
  p: "E quando o cliente pede orçamento e some?",
  r: "O sistema manda uma mensagem de retomada para quem pediu orçamento e não respondeu, só para quem autorizou receber mensagens.",
};

export const perguntasAssistencia: Pergunta[] = [
  perguntaLigacao,
  {
    // TODO(Lucas): confirmar a resposta.
    p: "O que a atendente de IA pergunta para quem precisa de conserto?",
    r: "Ela pergunta o aparelho, a marca, o defeito e o bairro, para a assistência já chegar no orçamento com as informações certas.",
    confirmar: true,
  },
  perguntaRetomada,
];

export const perguntasArCondicionado: Pergunta[] = [
  {
    // TODO(Lucas): confirmar a resposta.
    p: "Serve para empresa de ar-condicionado?",
    r: "Sim. Para instalação e manutenção de ar-condicionado, a atendente pergunta o tipo de serviço e o modelo, ajuda a agendar a visita técnica e pode lembrar o cliente da próxima manutenção.",
    confirmar: true,
  },
  perguntaLigacao,
  perguntaRetomada,
];

export const perguntasSolar: Pergunta[] = [
  {
    // TODO(Lucas): confirmar a resposta.
    p: "Que informações a atendente de IA pede para orçamento de energia solar?",
    r: "Ela pede os dados que o orçamento precisa, como a média da conta de luz, a cidade e o tipo de imóvel, para a equipe comercial já começar com o lead qualificado.",
    confirmar: true,
  },
  {
    p: "E o cliente que pediu proposta e parou de responder?",
    r: "O sistema retoma a conversa com quem pediu proposta e ficou em silêncio, só para quem autorizou receber mensagens.",
  },
  {
    p: "Por que responder rápido importa tanto em energia solar?",
    r: "Quem pesquisa energia solar costuma pedir orçamento para várias empresas ao mesmo tempo. Quem responde primeiro sai na frente na conversa.",
  },
];

/** Todas as perguntas, para a página /perguntas-frequentes. */
export const perguntasPorAssunto = [
  { titulo: "Geral", lista: perguntasGerais },
  { titulo: "Clínicas", lista: perguntasClinicas },
  { titulo: "Assistência técnica e ar-condicionado", lista: [perguntaLigacao, perguntasAssistencia[1], perguntaRetomada, perguntasArCondicionado[0]] },
  { titulo: "Energia solar", lista: perguntasSolar },
];
