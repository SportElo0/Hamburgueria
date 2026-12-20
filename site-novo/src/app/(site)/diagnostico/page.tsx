import { Cabeca } from "@/components/paginas/Cabeca";
import { JsonLd } from "@/components/JsonLd";
import { Diagnostico } from "@/components/paginas/Diagnostico";
import { diagnostico } from "@/content/paginas";
import { migalhas } from "@/lib/schema";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("/diagnostico", diagnostico.titulo, diagnostico.descricao);

export default function Pagina() {
  return (
    <>
      <JsonLd dados={migalhas([{ nome: "Início", caminho: "/" }, { nome: "Diagnóstico grátis", caminho: "/diagnostico" }])} />
      <Cabeca h1={diagnostico.h1} resumo={diagnostico.resumo} caminho="/diagnostico" nome="Diagnóstico grátis" />
      <section data-tema="claro" aria-label="Três perguntas" className="border-t border-linha py-20 lg:py-28">
        <div className="grade"><div className="col-span-full lg:col-span-8"><Diagnostico /></div></div>
      </section>
    </>
  );
}
