import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Cabecalho } from "@/components/Cabecalho";
import { Rodape } from "@/components/Rodape";
import { BarraWhatsapp } from "@/components/BarraWhatsapp";
import { Pronto } from "@/components/Pronto";
import { Analise } from "@/components/Analise";
import { SITE } from "@/lib/schema";
import "./globals.css";

// Hanken Grotesk servida do próprio site (licença OFL em src/fonts/OFL.txt).
const hanken = localFont({
  src: "../fonts/hanken-grotesk-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/img/logo.png", type: "image/png" }] },
};

export const viewport: Viewport = { themeColor: "#f4f5f7", width: "device-width", initialScale: 1 };

// Marca que há movimento antes do primeiro desenho (evita piscar). Se algo falhar, libera em 3 s.
const scriptMovimento = `(function(){var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: no-preference)').matches){d.classList.add('mov');setTimeout(function(){d.classList.add('mov-pronto')},3000)}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={hanken.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptMovimento }} />
      </head>
      <body className="font-sans">
        <a href="#conteudo" className="absolute -top-20 left-3 z-[100] bg-tinta px-4 py-2.5 font-semibold text-white focus:top-3">Pular para o conteúdo</a>
        <Cabecalho />
        <main id="conteudo">{children}</main>
        <Rodape />
        <BarraWhatsapp />
        <Pronto />
        <Analise />
      </body>
    </html>
  );
}
