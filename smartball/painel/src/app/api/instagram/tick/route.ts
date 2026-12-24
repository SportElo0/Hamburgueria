import { NextResponse, type NextRequest } from 'next/server';
import { createHash, timingSafeEqual } from 'node:crypto';
import { runAgenda } from '@/lib/agenda';
import { publicOrigin } from '@/lib/origem';
import { storage, ConflictError } from '@/lib/storage';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * The agenda's publisher. A pg_cron job in the panel's own Supabase calls it every 5 minutes (see README,
 * "Agendador"); cron-job.org can still call it too.
 * It only publishes posts someone already approved whose time has come, and each post is claimed before it is sent,
 * so calling it more often can never post twice. The call must carry `Authorization: Bearer …` with either
 * PUBLICADOR_SECRET (or CRON_SECRET) from Vercel, or the scheduler's key kept in the database
 * (instagram/chave-agendador.json, made by the database itself, so no person ever copies it).
 * With neither set, the route is open but runs at most once a minute.
 */
export async function GET(request: NextRequest) {
  const secret = (process.env.PUBLICADOR_SECRET || process.env.CRON_SECRET || '').trim();
  const chave = (await storage().readJSON<{ chave?: string }>('instagram/chave-agendador.json'))?.data.chave?.trim() ?? '';
  if (chave.length >= 32 && iguais(tokenOf(request), chave)) return publicar(request);
  if (secret) {
    // Accepts "Bearer <secret>" (any case) or the bare secret, so a small slip in the scheduler's form still works.
    const header = (request.headers.get('authorization') ?? '').trim();
    const token = header.replace(/^bearer\s+/i, '').trim();
    const got = Buffer.from(token);
    const want = Buffer.from(secret);
    // The reason helps set up the scheduler; it never reveals the secret.
    const motivo =
      secret.length < 32
        ? 'a senha do publicador na Vercel tem menos de 32 caracteres'
        : !header
          ? 'falta o cabeçalho Authorization'
          : got.length !== want.length || !timingSafeEqual(got, want)
            ? 'a senha do cabeçalho não confere com a da Vercel'
            : '';
    if (motivo) {
      // Lengths and short hash prefixes tell which side differs without ever logging a secret.
      const h = (b: Buffer) => createHash('sha256').update(b).digest('hex').slice(0, 8);
      console.warn('publicador: não autorizado,', motivo, JSON.stringify({ cabecalho: { tamanho: got.length, hash: h(got), bearer: /^bearer\s/i.test(header) }, vercel: { tamanho: want.length, hash: h(want), fonte: process.env.PUBLICADOR_SECRET ? 'PUBLICADOR_SECRET' : 'CRON_SECRET' } }));
      return new NextResponse(`Não autorizado: ${motivo}.`, { status: 401 });
    }
  }
  return publicar(request);
}

/** The token after "Bearer " (any case), or the bare header. */
function tokenOf(request: NextRequest): string {
  return (request.headers.get('authorization') ?? '').trim().replace(/^bearer\s+/i, '').trim();
}

function iguais(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function publicar(request: NextRequest) {
  const now = Date.now();
  const doc = await storage().readJSON<{ at: number }>('instagram/ultimo-tick.json');
  if (doc && now - doc.data.at < 60_000) return NextResponse.json({ skipped: 'chamado-ha-menos-de-1-minuto' }, { headers: { 'Cache-Control': 'no-store' } });
  try {
    await storage().writeJSON('instagram/ultimo-tick.json', { at: now }, doc ? doc.etag : null);
  } catch (err) {
    if (err instanceof ConflictError) return NextResponse.json({ skipped: 'outra-verificacao-em-andamento' }, { headers: { 'Cache-Control': 'no-store' } });
    throw err;
  }
  const result = await runAgenda(publicOrigin(request.url));
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
