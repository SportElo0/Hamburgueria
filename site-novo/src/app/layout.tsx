import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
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
      <body className="font-sans">{children}</body>
    </html>
  );
}
