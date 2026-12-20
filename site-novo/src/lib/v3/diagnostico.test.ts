import { describe, expect, it } from "vitest";
import { OPCOES, alternar, linkWhatsApp, mensagem, resumo, type IdOpcao } from "./diagnostico";
import { WHATSAPP, numeroValido } from "./config";

const CINCO = OPCOES.filter((o) => !o.exclusiva).map((o) => o.id);

function subconjuntos(): IdOpcao[][] {
  const todos: IdOpcao[][] = [];
  for (let m = 0; m < 32; m++) todos.push(CINCO.filter((_, i) => m & (1 << i)));
  return todos;
}

describe("diagnóstico", () => {
  it("cobre os 32 subconjuntos dos cinco problemas com mensagem e resumo bem formados", () => {
    const vistos = new Set<string>();
    for (const sub of subconjuntos()) {
      // monta a seleção clicando em ordem embaralhada: o resultado sai na ordem fixa
      let sel: IdOpcao[] = [];
      for (const id of [...sub].reverse()) sel = alternar(sel, id);
      expect(sel).toEqual(sub);
      const m = mensagem(sel);
      vistos.add(m);
      expect(m.startsWith("Olá, Growlift! Quero um diagnóstico gratuito")).toBe(true);
      expect(m.endsWith("Podemos conversar?")).toBe(true);
      expect(m).not.toMatch(/ {2}|,,|\.\.| ,| \.|undefined/);
      for (const id of sub) expect(m).toContain(OPCOES.find((o) => o.id === id)!.acao);
      const r = resumo(sel);
      expect(r.charAt(0)).toBe(r.charAt(0).toUpperCase());
      expect(r).not.toMatch(/undefined| {2}/);
      const link = linkWhatsApp(sel)!;
      expect(link).toBe(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`);
      expect(decodeURIComponent(link.split("text=")[1])).toBe(m);
    }
    expect(vistos.size).toBe(32);
  });

  it("reproduz o estado da referência com as duas primeiras opções", () => {
    const sel = alternar(alternar([], "google"), "whatsapp");
    expect(resumo(sel)).toBe("Visibilidade e atendimento");
    expect(mensagem(sel)).toBe(
      "Olá, Growlift! Quero um diagnóstico gratuito. Preciso de ajuda para aparecer no Google e responder no WhatsApp. Podemos conversar?",
    );
  });

  it("junta três ou mais focos com vírgula e 'e'", () => {
    const sel = CINCO.reduce<IdOpcao[]>((s, id) => alternar(s, id), []);
    expect(resumo(sel)).toBe("Visibilidade, atendimento, conversão, reputação e reativação");
  });

  it("'Ainda não sei' é exclusiva e reversível", () => {
    let sel = alternar(alternar([], "google"), "site");
    sel = alternar(sel, "naosei");
    expect(sel).toEqual(["naosei"]);
    expect(resumo(sel)).toBe("Diagnóstico aberto");
    sel = alternar(sel, "whatsapp");
    expect(sel).toEqual(["whatsapp"]);
    sel = alternar(alternar([], "naosei"), "naosei");
    expect(sel).toEqual([]);
  });

  it("seleciona e desseleciona", () => {
    let sel = alternar([], "avaliacoes");
    expect(sel).toEqual(["avaliacoes"]);
    sel = alternar(sel, "avaliacoes");
    expect(sel).toEqual([]);
    expect(resumo(sel)).toBe("Diagnóstico geral");
  });

  it("valida o número e não inventa destino", () => {
    expect(numeroValido(WHATSAPP)).toBe(true);
    expect(linkWhatsApp([], "11 9999")).toBeNull();
    expect(linkWhatsApp([], "55NUMERO")).toBeNull();
  });
});
