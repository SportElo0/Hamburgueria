import type { MetadataRoute } from "next";
import { ATUALIZADO_EM, nichos, paginasInstitucionais } from "@/content/site";
import { SITE } from "@/lib/schema";

export const dynamic = "force-static";

// lastModified real: a data em que o conteúdo das páginas mudou (ATUALIZADO_EM em content/site.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  const caminhos = ["/", ...paginasInstitucionais.map((p) => p.href), ...nichos.map((n) => n.href), "/privacidade", "/termos"];
  return [...new Set(caminhos)].map((c) => ({ url: `${SITE}${c === "/" ? "" : c}`, lastModified: ATUALIZADO_EM }));
}
