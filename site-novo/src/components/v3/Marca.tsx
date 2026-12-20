import { Zigue } from "./icones";

export function Marca({ href = "#topo", icone = true }: { href?: string; icone?: boolean }) {
  return (
    <a className="v3-marca" href={href} aria-label="Growlift, voltar ao início">
      {icone && <Zigue />}
      <span aria-hidden="true">Growlift</span>
    </a>
  );
}
