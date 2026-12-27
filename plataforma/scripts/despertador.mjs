/**
 * The agenda's alarm clock. Vercel's free plan runs a cron job once a day at most, and the outside pinger (cron-job.org)
 * stopped without telling anyone: on 26/12/2026 two approved posts missed their time. So the panel's own database
 * (Supabase: pg_cron + pg_net) calls /api/instagram/tick every 2 minutes. The route only publishes approved posts.
 *
 * Runs after `next build`, on Vercel production builds only (previews share the database). Never fails the build.
 * CRON_SECRET is kept encrypted in Supabase Vault; the job reads it from there, so it is not in the job's text.
 * Turn it off: DESPERTADOR=0 in Vercel, and `select cron.unschedule('painel-agenda')` in the database.
 */
import { pathToFileURL } from 'node:url';
import postgres from 'postgres';

export const TAREFA = 'painel-agenda';
export const LIMPEZA = 'painel-agenda-limpeza';
export const SEGREDO = 'painel_cron_secret';
export const INTERVALO = '*/2 * * * *';

export function deveLigar(env = process.env) {
  if (env.DESPERTADOR === '0') return { ok: false, motivo: 'desligado por DESPERTADOR=0' };
  if (env.VERCEL !== '1' || env.VERCEL_ENV !== 'production') return { ok: false, motivo: 'só no build de produção da Vercel' };
  const base = (env.PAINEL_URL ?? '').trim().replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(base)) return { ok: false, motivo: 'PAINEL_URL ausente ou sem https' };
  // Same minimum as the route, which refuses anything shorter.
  if ((env.CRON_SECRET ?? '').length < 32) return { ok: false, motivo: 'CRON_SECRET ausente ou curto' };
  if (!env.POSTGRES_URL) return { ok: false, motivo: 'sem POSTGRES_URL' };
  return { ok: true, url: `${base}/api/instagram/tick` };
}

/** The job's SQL. `url` was checked by deveLigar (letters, digits, dots and dashes only), so it needs no escaping. */
export const comando = (url) =>
  `select net.http_get(url := '${url}', headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = '${SEGREDO}')), timeout_milliseconds := 55000)`;

export async function ligar(sql, url, segredo) {
  await sql`create extension if not exists pg_cron`;
  await sql`create extension if not exists pg_net`;
  const [guardado] = await sql`select id from vault.secrets where name = ${SEGREDO}`;
  if (guardado) await sql`select vault.update_secret(${guardado.id}::uuid, ${segredo})`;
  else await sql`select vault.create_secret(${segredo}, ${SEGREDO}, 'Chave do despertador da Agenda')`;
  // Scheduling under the same name replaces the job.
  await sql`select cron.schedule(${TAREFA}, ${INTERVALO}, ${comando(url)})`;
  // pg_cron keeps a line per run forever; one week is enough to look back.
  await sql`select cron.schedule(${LIMPEZA}, '40 6 * * *', 'delete from cron.job_run_details where end_time < now() - interval ''7 days''')`;
}

async function main() {
  const d = deveLigar();
  if (!d.ok) return console.log(`despertador: não ligado (${d.motivo})`);
  let sql;
  try {
    const url = new URL(process.env.POSTGRES_URL);
    url.search = '';
    sql = postgres(url.toString(), { ssl: 'require', prepare: false, max: 1, connect_timeout: 15, onnotice: () => {} });
    await ligar(sql, d.url, process.env.CRON_SECRET);
    console.log(`despertador: ligado, de 2 em 2 minutos (${d.url})`);
  } catch (err) {
    // Only the error code: a message could carry the address or the secret into the build log.
    console.warn(`despertador: NÃO foi possível ligar (${err?.code ?? err?.name ?? 'erro'})`);
  } finally {
    await sql?.end({ timeout: 5 }).catch(() => {});
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
