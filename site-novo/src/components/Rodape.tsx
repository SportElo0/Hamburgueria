import Image from "next/image";
import Link from "next/link";
import { links, nichos, paginasInstitucionais, rodape } from "@/content/site";

/** Rodapé em azul-noite, com a assinatura GrowLift gigante e todos os nichos (links internos). */
export function Rodape() {
  return (
    <footer className="no-escuro overflow-hidden bg-noite pt-20 text-white lg:pt-28">
      <div className="grade gap-y-10 text-[15px]">
        <Link href="/" className="col-span-full flex items-center gap-3 self-start text-[19px] font-bold tracking-[-0.02em] lg:col-span-3" aria-label="GrowLift, página inicial">
          <Image src="/img/logo.png" alt="" width={36} height={36} className="size-9" />
          GrowLift
        </Link>
        <nav aria-label="Para quem" className="col-span-3 lg:col-span-3">
          <p className="mb-3 text-sm text-texto-noite">Para quem</p>
          <ul className="grid gap-1.5">{nichos.map((n) => <li key={n.href}><Link className="hover:underline hover:underline-offset-4" href={n.href}>{n.rotulo}</Link></li>)}</ul>
        </nav>
        <nav aria-label="GrowLift" className="col-span-3 lg:col-span-3">
          <p className="mb-3 text-sm text-texto-noite">GrowLift</p>
          <ul className="grid gap-1.5">{paginasInstitucionais.map((n) => <li key={n.href}><Link className="hover:underline hover:underline-offset-4" href={n.href}>{n.rotulo}</Link></li>)}</ul>
        </nav>
        <div className="col-span-full lg:col-span-3">
          <p className="mb-3 text-sm text-texto-noite">Contato</p>
          <ul className="grid gap-1.5">
            <li><a className="hover:underline hover:underline-offset-4" href={`mailto:${links.email}`}>{links.email}</a></li>
            <li><a className="hover:underline hover:underline-offset-4" href={links.instagram} target="_blank" rel="noopener">Instagram @growlift.ai</a></li>
            <li className="text-texto-noite">{rodape.cidade}</li>
            <li className="pt-2"><Link className="hover:underline hover:underline-offset-4" href="/privacidade">Política de privacidade</Link></li>
            <li><Link className="hover:underline hover:underline-offset-4" href="/termos">Termos de uso</Link></li>
          </ul>
        </div>
      </div>
      <p aria-hidden="true" className="mx-auto mt-16 max-w-[1440px] select-none px-[clamp(20px,5vw,80px)] text-[clamp(80px,21vw,320px)] font-semibold leading-[0.78] tracking-[-0.07em] text-[#13234a]">GrowLift</p>
      <div className="grade border-t border-linha-noite py-6 text-[13px] text-texto-noite">
        <p className="col-span-full">{rodape.legal}</p>
      </div>
    </footer>
  );
}
