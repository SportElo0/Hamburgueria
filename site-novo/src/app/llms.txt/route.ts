import { hero, links, nichos, paginasInstitucionais } from "@/content/site";
import { paginasDeConteudo } from "@/content/paginas";
import { SITE } from "@/lib/schema";

export const dynamic = "force-static";

// llms.txt (baixa prioridade): resumo da GrowLift e as páginas principais, gerado do mesmo conteúdo do site.
export function GET() {
  const paginas = paginasDeConteudo.map((p) => `- [${p.h1}](${SITE}${p.caminho}): ${p.descricao}`);
  const outras = paginasInstitucionais.filter((p) => !paginasDeConteudo.some((c) => c.caminho === p.href)).map((p) => `- [${p.rotulo}](${SITE}${p.href})`);
  const texto = [
    "# GrowLift",
    "",
    `> ${hero.apoio}`,
    "",
    `Atende: ${nichos.map((n) => n.rotulo.toLowerCase()).join(", ")}. Valores apresentados na conversa de diagnóstico, que é gratuita.`,
    "",
    "## Páginas principais",
    "",
    ...paginas,
    ...outras,
    "",
    "## Contato",
    "",
    `- Diagnóstico grátis: ${SITE}/diagnostico`,
    `- E-mail: ${links.email}`,
    `- Instagram: ${links.instagram}`,
    "",
  ].join("\n");
  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
