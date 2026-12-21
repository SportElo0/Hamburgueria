import { Topo } from "@/components/v4/Topo";
import { Hero } from "@/components/v4/Hero";
import { Encontrado } from "@/components/v4/Encontrado";
import { Fita } from "@/components/v4/Fita";

export default function PrototipoV4() {
  return (
    <div className="v4">
      <a className="v4-skip" href="#v4-conteudo">
        Pular para o conteúdo
      </a>
      <Topo />
      <main id="v4-conteudo">
        <Hero />
        <Encontrado />
      </main>
      <Fita />
    </div>
  );
}
