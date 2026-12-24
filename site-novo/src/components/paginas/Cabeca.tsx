import { ATUALIZADO_EM } from "@/content/site";
import { Migalhas } from "./Migalhas";

const dataBr = new Date(ATUALIZADO_EM + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

/** Abertura das páginas de conteúdo: H1, parágrafo-resumo logo depois e "Atualizado em". */
export function Cabeca({ h1, resumo, caminho, nome }: { h1: string; resumo: string; caminho: string; nome: string }) {
  return (
    <header data-tema="claro" className="pt-28 pb-16 lg:pt-40 lg:pb-24">
      <div className="grade gap-y-8">
        <Migalhas caminho={caminho} nome={nome} />
        <h1 className="t-secao col-span-full lg:col-span-10">{h1}</h1>
        <p className="col-span-full max-w-[40em] text-[clamp(18px,1.45vw,21px)] text-grafite lg:col-span-8">{resumo}</p>
        <p className="col-span-full text-sm text-grafite">
          Atualizado em <time dateTime={ATUALIZADO_EM}>{dataBr}</time>
        </p>
      </div>
    </header>
  );
}
