// Roteiro da rua: função pura que diz onde está a câmera e quanto cada porta subiu
// para uma posição da rolagem. Mesma posição, mesmo quadro, indo ou voltando.
export const LOJAS = 5;
/** Quanto de rolagem cada loja ocupa, em alturas de tela. */
export const TELAS_POR_LOJA = 1.5;
/** Trecho final: a câmera se afasta e amanhece. */
export const TELAS_MANHA = 1.3;
export const TELAS_RUA = LOJAS * TELAS_POR_LOJA + TELAS_MANHA;

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const suave = (v: number) => {
  const t = limitar(v);
  return t * t * (3 - 2 * t);
};
/** Trecho [a, b] de v, suavizado. */
export const trecho = (v: number, a: number, b: number) => suave((v - a) / (b - a));
export const misturar = (a: number, b: number, t: number) => a + (b - a) * t;

export type EstadoRua = {
  /** Posição da câmera em lojas: 0 = primeira, 1 = segunda... */
  x: number;
  /** 0 = na calçada, 1 = dentro da loja. */
  dentro: number;
  /** Quanto cada porta subiu, 0 a 1. */
  portas: number[];
  /** Andamento da demonstração dentro de cada loja, 0 a 1. */
  demos: number[];
  /** 0 = na calçada, 1 = vista da rua inteira. */
  longe: number;
  /** 0 = noite, 1 = manhã. */
  manha: number;
  /** Loja em que a câmera está. */
  atual: number;
};

/** `telas` = rolagem dentro da rua, em alturas de tela (0 a TELAS_RUA). */
export function estadoRua(telas: number): EstadoRua {
  const t = limitar(telas, 0, TELAS_RUA) / TELAS_POR_LOJA;
  const atual = Math.min(LOJAS - 1, Math.floor(t));
  const q = t - atual;
  const ultima = atual === LOJAS - 1;
  const entra = trecho(q, 0.26, 0.5);
  const sai = ultima ? trecho(q, 0.98, 1.3) : trecho(q, 0.8, 0.94);
  const x = ultima ? atual : atual + trecho(q, 0.84, 1);
  const fimManha = TELAS_MANHA / TELAS_POR_LOJA;
  return {
    x,
    dentro: entra * (1 - sai),
    portas: Array.from({ length: LOJAS }, (_, i) => trecho(t - i, 0.1, 0.4)),
    demos: Array.from({ length: LOJAS }, (_, i) => limitar((t - i - 0.2) / 0.42)),
    longe: trecho(t - LOJAS, 0, fimManha * 0.72),
    manha: trecho(t - LOJAS, 0.05, fimManha * 0.75),
    atual,
  };
}
