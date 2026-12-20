// Todo o texto e todos os links do site num lugar só. Para mudar uma frase, mude aqui.
// Regras (conferidas em site.test.ts): sem preço, sem número de resultado, sem prova social
// inventada, sem cliente real. Tudo que é tela de exemplo usa empresa fictícia e diz "Exemplo".

/** Prévia local: deixa a página fora do Google até o Lucas aprovar a publicação. */
export const PREVIA = true;

export const links = {
  agenda: "https://calendar.app.google/4qCr5EH53uhESZPf6",
  // Número do WhatsApp: A CONFIRMAR com o Lucas. Não inventado.
  whatsapp: "https://wa.me/55NUMERO_A_CONFIRMAR",
  email: "contato@growlift.com.br",
  instagram: "https://instagram.com/growlift.ai",
  privacidade: "https://growlift.com.br/privacidade.html",
  termos: "https://growlift.com.br/termos.html",
  site: "https://growlift.com.br",
} as const;

/** Data mostrada em "Atualizado em" e usada no sitemap. Mude quando o conteúdo mudar. */
export const ATUALIZADO_EM = "2026-12-19";

export const meta = {
  titulo: "GrowLift · Site inteligente com atendimento IA no WhatsApp",
  descricao:
    "Site que aparece no Google e nas IAs, responde na hora pelo WhatsApp, retoma quem sumiu e pede avaliação. Para clínicas, assistência técnica e solar.",
};

export const menu = [
  { href: "/#trabalhos", rotulo: "Trabalhos" },
  { href: "/#solucoes", rotulo: "Soluções" },
  { href: "/#processo", rotulo: "Como funciona" },
  { href: "/perguntas-frequentes", rotulo: "Perguntas" },
] as const;

/** Nichos e páginas, para o menu de nichos, o rodapé, o sitemap e os links internos. */
export const nichos = [
  { href: "/clinicas", rotulo: "Clínicas" },
  { href: "/assistencia-tecnica", rotulo: "Assistência técnica" },
  { href: "/ar-condicionado", rotulo: "Ar-condicionado" },
  { href: "/energia-solar", rotulo: "Energia solar" },
] as const;

export const paginasInstitucionais = [
  { href: "/site-inteligente", rotulo: "Site Inteligente" },
  { href: "/quem-somos", rotulo: "Quem somos" },
  { href: "/perguntas-frequentes", rotulo: "Perguntas frequentes" },
  { href: "/diagnostico", rotulo: "Diagnóstico grátis" },
] as const;

export const hero = {
  titulo: "Quem responde primeiro leva o cliente.",
  // Parágrafo-resumo logo depois do H1 (pacote de SEO e GEO do Lucas).
  apoio:
    "A GrowLift monta o Site Inteligente com Atendimento IA para negócios locais: um site que aparece no Google e nas respostas de IA, leva o visitante para o WhatsApp, responde na hora com uma atendente de IA, retoma o orçamento de quem sumiu e pede avaliação no Google depois do atendimento. Atendemos clínicas, assistências técnicas e empresas de energia solar no Brasil todo. A GrowLift é o Lucas e o Antônio, de São Paulo.",
  ctaPrincipal: "Marcar uma conversa",
  ctaSecundario: "Ver como funciona",
};

/** Uma fala da conversa de exemplo. `de: "cliente"` fica à esquerda; `"empresa"`, à direita. */
export type Fala = { de: "cliente" | "empresa"; texto: string; hora: string };

export type Conversa = {
  empresa: string;
  inicial: string;
  falas: Fala[];
  legenda: string;
};

// Topo: a conversa que acontece uma vez quando a página abre.
export const conversaTopo: Conversa = {
  empresa: "Climatize Exemplo",
  inicial: "C",
  legenda: "Exemplo de atendimento. Empresa e nomes fictícios.",
  falas: [
    { de: "cliente", texto: "Oi! Vocês instalam split de 12 mil BTUs? Moro em Campinas.", hora: "22:41" },
    { de: "empresa", texto: "Oi, Rafael! Instalamos sim. É casa ou apartamento?", hora: "22:41" },
    { de: "cliente", texto: "Apartamento, 3º andar.", hora: "22:42" },
    { de: "empresa", texto: "Tenho quinta às 9h ou sexta às 14h para a visita técnica. Qual fica melhor?", hora: "22:42" },
  ],
};

// Soluções: a conversa que roda em repetição (o "vídeo" do atendimento funcionando).
export const conversaAtendimento: Conversa = {
  empresa: "Clínica Exemplo",
  inicial: "C",
  legenda: "Animação de exemplo. Clínica e nomes fictícios.",
  falas: [
    { de: "cliente", texto: "Boa noite! Vocês atendem sábado? Queria marcar uma limpeza.", hora: "23:08" },
    { de: "empresa", texto: "Boa noite, Ana! Atendemos sim, das 8h às 12h. Já é paciente da clínica?", hora: "23:08" },
    { de: "cliente", texto: "Ainda não. Aceitam convênio?", hora: "23:09" },
    { de: "empresa", texto: "Hoje atendemos só particular. Tenho sábado às 9h ou às 10h30. Qual prefere?", hora: "23:09" },
    { de: "cliente", texto: "9h!", hora: "23:10" },
    { de: "empresa", texto: "Pronto, sábado às 9h com a Dra. Exemplo. Te mando um lembrete na sexta.", hora: "23:10" },
  ],
};

