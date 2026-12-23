// A semana tem 168 horas. Cada posição da grade é uma hora: dia * 24 + hora (0 = segunda).
export const HORAS_SEMANA = 168;
export const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] as const;
const DIAS_LONGOS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"] as const;

export type Expediente = { dias: readonly boolean[]; abre: number; fecha: number };

export const EXPEDIENTE_PADRAO: Expediente = {
  dias: [true, true, true, true, true, false, false],
  abre: 8,
  fecha: 18,
};

export const indice = (dia: number, hora: number) => dia * 24 + hora;

/** Grade de 168 horas a partir do expediente. */
export function grade(e: Expediente): boolean[] {
  return Array.from({ length: HORAS_SEMANA }, (_, i) => {
    const dia = Math.floor(i / 24);
    const hora = i % 24;
    return !!e.dias[dia] && hora >= e.abre && hora < e.fecha;
  });
}

export const contar = (g: readonly boolean[]) => g.reduce((n, aberta) => n + (aberta ? 1 : 0), 0);

/** Descreve o expediente em palavras: "de segunda a sexta, das 8h às 18h". */
export function descrever(e: Expediente): string {
  const ativos = e.dias.flatMap((d, i) => (d ? [i] : []));
  if (ativos.length === 0 || e.fecha <= e.abre) return "sem horário fixo";
  const seguidos = ativos.every((d, i) => i === 0 || d === ativos[i - 1] + 1);
  let dias: string;
  if (ativos.length === 7) dias = "todos os dias";
  else if (ativos.length > 2 && seguidos) dias = `de ${DIAS_LONGOS[ativos[0]]} a ${DIAS_LONGOS[ativos[ativos.length - 1]]}`;
  else {
    const nomes = ativos.map((d) => DIAS_LONGOS[d]);
    dias = nomes.length === 1 ? `só ${nomes[0]}` : `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
  }
  return `${dias}, das ${e.abre}h às ${e.fecha}h`;
}

/** Mensagem pronta do WhatsApp. `horas` = quantas horas alguém atende hoje. */
export function mensagemDiagnostico(descricao: string | null, horas: number): string {
  const inicio = "Olá, Growlift! Quero um diagnóstico gratuito.";
  if (horas <= 0 || horas >= HORAS_SEMANA) return `${inicio} Podemos conversar?`;
  const quando = descricao ? ` (${descricao})` : "";
  return `${inicio} Hoje minha empresa atende ${horas} das 168 horas da semana${quando}. Podemos conversar?`;
}
