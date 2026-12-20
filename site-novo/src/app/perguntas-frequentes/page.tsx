import { Cabeca } from "@/components/paginas/Cabeca";
import { Perguntas } from "@/components/Perguntas";
import { Final } from "@/components/Final";
import { JsonLd } from "@/components/JsonLd";
import { faqPagina } from "@/content/paginas";
import { perguntasPorAssunto } from "@/content/perguntas";
import { faq, migalhas } from "@/lib/schema";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("/perguntas-frequentes", faqPagina.titulo, faqPagina.descricao);

// Uma pergunta pode aparecer em mais de um assunto; no schema, entra uma vez só.
const todas = [...new Map(perguntasPorAssunto.flatMap((a) => a.lista).map((q) => [q.p, q])).values()];

export default function Pagina() {
  return (
    <>
      <JsonLd dados={[faq(todas), migalhas([{ nome: "Início", caminho: "/" }, { nome: "Perguntas frequentes", caminho: "/perguntas-frequentes" }])]} />
      <Cabeca h1={faqPagina.h1} resumo={faqPagina.resumo} caminho="/perguntas-frequentes" nome="Perguntas frequentes" />
      <section data-tema="claro" aria-label="Perguntas por assunto" className="border-t border-linha py-20 lg:py-28">
        <div className="grade gap-y-20">
          {perguntasPorAssunto.map((a, i) => (
            <div key={a.titulo} className="col-span-full lg:col-span-10">
              <Perguntas lista={a.lista} titulo={a.titulo} id={`assunto-${i}`} />
            </div>
          ))}
        </div>
      </section>
      <Final />
    </>
  );
}
