import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";
import { Rodape } from "@/components/Rodape";
import { Pronto } from "@/components/Pronto";
import { links, nichos } from "@/content/site";

export const metadata = { title: "Página não encontrada | GrowLift", robots: { index: false } };

export default function NaoEncontrada() {
  return (
    <>
    <Cabecalho />
    <main id="conteudo">
    <section data-tema="claro" className="pt-36 pb-28">
      <div className="grade gap-y-8">
        <h1 className="t-mega col-span-full lg:col-span-9">Essa página não existe mais.</h1>
        <p className="col-span-full max-w-[34em] text-grafite lg:col-span-6">O site da GrowLift mudou. Veja por aqui o que você procura:</p>
        <ul className="col-span-full flex flex-wrap gap-3">
          {nichos.map((n) => <li key={n.href}><Link className="btn btn-linha" href={n.href}>{n.rotulo}</Link></li>)}
          <li><Link className="btn btn-linha" href="/site-inteligente">Site Inteligente</Link></li>
          <li><Link className="btn btn-azul" href="/diagnostico">Diagnóstico grátis</Link></li>
        </ul>
        <p className="col-span-full text-grafite">Ou <a className="font-semibold text-azul-escuro underline underline-offset-4" href={links.agenda} target="_blank" rel="noopener">marque uma conversa</a> direto.</p>
      </div>
    </section>
    </main>
    <Rodape />
    <Pronto />
    </>
  );
}
