import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import postgres from 'postgres';

/**
 * Tiny JSON document store (copied and trimmed from the Growlift panel).
 * Production: Postgres on Supabase (POSTGRES_URL), table smartball.documentos, one row per document.
 * Local runs and tests: files under PAINEL_DATA_DIR (default .data/).
 * Every write can carry the etag it read, so two runs can never silently overwrite each other.
 */

export class ConflictError extends Error {
  constructor() {
    super('O conteúdo foi alterado ao mesmo tempo por outra pessoa. Recarregue a página e tente de novo.');
  }
}

export interface Doc<T> {
  data: T;
  etag: string;
}

export interface Storage {
  readJSON<T>(key: string): Promise<Doc<T> | null>;
  /** `ifMatch`: etag from the read; `null` = must not exist yet; `undefined` = unconditional. */
  writeJSON<T>(key: string, data: T, ifMatch?: string | null): Promise<string>;
}

const SCHEMA = `
create schema if not exists smartball;
create table if not exists smartball.documentos (
  chave text primary key,
  dados jsonb not null,
  etag text not null,
  atualizado timestamptz not null default now()
);
alter table smartball.documentos enable row level security;
revoke all on schema smartball from anon, authenticated;
revoke all on smartball.documentos from anon, authenticated;
`;

class PostgresStorage implements Storage {
  private sql: postgres.Sql;
  private ready: Promise<void> | null = null;

  constructor(url: string) {
    let clean: URL;
    try {
      clean = new URL(url);
    } catch {
      // The parse error would carry the URL, password included, into the logs.
      throw new Error('POSTGRES_URL inválida.');
    }
    const ssl = process.env.VERCEL ? true : clean.searchParams.get('sslmode') !== 'disable';
    clean.search = '';
    this.sql = postgres(clean.toString(), { ssl: ssl ? 'require' : false, prepare: false, max: 3, idle_timeout: 20, onnotice: () => {} });
  }

  private setup() {
    const create = async () => {
      const [row] = await this.sql<{ ok: boolean }[]>`select to_regclass('smartball.documentos') is not null as ok`;
      if (!row.ok) await this.sql.unsafe(SCHEMA);
    };
    this.ready ??= create()
      .catch(async () => create())
      .catch((err) => {
        this.ready = null;
        throw err;
      });
    return this.ready;
  }

  async readJSON<T>(key: string): Promise<Doc<T> | null> {
    await this.setup();
    const [row] = await this.sql<{ dados: string; etag: string }[]>`select dados::text as dados, etag from smartball.documentos where chave = ${key}`;
    return row ? { data: JSON.parse(row.dados) as T, etag: row.etag } : null;
  }

  async writeJSON<T>(key: string, data: T, ifMatch?: string | null): Promise<string> {
    await this.setup();
    const text = JSON.stringify(data);
    const etag = crypto.randomUUID();
    if (ifMatch === undefined) {
      await this.sql`
        insert into smartball.documentos (chave, dados, etag) values (${key}, ${text}::text::jsonb, ${etag})
        on conflict (chave) do update set dados = excluded.dados, etag = excluded.etag, atualizado = now()`;
      return etag;
    }
    const rows =
      ifMatch === null
        ? await this.sql`insert into smartball.documentos (chave, dados, etag) values (${key}, ${text}::text::jsonb, ${etag}) on conflict (chave) do nothing returning chave`
        : await this.sql`update smartball.documentos set dados = ${text}::text::jsonb, etag = ${etag}, atualizado = now() where chave = ${key} and etag = ${ifMatch} returning chave`;
    if (rows.length === 0) throw new ConflictError();
    return etag;
  }
}

class FileStorage implements Storage {
  constructor(private dir: string) {}
  private file(key: string) {
    if (!/^[a-z0-9/_.-]+$/i.test(key) || key.includes('..')) throw new Error('Chave inválida.');
    return path.join(this.dir, key);
  }
  async readJSON<T>(key: string): Promise<Doc<T> | null> {
    try {
      const raw = JSON.parse(await fs.readFile(this.file(key), 'utf8')) as { data: T; etag: string };
      return raw;
    } catch {
      return null;
    }
  }
  async writeJSON<T>(key: string, data: T, ifMatch?: string | null): Promise<string> {
    const current = await this.readJSON<T>(key);
    if (ifMatch === null && current) throw new ConflictError();
    if (typeof ifMatch === 'string' && current?.etag !== ifMatch) throw new ConflictError();
    const etag = crypto.randomUUID();
    const f = this.file(key);
    await fs.mkdir(path.dirname(f), { recursive: true });
    const tmp = `${f}.${etag}.tmp`;
    await fs.writeFile(tmp, JSON.stringify({ data, etag }));
    await fs.rename(tmp, f);
    return etag;
  }
}

let instance: Storage | null = null;
export function storage(): Storage {
  if (instance) return instance;
  const url = process.env.POSTGRES_URL?.trim();
  if (url) instance = new PostgresStorage(url);
  else if (process.env.VERCEL) throw new Error('Falta a variável POSTGRES_URL na Vercel.');
  else instance = new FileStorage(path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.PAINEL_DATA_DIR || '.data'));
  return instance;
}
