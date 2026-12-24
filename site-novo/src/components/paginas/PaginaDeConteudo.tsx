import Link from "next/link";
import type { PaginaConteudo } from "@/content/paginas";
import { links, nichos } from "@/content/site";
import { Cabeca } from "./Cabeca";
import { Perguntas } from "../Perguntas";
import { ConversaAnimada } from "../ConversaAnimada";
import { Final } from "../Final";
import { JsonLd } from "../JsonLd";
import { faq, migalhas, servico } from "@/lib/schema";

/** Modelo das páginas de nicho e do produto: resumo, seções, exemplo de conversa, FAQ, links internos. */
export function PaginaDeConteudo({ pagina, nome }: { pagina: PaginaConteudo; nome: string }) {
  return (
    <>
      <JsonLd dados={[servico(pagina), faq(pagina.perguntas), migalhas([{ nome: "Início", caminho: "/" }, { nome, caminho: pagina.caminho }])]} />
      <Cabeca h1={pagina.h1} resumo={pagina.resumo} caminho={pagina.caminho} nome={nome} />

      <section data-tema="claro" aria-label="Como funciona" className="border-t border-linha py-20 lg:py-28">
        <div className="grade gap-y-16">
          <div className="col-span-full lg:col-span-7">
            {pagina.secoes.map((s) => (
              <div key={s.h2} className="mb-14 last:mb-0">
                <h2 className="t-item">{s.h2}</h2>
                {s.texto ? <p className="mt-4 max-w-[40em] text-grafite">{s.texto}</p> : null}
                {s.itens ? (
                  <ul className="mt-6 border-t border-linha">
                    {s.itens.map((it) => (
                      <li key={it.h3} className="border-b border-linha py-5">
                        <h3 className="text-xl font-semibold tracking-[-0.02em]">{it.h3}</h3>
                        <p className="mt-1.5 max-w-[40em] text-grafite">{it.texto}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
          {pagina.conversa ? (
            <figure className="col-span-full justify-self-start lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9 lg:self-start lg:justify-self-end">
              <ConversaAnimada conversa={pagina.conversa} modo="repetir" />
              <figcaption className="mt-3.5 text-sm text-grafite">{pagina.conversa.legenda}</figcaption>
            </figure>
          ) : null}
        </div>
      </section>

      {/* Espaço para mídia real: vídeo da atendente funcionando (a gravar). */}
      <section data-tema="claro" aria-labelledby="perguntas" className="border-t border-linha py-20 lg:py-28">
        <div className="grade gap-y-14">
          <div className="col-span-full lg:col-span-8"><Perguntas lista={pagina.perguntas} /></div>
          <nav aria-label="Páginas relacionadas" className="col-span-full lg:col-span-3 lg:col-start-10">
            <p className="text-sm font-medium text-grafite">Veja também</p>
            <ul className="mt-4 grid gap-2">
              {[...pagina.relacionadas, ...nichos.filter((n) => n.href !== pagina.caminho && !pagina.relacionadas.some((r) => r.href === n.href))].map((r) => (
                <li key={r.href}><Link href={r.href} className="font-semibold text-azul-escuro underline underline-offset-4">{r.rotulo}</Link></li>
              ))}
              <li><a href={links.agenda} target="_blank" rel="noopener" className="font-semibold text-azul-escuro underline underline-offset-4">Marcar uma conversa</a></li>
            </ul>
          </nav>
        </div>
      </section>
      <Final />
    </>
  );
}
