import { PaginaDeConteudo } from "@/components/paginas/PaginaDeConteudo";
import { assistencia as pagina } from "@/content/paginas";
import { metadados } from "@/lib/metadados";

export const metadata = metadados(pagina.caminho, pagina.titulo, pagina.descricao);

export default function Pagina() {
  return <PaginaDeConteudo pagina={pagina} nome="Assistência técnica" />;
}
