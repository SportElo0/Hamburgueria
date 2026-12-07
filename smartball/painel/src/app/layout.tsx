import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Painel SmartBall AI', template: '%s · SmartBall AI' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-dvh">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 font-bold text-accent">
            <span className="inline-block size-3.5 rounded-full border-2 border-accent bg-lima" aria-hidden="true" />
            SmartBall AI · painel
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
