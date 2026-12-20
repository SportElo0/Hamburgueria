import { Cabecalho } from "@/components/Cabecalho";
import { Rodape } from "@/components/Rodape";
import { BarraWhatsapp } from "@/components/BarraWhatsapp";
import { Pronto } from "@/components/Pronto";
import { Analise } from "@/components/Analise";

// Moldura do site (cabeçalho, rodapé, barra do WhatsApp). Fica num grupo de rotas para que
// a prévia /prototipo-v3 tenha a própria moldura sem mudar nenhum endereço do site.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="absolute -top-20 left-3 z-[100] bg-tinta px-4 py-2.5 font-semibold text-white focus:top-3">Pular para o conteúdo</a>
      <Cabecalho />
      <main id="conteudo">{children}</main>
      <Rodape />
      <BarraWhatsapp />
      <Pronto />
      <Analise />
    </>
  );
}
