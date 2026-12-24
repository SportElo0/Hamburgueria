'use server';

import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { exigirSessao, sair } from '@/lib/sessao';
import { AgendaError, approve, approveWeek, publishNow, runAgenda, unschedule } from '@/lib/agenda';
import { publicOrigin } from '@/lib/origem';
import { redirect } from 'next/navigation';

export interface AgendaActionResult {
  ok: boolean;
  error?: string;
  info?: string;
}

const ID = /^[a-z0-9][a-z0-9-]{2,120}$/;
const QUEM = 'painel';

async function origin() {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return publicOrigin(`${proto}://${host}`);
}

async function run(fn: () => Promise<string | void>): Promise<AgendaActionResult> {
  try {
    const info = await fn();
    revalidatePath('/agenda');
    return { ok: true, info: info || undefined };
  } catch (err) {
    if (err instanceof AgendaError) return { ok: false, error: err.message };
    console.error('agenda', err);
    return { ok: false, error: 'Não foi possível agora. Tente de novo.' };
  }
}

/** quando: "2026-12-14T07:30" in São Paulo time (no daylight saving since 2019). */
export async function approveAction(id: string, legenda: string, quando: string, ia: boolean) {
  await exigirSessao();
  if (!ID.test(id) || typeof legenda !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(quando)) return { ok: false, error: 'Dados inválidos.' };
  return run(() => approve(id, { legenda, quando: `${quando}:00-03:00`, ia: Boolean(ia) }, QUEM));
}

export async function approveWeekAction(semana: string) {
  await exigirSessao();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(semana)) return { ok: false, error: 'Semana inválida.' };
  return run(async () => {
    const r = await approveWeek(semana, QUEM);
    return `${r.ok} posts aprovados e agendados.` + (r.pulados.length ? ` ${r.pulados.length} ficaram de fora porque o horário já passou.` : '');
  });
}

export async function unscheduleAction(id: string) {
  await exigirSessao();
  if (!ID.test(id)) return { ok: false, error: 'Dados inválidos.' };
  return run(() => unschedule(id));
}

export async function publishNowAction(id: string) {
  await exigirSessao();
  if (!ID.test(id)) return { ok: false, error: 'Dados inválidos.' };
  return run(async () => {
    await publishNow(id, QUEM);
    await runAgenda(await origin());
  });
}

/** "Verificar agora": runs the publisher (advances posts being processed by Instagram). */
export async function checkNowAction() {
  await exigirSessao();
  return run(async () => {
    await runAgenda(await origin());
  });
}

export async function logoutAction() {
  await sair();
  redirect('/login');
}
