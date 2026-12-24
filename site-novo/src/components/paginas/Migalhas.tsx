import Link from "next/link";

export function Migalhas({ caminho, nome }: { caminho: string; nome: string }) {
  return (
    <nav aria-label="Você está em" className="col-span-full text-sm text-grafite">
      <ol className="flex gap-2">
        <li><Link href="/" className="underline underline-offset-4 hover:text-tinta">Início</Link></li>
        <li aria-hidden="true">/</li>
        <li><a href={caminho} aria-current="page">{nome}</a></li>
      </ol>
    </nav>
  );
}
