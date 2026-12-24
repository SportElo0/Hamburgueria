import { Abre } from "@/components/v5/Abre";
import { Entradas } from "@/components/v5/Entradas";
import { SemanaProvider } from "@/components/v5/estado";
import { Fecha } from "@/components/v5/Fecha";
import { Motor } from "@/components/v5/Motor";
import { Etapas, Perguntas, Quem } from "@/components/v5/Resto";
import { Semana } from "@/components/v5/Semana";
import { Topo } from "@/components/v5/Topo";
import { Vitrines } from "@/components/v5/Vitrines";

export default function PrototipoV5() {
  return (
    <div className="v5">
      <a className="v5-pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Topo />
      <SemanaProvider>
        <main id="conteudo">
          <div className="abre" id="topo" data-abre>
            <Abre />
            <Semana />
          </div>
          <Vitrines />
          <Etapas />
          <Quem />
          <Perguntas />
          <Fecha />
        </main>
      </SemanaProvider>
      <Motor />
      <Entradas />
    </div>
  );
}
