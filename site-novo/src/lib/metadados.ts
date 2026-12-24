import type { Metadata } from "next";
import { PREVIA } from "@/content/site";

/** Título, descrição, canonical e Open Graph de uma página. */
export function metadados(caminho: string, titulo: string, descricao: string): Metadata {
  return {
    title: { absolute: titulo },
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: "GrowLift",
      url: caminho,
      title: titulo,
      description: descricao,
      // TODO(Lucas): imagem de compartilhamento nova (1200x630) no visual novo. Por enquanto, o logo.
      images: [{ url: "/img/logo.png", width: 512, height: 512, alt: "GrowLift" }],
    },
    twitter: { card: "summary", title: titulo, description: descricao },
    robots: PREVIA ? { index: false, follow: false } : { index: true, follow: true },
  };
}
