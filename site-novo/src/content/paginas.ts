// Páginas de conteúdo (nichos e o produto). Títulos, metas, H1 e resumos vêm do pacote de
// SEO e GEO do Lucas (19/12/2026). As seções abaixo do resumo explicam em palavras simples.
import type { Conversa } from "./site";
import {
  perguntasArCondicionado,
  perguntasAssistencia,
  perguntasClinicas,
  perguntasGerais,
  perguntasSolar,
  type Pergunta,
} from "./perguntas";

export type Secao = { h2: string; texto?: string; itens?: { h3: string; texto: string }[] };

export type PaginaConteudo = {
  caminho: string;
  titulo: string;
  descricao: string;
  h1: string;
  resumo: string;
  secoes: Secao[];
  conversa?: Conversa;
  perguntas: Pergunta[];
  /** Links internos: satélites e páginas irmãs. */
  relacionadas: { href: string; rotulo: string }[];
  /** Nome do serviço no schema Service (páginas de nicho e /site-inteligente). */
  servico: string;
  publico?: string;
};

const linkProduto = { href: "/site-inteligente", rotulo: "O que vem no Site Inteligente" };

export const siteInteligente: PaginaConteudo = {
  caminho: "/site-inteligente",
  titulo: "Site Inteligente com Atendimento IA | GrowLift",
  descricao:
    "O que vem no Site Inteligente da GrowLift: site rápido, SEO e GEO, IA que leva pro WhatsApp, atendimento automático, avaliações e follow-up.",
  h1: "Site Inteligente com Atendimento IA: o que é e o que vem nele",
  resumo:
    "O Site Inteligente com Atendimento IA é o produto único da GrowLift. Ele junta cinco partes num sistema só: o site do negócio, o trabalho para aparecer no Google e nas IAs (SEO e GEO), uma IA no site que leva o visitante para o WhatsApp, o atendimento automático no WhatsApp e o acompanhamento depois da conversa (retomada de orçamento e pedido de avaliação no Google).",
  servico: "Site Inteligente com Atendimento IA",
  secoes: [
    { h2: "1. Website inteligente", texto: "O site do seu negócio, rápido e claro no celular. Cada botão leva para o seu WhatsApp, onde o atendimento já está esperando." },
    { h2: "2. SEO e GEO", texto: "Em palavras simples: o trabalho para quem procura o seu serviço na sua cidade encontrar você no Google e nas respostas de IA, como o ChatGPT e o Gemini. Ninguém garante posição; o que a gente faz é deixar o site bem feito e fácil de entender para essas ferramentas." },
    { h2: "3. IA no site e atendimento no WhatsApp", texto: "Uma IA no site tira a dúvida de quem está olhando e leva a pessoa para o WhatsApp. Lá, a atendente de IA responde na hora, com as informações que o seu negócio passou, e chama a sua equipe quando precisa." },
    { h2: "4. Sistema de avaliações", texto: "Depois do atendimento, o cliente recebe um convite curto para contar no Google como foi. Todo cliente recebe o mesmo convite, sem brinde em troca." },
    { h2: "5. Follow-up e reativação", texto: "Em palavras simples: voltar a falar com quem pediu orçamento e sumiu. Só com quem aceitou receber mensagens." },
    {
      h2: "Como é a implantação",
      itens: [
        { h3: "Conversa", texto: "Entendemos o seu negócio e onde o cliente se perde hoje." },
        { h3: "Plano", texto: "Você recebe por escrito o que vamos fazer e em que ordem." },
        { h3: "Construção", texto: "Site, textos e atendimento do WhatsApp montados e testados com você." },
        { h3: "No ar", texto: "Publicamos, acompanhamos e ajustamos com você." },
      ],
    },
  ],
  perguntas: perguntasGerais.slice(0, 4),
  relacionadas: [
    { href: "/clinicas", rotulo: "Para clínicas" },
    { href: "/assistencia-tecnica", rotulo: "Para assistência técnica" },
    { href: "/ar-condicionado", rotulo: "Para ar-condicionado" },
    { href: "/energia-solar", rotulo: "Para energia solar" },
  ],
};

