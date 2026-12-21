import { describe, expect, it } from "vitest";
import { desenhar, estadoDoScroll, PRESET_CELULAR, PRESET_DESKTOP, type Alvo } from "./fita";

const alvo: Alvo = { x: 1100, y: 120, w: 330, h: 52, borda: 2, cursor: { x: 1300, y: 146, h: 20 } };

describe("fita da abertura", () => {
  it("cada trecho da rolagem mexe só no que lhe cabe", () => {
    const a = estadoDoScroll(PRESET_DESKTOP, 0);
    expect(a.sinal).toBe(PRESET_DESKTOP.sinalInicio);
    expect(a.forma).toBe(0);
    expect(estadoDoScroll(PRESET_DESKTOP, 0.3).sinal).toBeCloseTo(PRESET_DESKTOP.sinalFim);
    expect(estadoDoScroll(PRESET_DESKTOP, 0.7).forma).toBe(0);
    expect(estadoDoScroll(PRESET_DESKTOP, 1).forma).toBe(1);
  });

  it("é uma função pura: mesmo progresso, mesmo desenho (ida e volta iguais)", () => {
    const ida = desenhar(PRESET_DESKTOP, estadoDoScroll(PRESET_DESKTOP, 0.55), 1672, 941, alvo);
    const volta = desenhar(PRESET_DESKTOP, estadoDoScroll(PRESET_DESKTOP, 0.55), 1672, 941, alvo);
    expect(volta).toEqual(ida);
  });

  it("no fim, toda a borda está sobre a cápsula da busca e o sinal vira o cursor", () => {
    for (const preset of [PRESET_DESKTOP, PRESET_CELULAR]) {
      const d = desenhar(preset, estadoDoScroll(preset, 1), 1672, 941, alvo);
      for (const p of d.polis)
        for (const [x, y] of p.pts) {
          expect(x).toBeGreaterThanOrEqual(alvo.x - 0.5);
          expect(x).toBeLessThanOrEqual(alvo.x + alvo.w + 0.5);
          expect(y).toBeGreaterThanOrEqual(alvo.y - 0.5);
          expect(y).toBeLessThanOrEqual(alvo.y + alvo.h + 0.5);
        }
      expect(d.sinal.cursor).toBe(1);
      expect(d.sinal.x).toBeCloseTo(alvo.cursor.x);
    }
  });
});
