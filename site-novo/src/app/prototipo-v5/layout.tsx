import type { Metadata, Viewport } from "next";
import { SITE_PRODUCAO } from "@/lib/v3/config";
import "./v5.css";

const titulo = "Growlift | Fechado, mas atendendo.";
const descricao =
  "A Growlift monta o site e a atendente de IA que respondem o seu cliente no WhatsApp quando não tem ninguém na empresa. Diagnóstico gratuito.";

// Prévia isolada: fora do Google, com canonical da produção.
export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  robots: { index: false, follow: false },
  alternates: { canonical: SITE_PRODUCAO },
  openGraph: { type: "website", locale: "pt_BR", url: SITE_PRODUCAO, siteName: "Growlift", title: titulo, description: descricao },
};

export const viewport: Viewport = { themeColor: "#0a0d1a" };

export default function PrototipoV5Layout({ children }: { children: React.ReactNode }) {
  return children;
}