export const clinicas: PaginaConteudo = {
  caminho: "/clinicas",
  titulo: "Atendimento com IA no WhatsApp para clínicas | GrowLift",
  descricao:
    "Site e atendente de IA para clínicas odontológicas e médicas: responde na hora, marca consulta, lembra quem sumiu e pede avaliação no Google.",
  h1: "Atendimento com IA no WhatsApp para clínicas",
  resumo:
    "Para clínicas odontológicas e médicas, a GrowLift monta um site que aparece no Google e nas IAs e uma atendente de IA no WhatsApp que responde o paciente na hora, de dia e de noite, com os horários e serviços da clínica. Ela ajuda a marcar a consulta, lembra o paciente que sumiu e pede avaliação no Google depois do atendimento. Dúvidas de saúde ficam com a equipe da clínica.",
  servico: "Atendimento com IA no WhatsApp para clínicas",
  publico: "Clínicas odontológicas e médicas",
  secoes: [
    {
      h2: "O que muda na recepção",
      itens: [
        { h3: "Resposta fora do horário", texto: "O paciente que chama à noite ou no fim de semana recebe resposta na hora, com os horários e serviços da clínica." },
        { h3: "Consulta encaminhada", texto: "A atendente ajuda a escolher um horário livre e deixa a consulta encaminhada para a agenda da clínica." },
        { h3: "Saúde fica com a equipe", texto: "Dúvidas de saúde, diagnóstico e orientação clínica vão para a equipe. A IA não dá orientação clínica." },
      ],
    },
    { h2: "Um site claro, sem promessa", texto: "Tratamentos, equipe, endereço e horário, escritos com cuidado e dentro das regras de publicidade da área da saúde: sem antes e depois e sem promessa de resultado." },
  ],
  conversa: {
    empresa: "Clínica Exemplo",
    inicial: "C",
    legenda: "Exemplo de atendimento. Clínica e nomes fictícios.",
    falas: [
      { de: "cliente", texto: "Boa noite! Vocês atendem sábado?", hora: "23:08" },
      { de: "empresa", texto: "Boa noite, Ana! Atendemos sim, das 8h às 12h. Quer que eu veja um horário?", hora: "23:08" },
      { de: "cliente", texto: "Quero, de manhã cedo.", hora: "23:09" },
      { de: "empresa", texto: "Tenho sábado às 9h. Posso deixar encaminhado para a recepção confirmar?", hora: "23:09" },
    ],
  },
  perguntas: perguntasClinicas,
  relacionadas: [linkProduto, { href: "/perguntas-frequentes", rotulo: "Perguntas frequentes" }],
};

