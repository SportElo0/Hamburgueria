import { Topo } from "@/components/v3/Topo";
import { Hero } from "@/components/v3/Hero";
import { Ponte } from "@/components/v3/Ponte";
import { Sistema } from "@/components/v3/Sistema";
import { Diagnostico } from "@/components/v3/Diagnostico";
import { Encerramento } from "@/components/v3/Encerramento";

export default function PrototipoV3() {
  return (
    <div className="v3">
      <a className="v3-skip" href="#v3-conteudo">Pular para o conteúdo</a>
      <Topo />
      <main id="v3-conteudo">
        <Hero />
        <Ponte />
        <Sistema />
        <Diagnostico />
        <Encerramento />
      </main>
    </div>
  );
}