export const posicao = {
  // Lida palavra por palavra. As três paradas do caminho aparecem como cenas ao lado.
  frase: "Seu cliente pesquisa no Google, pergunta para uma IA e decide no WhatsApp.",
  fecho: "A GrowLift cuida desse caminho inteiro.",
  paradas: [
    { onde: "Google", cena: "dentista em Moema aberto sábado" },
    { onde: "IA", cena: "A Clínica Exemplo atende sábado de manhã e marca pelo WhatsApp." },
    { onde: "WhatsApp", cena: "Oi! Tem horário sábado?" },
  ],
};

export type Projeto = {
  marca: string;
  ramo: string;
  descricao: string;
  feito: string;
  tema: "clinica" | "clima" | "solar";
};

export const trabalhos = {
  titulo: "Trabalhos.",
  apoio:
    "Cada site nasce do zero, com a cara do negócio. Estes são projetos conceito, com empresas fictícias, para mostrar o jeito de trabalhar.",
  aviso: "Os trabalhos com clientes reais entram aqui quando cada marca autorizar.",
  projetos: [
    {
      marca: "Clínica Exemplo",
      ramo: "Clínica odontológica",
      descricao: "Página calma e clara, com os tratamentos, o horário de atendimento e a agenda direto pelo WhatsApp.",
      feito: "Site, atendimento no WhatsApp, lembrete de consulta",
      tema: "clinica",
    },
    {
      marca: "Climatize Exemplo",
      ramo: "Instalação e conserto de ar-condicionado",
      descricao: "Orçamento de instalação em poucas perguntas e a visita técnica marcada na mesma conversa.",
      feito: "Site, orçamento pelo WhatsApp, visita técnica",
      tema: "clima",
    },
    {
      marca: "Solar Exemplo",
      ramo: "Energia solar",
      descricao: "Explica como funciona sem jargão e pede a conta de luz para a equipe fazer a análise.",
      feito: "Site, atendimento no WhatsApp, pedido de análise",
      tema: "solar",
    },
  ] satisfies Projeto[],
};

export const solucoes = {
  titulo: "O seu WhatsApp responde sozinho.",
  apoio:
    "A GrowLift faz o seu site e deixa o atendimento do WhatsApp rodando. Quem chama recebe resposta na hora, até de madrugada e no fim de semana.",
  faz: [
    "Responde com as informações do seu negócio: serviços, horários, endereço.",
    "Marca o horário ou a visita na mesma conversa.",
    "Chama alguém da sua equipe quando a pergunta pede uma pessoa.",
    "Roda no WhatsApp oficial, com o número da sua empresa.",
  ],
  tituloJunto: "E tudo o que leva a pessoa até essa conversa.",
  junto: [
    {
      nome: "Um site feito para virar conversa",
      selo: "A base de tudo",
      texto: "Rápido e claro no celular. Cada botão leva para o seu WhatsApp, onde o atendimento já está esperando.",
    },
    {
      nome: "Aparecer no Google e nas respostas de IA",
      texto: "Para quem procura o seu serviço na sua cidade encontrar você, e não só o concorrente.",
    },
    {
      nome: "Pedir avaliação para quem foi bem atendido",
      texto: "Depois do atendimento, o cliente recebe o convite para contar no Google como foi. Todo cliente recebe o mesmo convite, sem brinde em troca.",
    },
    {
      nome: "Voltar a falar com quem sumiu",
      texto: "Retoma o orçamento que ficou parado. Só com quem aceitou receber mensagens.",
    },
  ],
};

export const processo = {
  titulo: "Como funciona.",
  apoio: "Quatro passos, sempre com a gente do outro lado. Você aprova cada um antes do próximo.",
  etapas: [
    { nome: "Conversa", texto: "Entendemos o seu negócio e onde o cliente se perde hoje." },
    { nome: "Plano", texto: "Você recebe por escrito o que vamos fazer e em que ordem." },
    { nome: "Construção", texto: "Site, textos e atendimento do WhatsApp montados e testados com você." },
    { nome: "No ar", texto: "Publicamos, acompanhamos e ajustamos com você." },
  ],
};

export { perguntasGerais as perguntas } from "./perguntas";

export const final = {
  titulo: "Vamos conversar sobre o seu site?",
  apoio: "Sem compromisso. Quem responde é o Lucas ou o Antônio.",
  ctaPrincipal: "Marcar uma conversa",
  ctaWhatsapp: "Chamar no WhatsApp",
  cena: [
    { de: "cliente", texto: "Oi! Vi o site de vocês. Dá para conversar essa semana?" },
    { de: "empresa", texto: "Claro! Escolha o melhor horário na agenda." },
  ] as const,
};

export const rodape = {
  cidade: "São Paulo, atendendo o Brasil inteiro",
  legal: "© 2026 GrowLift. 69.611.450 LUCAS CORREA ENNSER, CNPJ 69.611.450/0001-17.",
};
