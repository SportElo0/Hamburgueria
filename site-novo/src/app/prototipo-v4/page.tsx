import { Topo } from "@/components/v4/Topo";
import { Hero } from "@/components/v4/Hero";
import { Sistema } from "@/components/v4/Sistema";
import { Diagnostico } from "@/components/v4/Diagnostico";
import { Encerramento } from "@/components/v4/Encerramento";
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
        <Sistema />
        <p className="v4-frase">
          Seu negócio não precisa de mais ferramentas. <span>Precisa de um sistema que faça tudo funcionar junto.</span>
        </p>
        <Diagnostico />
        <Encerramento />
      </main>
      <Fita />
    </div>
  );
}
