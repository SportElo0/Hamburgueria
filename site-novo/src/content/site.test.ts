import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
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
// A prévia /prototipo-v3 segue o kit novo (marca escrita "Growlift", estrelas vazias no convite de avaliação).
// Preço e nomes de clientes continuam conferidos nela pelo todoTexto.
const textoSite = arquivos(raiz).filter((f) => !/[\\/](v3|prototipo-v3|v4|prototipo-v4|v5|prototipo-v5)[\\/]/.test(f)).map((f) => readFileSync(f, "utf8")).join("\n");

describe("regras de conteúdo da GrowLift", () => {
  it("não mostra preço", () => {
    expect(todoTexto).not.toMatch(/R\$\s?\d/);
    expect(todoTexto.toLowerCase()).not.toMatch(/a partir de \d|por mês|\/mês/);
  });

  it("não usa marcas ou clientes reais nos trabalhos", () => {
    // Lista de bloqueio guardada só como hash: o repositório é público e não pode citar clientes reais.
    const bloqueados = new Set([
      "a6aa227cf2cf2ff0e61f6b58432cf774b18c32ddbdba460c8de596e3dd57a84c",
      "0f243d9b3c255c0ca1fea6ec305db4dbb09568c9561aee0cba208c3f86f382f0",
      "308301fb06e9ac280c30d7639029b3f962125f1a3140d0c2d34d822381116a5d",
      "6e753a6b0a37cd1032c991ba167cee596db9adca33162ea9e48a0ba86c4daed3",
      "f19deee7f00d4a5bbab784fc97193d4b136d79fe048f931fac6c928dc4cf989f",
    ]);
    const palavras = todoTexto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) ?? [];
    for (const w of new Set(palavras)) {
      expect(bloqueados.has(createHash("sha256").update(w).digest("hex")), w).toBe(false);
    }
    for (const p of site.trabalhos.projetos) expect(p.marca).toMatch(/Exemplo$/);
  });

  it("não traz depoimento, nota ou número de resultado inventado", () => {
    expect(readFileSync(path.join(raiz, "content/site.ts"), "utf8")).not.toMatch(/\d+\s?%/);
    expect(textoSite.toLowerCase()).not.toMatch(/depoimento|estrelas|clientes atendidos|\+\d+ clientes/);
  });

  it("chama para a agenda oficial e deixa o WhatsApp marcado para confirmar", () => {
    expect(site.links.agenda).toBe("https://calendar.app.google/4qCr5EH53uhESZPf6");
    expect(site.links.whatsapp).toBe("https://wa.me/55NUMERO_A_CONFIRMAR");
  });

  it("escreve GrowLift com L maiúsculo", () => {
    expect(textoSite).not.toMatch(/Growlift(?!-)/);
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
