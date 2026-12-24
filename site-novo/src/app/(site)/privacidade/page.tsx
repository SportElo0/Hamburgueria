import { readFileSync } from "node:fs";
import path from "node:path";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("/privacidade", "Política de privacidade | GrowLift", "Política de privacidade da GrowLift.");

// TODO(Lucas / revisor-legal): este é o texto em vigor no site atual, copiado sem mudança de conteúdo.
// Ele ainda cita o formulário e o chat do site antigo e precisa ser revisado para o site novo antes de publicar.
const texto = readFileSync(path.join(process.cwd(), "src/content/legal/privacidade.html"), "utf8");

export default function Pagina() {
  return (
    <article data-tema="claro" className="mx-auto max-w-[760px] px-5 pt-32 pb-24 [&_a]:text-azul-escuro [&_a]:underline [&_h1]:text-[clamp(36px,5vw,56px)] [&_h1]:leading-none [&_h1]:font-semibold [&_h1]:tracking-[-0.04em] [&_h2]:mt-11 [&_h2]:text-[22px] [&_h2]:font-semibold [&_li]:text-grafite [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_p]:text-grafite [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
      <p className="mb-8 rounded-xl border border-linha bg-white p-4 text-sm">Prévia: texto em vigor no site atual, ainda a revisar para o site novo.</p>
      <div dangerouslySetInnerHTML={{ __html: texto }} />
    </article>
  );
}
