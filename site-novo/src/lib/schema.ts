// Dados estruturados (JSON-LD) gerados no servidor, a partir do mesmo conteúdo que aparece na página.
import type { Pergunta } from "@/content/perguntas";
import type { PaginaConteudo } from "@/content/paginas";
import { links, meta } from "@/content/site";

export const SITE = links.site;
export const ORG_ID = `${SITE}/#organizacao`;

export function organizacao() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORG_ID,
    name: "GrowLift",
    url: SITE,
    logo: `${SITE}/img/logo.png`,
    image: `${SITE}/img/logo.png`,
    description: meta.descricao,
    email: links.email,
    address: { "@type": "PostalAddress", addressLocality: "São Paulo", addressRegion: "SP", addressCountry: "BR" },
    areaServed: { "@type": "Country", name: "Brasil" },
    // LinkedIn e perfil do Google entram aqui quando existirem.
    sameAs: [links.instagram],
    knowsLanguage: "pt-BR",
  };
}

export function siteWeb() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE}/#site`,
    url: SITE,
    name: "GrowLift",
    inLanguage: "pt-BR",
    publisher: { "@id": ORG_ID },
  };
}

export function faq(lista: Pergunta[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: lista.map((q) => ({ "@type": "Question", name: q.p, acceptedAnswer: { "@type": "Answer", text: q.r } })),
  };
}

export function servico(p: PaginaConteudo) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.servico,
    description: p.resumo,
    url: `${SITE}${p.caminho}`,
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "Country", name: "Brasil" },
    ...(p.publico ? { audience: { "@type": "BusinessAudience", name: p.publico } } : {}),
  };
}

export function pessoas() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${SITE}/quem-somos`,
    about: { "@id": ORG_ID },
    mainEntity: [
      { "@type": "Person", name: "Lucas", jobTitle: "Sócio", worksFor: { "@id": ORG_ID } },
      // Antônio sem sobrenome por enquanto (pedido do Lucas).
      { "@type": "Person", name: "Antônio", jobTitle: "Sócio", worksFor: { "@id": ORG_ID } },
    ],
  };
}

export function migalhas(itens: { nome: string; caminho: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: itens.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.nome, item: `${SITE}${it.caminho}` })),
  };
}
