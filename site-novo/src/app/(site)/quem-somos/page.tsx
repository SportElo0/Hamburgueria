import { Cabeca } from "@/components/paginas/Cabeca";
import { Final } from "@/components/Final";
import { JsonLd } from "@/components/JsonLd";
import { quemSomos } from "@/content/paginas";
import { migalhas, pessoas } from "@/lib/schema";
import { metadados } from "@/lib/metadados";

export const metadata = metadados("/quem-somos", quemSomos.titulo, quemSomos.descricao);

const socios = [
  { nome: "Lucas", texto: "Sócio da GrowLift. Monta os sites, as automações e a atendente de IA, e conversa com cada cliente." },
  { nome: "Antônio", texto: "Sócio da GrowLift. Monta os sites, as automações e a atendente de IA, e conversa com cada cliente." },
];

export default function Pagina() {
  return (
    <>
      <JsonLd dados={[pessoas(), migalhas([{ nome: "Início", caminho: "/" }, { nome: "Quem somos", caminho: "/quem-somos" }])]} />
      <Cabeca h1={quemSomos.h1} resumo={quemSomos.resumo} caminho="/quem-somos" nome="Quem somos" />
      <section data-tema="claro" aria-labelledby="t-socios" className="border-t border-linha py-20 lg:py-28">
        <div className="grade gap-y-12">
          <h2 id="t-socios" className="t-item col-span-full">Quem vai conversar com você</h2>
          {socios.map((s) => (
            <figure key={s.nome} className="col-span-full lg:col-span-5">
              {/* TODO(Lucas): foto real e autorizada. A foto do Antônio exige a autorização da mãe valendo para o site novo. */}
              <div className="grid aspect-[4/5] place-items-end-start border border-dashed border-grafite/40 bg-white p-5 text-sm text-grafite">
                Espaço para a foto real do {s.nome}
              </div>
              <figcaption className="mt-5">
                <h3 className="text-[clamp(26px,2.5vw,40px)] font-semibold leading-none tracking-[-0.04em]">{s.nome}</h3>
                <p className="mt-2 max-w-[30em] text-grafite">{s.texto}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <Final />
    </>
  );
}
