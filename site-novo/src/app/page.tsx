import { Topo } from "@/components/Topo";
import { Posicao } from "@/components/Posicao";
import { Trabalhos } from "@/components/Trabalhos";
import { Solucoes } from "@/components/Solucoes";
import { Processo } from "@/components/Processo";
import { Perguntas } from "@/components/Perguntas";
import { Final } from "@/components/Final";
import { JsonLd } from "@/components/JsonLd";
import { meta, perguntas } from "@/content/site";
import { faq, organizacao, siteWeb } from "@/lib/schema";
import { metadados } from "@/lib/metadados";
import Link from "next/link";

export const metadata = metadados("/", meta.titulo, meta.descricao);

export default function Inicio() {
  return (
    <>
      <JsonLd dados={[organizacao(), siteWeb(), faq(perguntas)]} />
      <Topo />
      <Posicao />
      <Trabalhos />
      <Solucoes />
      <Processo />
      <section aria-labelledby="perguntas" data-tema="claro" className="py-24 lg:py-40">
        <div className="grade">
          <div className="col-span-full lg:col-span-10">
            <Perguntas lista={perguntas} />
            <p className="mt-8 text-grafite">
              Mais respostas em <Link href="/perguntas-frequentes" className="font-semibold text-azul-escuro underline underline-offset-4">perguntas frequentes</Link>.
            </p>
          </div>
        </div>
      </section>
      <Final />
    </>
  );
}
