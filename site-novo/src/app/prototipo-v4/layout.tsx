import type { Metadata } from "next";
import localFont from "next/font/local";
import { SITE_PRODUCAO } from "@/lib/v3/config";
import "./v4.css";
import "./cenas.css";

// Geist (licença OFL), servida do próprio site.
const geist = localFont({
  src: "../../fonts/geist-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-geist",
});

const titulo = "Growlift | Mais clientes. Menos trabalho.";
const descricao =
  "Conectamos seu site, a busca no Google e o atendimento no WhatsApp para atrair clientes e trazer de volta quem já comprou. Faça um diagnóstico gratuito.";

// Prévia isolada: fora do índice, com canonical e Open Graph de produção.
export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  robots: { index: false, follow: false },
  alternates: { canonical: SITE_PRODUCAO },
  openGraph: { type: "website", locale: "pt_BR", url: SITE_PRODUCAO, siteName: "Growlift", title: titulo, description: descricao },
};

export default function PrototipoV4Layout({ children }: { children: React.ReactNode }) {
  return <div className={geist.variable}>{children}</div>;
}