export const assistencia: PaginaConteudo = {
  caminho: "/assistencia-tecnica",
  titulo: "Atendimento com IA para assistência técnica | GrowLift",
  descricao:
    "Para assistências técnicas e conserto de eletrodomésticos: IA responde no WhatsApp na hora, ligação perdida vira conversa e orçamento é retomado.",
  h1: "Atendimento com IA no WhatsApp para assistência técnica",
  resumo:
    "Em assistência técnica, quem precisa de conserto chama várias empresas e fecha com a primeira que responde. A GrowLift monta um site que aparece quando o cliente procura conserto na região e uma atendente de IA no WhatsApp que responde na hora, pega os dados do aparelho e do defeito, transforma ligação perdida em conversa e retoma o orçamento de quem não respondeu.",
  servico: "Atendimento com IA no WhatsApp para assistência técnica",
  publico: "Assistências técnicas e conserto de eletrodomésticos",
  secoes: [
    {
      h2: "Do primeiro oi ao orçamento",
      itens: [
        { h3: "Resposta na hora", texto: "Quem chama recebe resposta enquanto ainda está escolhendo com quem fechar." },
        { h3: "Dados do conserto", texto: "Aparelho, marca, defeito e bairro chegam organizados para o técnico." },
        { h3: "Ligação perdida vira conversa", texto: "Se o cliente aceitar, a conversa continua no WhatsApp e a equipe ganha a tarefa de ligar de volta." },
      ],
    },
  ],
  conversa: {
    empresa: "Conserto Exemplo",
    inicial: "C",
    legenda: "Exemplo de atendimento. Empresa e nomes fictícios.",
    falas: [
      { de: "cliente", texto: "Minha máquina de lavar parou de centrifugar.", hora: "19:32" },
      { de: "empresa", texto: "Oi, Carlos! Qual a capacidade da máquina? E em que bairro você está?", hora: "19:32" },
      { de: "cliente", texto: "11 kg. Moro na Vila Mariana.", hora: "19:33" },
      { de: "empresa", texto: "Anotado. O técnico pode ir amanhã à tarde. Te mando o horário certinho?", hora: "19:33" },
    ],
  },
  perguntas: perguntasAssistencia,
  relacionadas: [{ href: "/ar-condicionado", rotulo: "Empresas de ar-condicionado" }, linkProduto],
};

export const arCondicionado: PaginaConteudo = {
  caminho: "/ar-condicionado",
  titulo: "Atendimento com IA para empresas de ar-condicionado | GrowLift",
  descricao:
    "Para instalação e manutenção de ar-condicionado: IA no WhatsApp responde na hora, agenda visita técnica e lembra o cliente da manutenção.",
  h1: "Atendimento com IA para empresas de ar-condicionado",
  resumo:
    "Para quem instala e faz manutenção de ar-condicionado, a GrowLift monta o site e uma atendente de IA no WhatsApp que responde na hora, pergunta o modelo e o tipo de serviço, ajuda a agendar a visita técnica e lembra o cliente quando chega a hora da próxima manutenção.",
  servico: "Atendimento com IA para empresas de ar-condicionado",
  publico: "Empresas de instalação e manutenção de ar-condicionado",
  secoes: [
    {
      h2: "Instalação, limpeza e conserto",
      itens: [
        { h3: "Tipo de serviço e modelo", texto: "A atendente pergunta o que é preciso: instalação, limpeza ou conserto, e o modelo do aparelho." },
        { h3: "Visita técnica", texto: "Ajuda a escolher o dia da visita na mesma conversa." },
        { h3: "Próxima manutenção", texto: "Pode lembrar o cliente quando chega a hora da manutenção, só para quem aceitou receber mensagens." },
      ],
    },
  ],
  conversa: {
    empresa: "Climatize Exemplo",
    inicial: "C",
    legenda: "Exemplo de atendimento. Empresa e nomes fictícios.",
    falas: [
      { de: "cliente", texto: "Oi! Vocês instalam split de 12 mil BTUs? Moro em Campinas.", hora: "22:41" },
      { de: "empresa", texto: "Oi, Rafael! Instalamos sim. É casa ou apartamento?", hora: "22:41" },
      { de: "cliente", texto: "Apartamento, 3º andar.", hora: "22:42" },
      { de: "empresa", texto: "Tenho quinta às 9h ou sexta às 14h para a visita técnica. Qual fica melhor?", hora: "22:42" },
    ],
  },
  perguntas: perguntasArCondicionado,
  relacionadas: [{ href: "/assistencia-tecnica", rotulo: "Assistência técnica" }, linkProduto],
};

