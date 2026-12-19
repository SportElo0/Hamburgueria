import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import * as site from "./site";

// Junta todo o texto do site (conteúdo + componentes) para conferir as regras de conteúdo.
function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const p = path.join(dir, nome);
    if (statSync(p).isDirectory()) return arquivos(p);
    return /\.(ts|tsx)$/.test(nome) && !nome.endsWith(".test.ts") ? [p] : [];
  });
}
const raiz = path.resolve(import.meta.dirname, "..");
const todoTexto = arquivos(raiz).map((f) => readFileSync(f, "utf8")).join("\n");

describe("regras de conteúdo da GrowLift", () => {
  it("não mostra preço", () => {
    expect(todoTexto).not.toMatch(/R\$\s?\d/);
    expect(todoTexto.toLowerCase()).not.toMatch(/a partir de \d|por mês|\/mês/);
  });

  it("não usa marcas ou clientes reais nos trabalhos", () => {
    for (const nome of ["SemvØ", "Semvo", "Surflife", "Downtown", "El Patron", "Bacchi"]) {
      expect(todoTexto.toLowerCase()).not.toContain(nome.toLowerCase());
    }
    for (const p of site.trabalhos.projetos) expect(p.marca).toMatch(/Exemplo$/);
  });

  it("não traz depoimento, nota ou número de resultado inventado", () => {
    expect(readFileSync(path.join(raiz, "content/site.ts"), "utf8")).not.toMatch(/\d+\s?%/);
    expect(todoTexto.toLowerCase()).not.toMatch(/depoimento|estrelas|clientes atendidos|\+\d+ clientes/);
  });

  it("chama para a agenda oficial e deixa o WhatsApp marcado para confirmar", () => {
    expect(site.links.agenda).toBe("https://calendar.app.google/4qCr5EH53uhESZPf6");
    expect(site.links.whatsapp).toBe("https://wa.me/55NUMERO_A_CONFIRMAR");
  });

  it("escreve GrowLift com L maiúsculo", () => {
    expect(todoTexto).not.toMatch(/Growlift(?!-)/);
  });

  it("não solta jargão que o cliente não entende", () => {
    const visivel = JSON.stringify([site.hero, site.solucoes, site.posicao, site.processo, site.final]);
    for (const termo of ["SEO", "GEO", "follow-up", "reativação", "lead"]) expect(visivel).not.toContain(termo);
  });

  it("toda conversa de exemplo avisa que é exemplo", () => {
    for (const c of [site.conversaTopo, site.conversaAtendimento]) expect(c.legenda).toMatch(/[Ee]xemplo/);
    expect(site.conversaAtendimento.empresa).toMatch(/Exemplo$/);
  });

  it("fica fora do Google enquanto for prévia", () => {
    expect(site.PREVIA).toBe(true);
  });
});
