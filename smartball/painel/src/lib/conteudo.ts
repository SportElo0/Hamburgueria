import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';

/** One post prepared by the Sunday run in smartball/social/agenda.json (copied into conteudo/ at build time). */
export interface AgendaDraft {
  id: string;
  titulo: string;
  tipo: 'carrossel' | 'imagem';
  arquivos: string[];
  alt: string[];
  legenda: string;
  /** ISO time with offset, São Paulo. */
  quando: string;
  ia: boolean;
  semana?: string;
  formato?: string;
  palavra?: string;
  fontes?: string;
}

export const root = () => path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.CONTEUDO_DIR || 'conteudo');

let cached: AgendaDraft[] | null = null;
export async function agendaDrafts(): Promise<AgendaDraft[]> {
  if (cached && process.env.NODE_ENV === 'production') return cached;
  try {
    const raw = JSON.parse(await fs.readFile(path.join(root(), 'agenda.json'), 'utf8')) as { itens?: AgendaDraft[] };
    cached = raw.itens ?? [];
  } catch {
    cached = [];
  }
  return cached;
}

/** Only files listed in agenda.json are ever read, so a request can never reach anything else. */
export async function readListedFile(rel: string): Promise<Buffer | null> {
  const listed = (await agendaDrafts()).some((d) => d.arquivos.includes(rel));
  if (!listed) return null;
  try {
    return await fs.readFile(path.join(root(), 'arquivos', rel));
  } catch {
    return null;
  }
}
