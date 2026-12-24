import { describe, expect, it } from "vitest";
import { contar, descrever, EXPEDIENTE_PADRAO, grade, mensagemDiagnostico } from "./semana";
import { estadoRua, LOJAS, TELAS_POR_LOJA, TELAS_RUA } from "./roteiro";

describe("semana de 168 horas", () => {
  it("segunda a sexta, das 8h às 18h, são 50 horas abertas e 118 fechadas", () => {
    const g = grade(EXPEDIENTE_PADRAO);
    expect(g).toHaveLength(168);
    expect(contar(g)).toBe(50);
    expect(168 - contar(g)).toBe(118);
  });
  it("a conta bate para qualquer expediente", () => {
    for (let abre = 0; abre <= 23; abre++)
      for (let fecha = abre + 1; fecha <= 24; fecha++)
        for (let n = 0; n <= 7; n++) {
          const dias = Array.from({ length: 7 }, (_, i) => i < n);
          expect(contar(grade({ dias, abre, fecha }))).toBe(n * (fecha - abre));
        }
  });
  it("descreve o expediente em português", () => {
    expect(descrever(EXPEDIENTE_PADRAO)).toBe("de segunda a sexta, das 8h às 18h");
    expect(descrever({ dias: [false, true, false, false, false, true, false], abre: 9, fecha: 12 })).toBe("terça e sábado, das 9h às 12h");
    expect(descrever({ dias: Array(7).fill(true), abre: 0, fecha: 24 })).toBe("todos os dias, das 0h às 24h");
    expect(descrever({ dias: Array(7).fill(false), abre: 8, fecha: 18 })).toBe("sem horário fixo");
  });
  it("mensagem do WhatsApp usa o horário escolhido e não inventa quando não há", () => {
    expect(mensagemDiagnostico(descrever(EXPEDIENTE_PADRAO), 50)).toContain("50 das 168 horas da semana (de segunda a sexta, das 8h às 18h)");
    expect(mensagemDiagnostico(null, 0)).toBe("Olá, Growlift! Quero um diagnóstico gratuito. Podemos conversar?");
  });
});

describe("roteiro da rua", () => {
  it("é contínuo: nenhum salto de câmera ou de porta", () => {
    let antes = estadoRua(0);
    for (let s = 0.01; s <= TELAS_RUA; s += 0.01) {
      const e = estadoRua(s);
      expect(Math.abs(e.x - antes.x)).toBeLessThan(0.12);
      expect(Math.abs(e.dentro - antes.dentro)).toBeLessThan(0.12);
      e.portas.forEach((p, i) => expect(Math.abs(p - antes.portas[i])).toBeLessThan(0.06));
      antes = e;
    }
  });
  it("chega em cada loja com a porta fechada, abre e mostra a demonstração", () => {
    for (let i = 0; i < LOJAS; i++) {
      const chega = estadoRua(i * TELAS_POR_LOJA);
      expect(chega.portas[i]).toBe(0);
      expect(chega.x).toBeCloseTo(i, 5);
      const mostra = estadoRua((i + 0.75) * TELAS_POR_LOJA);
      expect(mostra.portas[i]).toBe(1);
      expect(mostra.dentro).toBe(1);
      expect(mostra.demos[i]).toBe(1);
    }
  });
  it("termina de manhã, com a rua inteira aberta", () => {
    const fim = estadoRua(TELAS_RUA);
    expect(fim).toMatchObject({ longe: 1, manha: 1, dentro: 0 });
    expect(fim.portas.every((p) => p === 1)).toBe(true);
  });
});
