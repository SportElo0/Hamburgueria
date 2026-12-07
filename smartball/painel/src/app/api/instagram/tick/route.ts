import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { runAgenda } from '@/lib/agenda';
import { publicOrigin } from '@/lib/origem';
import { storage, ConflictError } from '@/lib/storage';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * The agenda's publisher, called every ~10 minutes by a scheduler (cron-job.org).
 * It only publishes posts someone already approved whose time has come, and each post is claimed before it is sent,
 * so calling it more often can never post twice. With PUBLICADOR_SECRET set (CRON_SECRET also works), the call must
 * carry `Authorization: Bearer …`;
 * without it, the route is open but runs at most once a minute.
 */
export async function GET(request: NextRequest) {
  const secret = (process.env.PUBLICADOR_SECRET || process.env.CRON_SECRET || '').trim();
  if (secret) {
    const got = Buffer.from((request.headers.get('authorization') ?? '').trim());
    const want = Buffer.from(`Bearer ${secret}`);
    if (secret.length < 32 || got.length !== want.length || !timingSafeEqual(got, want)) return new NextResponse('Não autorizado', { status: 401 });
  }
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