export const solar: PaginaConteudo = {
  caminho: "/energia-solar",
  titulo: "Atendimento com IA para empresas de energia solar | GrowLift",
  descricao:
    "Para integradores de energia solar: site que aparece no Google e nas IAs, IA no WhatsApp que qualifica o lead na hora e retoma quem pediu orçamento.",
  h1: "Atendimento com IA no WhatsApp para empresas de energia solar",
  resumo:
    "Para empresas de energia solar, a GrowLift monta um site que aparece no Google e nas IAs e uma atendente de IA no WhatsApp que responde o interessado na hora, pede as informações que o orçamento precisa (como a conta de luz e o tipo de imóvel) e retoma quem pediu proposta e parou de responder.",
  servico: "Atendimento com IA no WhatsApp para empresas de energia solar",
  publico: "Integradores e empresas de energia solar",
  secoes: [
    {
      h2: "Do interesse à proposta",
      itens: [
        { h3: "Resposta na hora", texto: "Quem pede orçamento para várias empresas recebe a sua resposta primeiro." },
        { h3: "Informações do orçamento", texto: "Média da conta de luz, cidade e tipo de imóvel chegam organizados para a equipe comercial." },
        { h3: "Proposta que ficou parada", texto: "Quem pediu proposta e parou de responder recebe uma retomada, só se aceitou receber mensagens." },
      ],
    },
    { h2: "Sem número inventado", texto: "O site explica como funciona sem prometer economia que não dá para comprovar. Os números vêm da análise da sua equipe, caso a caso." },
  ],
  conversa: {
    empresa: "Solar Exemplo",
    inicial: "S",
    legenda: "Exemplo de atendimento. Empresa e nomes fictícios.",
    falas: [
      { de: "cliente", texto: "Quero entender se energia solar vale a pena pra mim.", hora: "20:15" },
      { de: "empresa", texto: "Oi, Marina! Posso ajudar. É casa ou empresa? E em qual cidade?", hora: "20:15" },
      { de: "cliente", texto: "Casa, em Sorocaba.", hora: "20:16" },
      { de: "empresa", texto: "Se puder, me manda uma foto da última conta de luz. A equipe faz a análise e te retorna.", hora: "20:16" },
    ],
  },
  perguntas: perguntasSolar,
  relacionadas: [linkProduto, { href: "/perguntas-frequentes", rotulo: "Perguntas frequentes" }],
};

export const paginasDeConteudo = [siteInteligente, clinicas, assistencia, arCondicionado, solar];

export const quemSomos = {
  titulo: "Quem somos: Lucas e Antônio | GrowLift, São Paulo",
  descricao:
    "A GrowLift é o Lucas e o Antônio, de São Paulo. Montamos sites, automações e atendimento com IA para negócios locais no Brasil todo.",
  h1: "A GrowLift é o Lucas e o Antônio",
  resumo:
    "A GrowLift é uma agência de IA e automação de São Paulo formada por Lucas e Antônio. Os dois montam os sites, as automações e a atendente de IA, e são eles que conversam com o cliente. Atendemos o Brasil todo, à distância.",
};

export const diagnostico = {
  titulo: "Diagnóstico grátis do seu atendimento | GrowLift",
  descricao: "Responda 3 perguntas e marque uma conversa com o Lucas ou o Antônio. A gente mostra por onde começar no seu negócio.",
  h1: "Diagnóstico grátis do seu atendimento",
  resumo:
    "Responda 3 perguntas rápidas e marque uma conversa com o Lucas ou o Antônio. Na conversa, a gente mostra onde o seu atendimento perde clientes e por onde começar. As respostas ficam só no seu navegador: nada é enviado nem guardado.",
};

export const faqPagina = {
  titulo: "Perguntas frequentes sobre o Site Inteligente | GrowLift",
  descricao:
    "Respostas diretas sobre o Site Inteligente com Atendimento IA da GrowLift: como funciona, implantação, WhatsApp oficial, fidelidade e mais.",
  h1: "Perguntas frequentes",
  resumo:
    "Respostas diretas sobre o Site Inteligente com Atendimento IA da GrowLift. Se a sua dúvida não estiver aqui, ela cabe na conversa de diagnóstico, que é gratuita.",
};
