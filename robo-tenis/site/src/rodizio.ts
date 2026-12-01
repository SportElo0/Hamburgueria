import { SUPABASE_KEY, SUPABASE_URL } from "./config";

export type Bloco = {
  id: string;
  inicio: string; // AAAA-MM-DD
  fim: string;
  hora_abre: number;
  hora_fecha: number;
  preco_centavos: number;
  academias: { id: string; nome: string; bairro: string | null; endereco: string | null } | null;
};

/** Hoje no fuso de São Paulo, como AAAA-MM-DD. */
export function hojeSP(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

/** Blocos que ainda não acabaram, em ordem. Só leitura pública (as mesmas regras que o app usa). */
export async function carregarRodizio(sinal?: AbortSignal): Promise<Bloco[]> {
  const q = new URLSearchParams({
    select: "id,inicio,fim,hora_abre,hora_fecha,preco_centavos,academias(id,nome,bairro,endereco)",
    fim: `gte.${hojeSP()}`,
    order: "inicio.asc",
  });
  const res = await fetch(`${SUPABASE_URL}/rest/v1/blocos?${q}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    signal: sinal,
  });
  if (!res.ok) throw new Error(`rodizio ${res.status}`);
  const dados = (await res.json()) as Bloco[];
  return dados.filter((b) => b.academias);
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function dataCurta(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MESES[m - 1]}`;
}

export function periodo(b: Pick<Bloco, "inicio" | "fim">): string {
  return `${dataCurta(b.inicio)} – ${dataCurta(b.fim)}`;
}
