import { createHash } from 'node:crypto';
import { z } from 'zod';
import { ator, exigirAdmin, exigirNaoVisitante, registrar, type Ctx } from './contexto';
import { q, tx, um } from './db';
import { ErroDeUso } from './erros';
import { cifrar, decifrar, novoToken } from './segredos';

/**
 * The company's own Google Calendar, connected once by an admin ("Conectar o Google" in the settings). It is used for
 * three things only: see which hours are busy, create a meeting with its own Google Meet link, and cancel it.
 * The lasting key (refresh token) is stored encrypted and never leaves the server.
 */

/** The narrowest permissions that do the job: events of the person's own calendars, busy hours, and the account's e-mail (shown in the panel). */
export const PERMISSOES = ['https://www.googleapis.com/auth/calendar.events.owned', 'https://www.googleapis.com/auth/calendar.freebusy'];
const PRAZO_MS = 8_000;

const enderecos = () => ({
  login: process.env.GOOGLE_AGENDA_LOGIN_URL || 'https://accounts.google.com/o/oauth2/v2/auth',
  token: `${process.env.GOOGLE_AGENDA_TOKEN_BASE || 'https://oauth2.googleapis.com'}`,
  api: `${process.env.GOOGLE_AGENDA_API_BASE || 'https://www.googleapis.com'}/calendar/v3`,
});
const cliente = () => ({ id: process.env.GOOGLE_AGENDA_CLIENT_ID ?? '', segredo: process.env.GOOGLE_AGENDA_CLIENT_SECRET ?? '' });
/** Both values come from the Google Cloud project and live only in the environment. */
export const googleConfigurado = () => !!cliente().id && !!cliente().segredo && !!process.env.APP_URL;
export const enderecoRetorno = () => `${(process.env.APP_URL ?? '').replace(/\/$/, '')}/api/google/retorno`;

/** Google refused or did not answer. `incerto`: the request may have gone through anyway. */
export class ErroGoogle extends Error {
  constructor(mensagem: string, public status: number, public incerto = false) {
    super(mensagem);
  }
}

/* ---------- Settings of the meetings ---------- */

/** Start times of one weekday, "09:00". */
const Horas = z.array(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)).max(24);
/** Monday to Friday, morning, afternoon and evening: what the draw starts from until the company writes its own hours. */
const HORAS_PADRAO = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '19:00', '20:00'];
export const ConfigReunioes = z.object({
  ativa: z.boolean().default(false),
  /** Weekday ("0" = Sunday) to the start times the team can do. A day not listed has no meetings. */
  semana: z.record(z.string().regex(/^[0-6]$/), Horas).default(() => Object.fromEntries(['1', '2', '3', '4', '5'].map((d) => [d, HORAS_PADRAO]))),
  /** How many of those hours the site offers each day (this many or one less, drawn per date). 0 = all of them. */
  por_dia: z.number().int().min(0).max(8).default(3),
  duracao_min: z.number().int().min(15).max(240).default(45),
  /** Business days between the request and the first day offered: time to study the company. */
  dias_uteis_antes: z.number().int().min(0).max(10).default(2),
  /** How many days ahead the site's calendar goes. */
  janela_dias: z.number().int().min(7).max(60).default(30),
  /** The connected Google account, only to show it in the panel. */
  conta: z.string().max(200).default(''),
  conectado_em: z.string().default(''),
  /** Google stopped accepting the key (access removed, password changed): an admin has to connect again. */
  precisa_reconectar: z.boolean().default(false),
});
export type ConfigReunioes = z.infer<typeof ConfigReunioes>;

export interface AgendaGoogle {
  config: ConfigReunioes;
  conectada: boolean;
}

export async function agendaGoogleDa(empresaId: string): Promise<AgendaGoogle> {
  const l = await um<{ config: unknown; tem: boolean }>(`select config, segredo_cifrado is not null as tem from integracoes where empresa_id = $1 and tipo = 'google_agenda'`, [empresaId]);
  const config = ConfigReunioes.safeParse(l?.config ?? {}).data ?? ConfigReunioes.parse({});
  return { config, conectada: !!l?.tem && !config.precisa_reconectar };
}

async function gravarConfig(empresaId: string, mudar: Partial<ConfigReunioes>, userId: string | null) {
  await q(
    `insert into integracoes (empresa_id, tipo, config, atualizado_por) values ($1, 'google_agenda', $2, $3)
     on conflict (empresa_id, tipo) do update set config = integracoes.config || excluded.config, atualizado_por = coalesce(excluded.atualizado_por, integracoes.atualizado_por), atualizado_em = now()`,
    [empresaId, JSON.stringify(mudar), userId],
  );
}

const Ajustes = ConfigReunioes.pick({ ativa: true, semana: true, por_dia: true, duracao_min: true, dias_uteis_antes: true, janela_dias: true });
export async function salvarAjustesReunioes(ctx: Ctx, entrada: z.input<typeof Ajustes>) {
  exigirAdmin(ctx);
  exigirNaoVisitante(ctx);
  const r = Ajustes.safeParse(entrada);
  if (!r.success) throw new ErroDeUso('Confira os horários e os números das conversas.');
  const semana = Object.fromEntries(Object.entries(r.data.semana).map(([d, hs]) => [d, [...new Set(hs)].sort()]));
  for (const hs of Object.values(semana)) {
    const min = hs.map((h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3)));
    if (min.some((m, i) => i > 0 && m - min[i - 1] < r.data.duracao_min)) throw new ErroDeUso(`Há horários com menos de ${r.data.duracao_min} minutos entre um e outro no mesmo dia.`);
  }
  if (r.data.ativa && !Object.values(semana).some((hs) => hs.length)) throw new ErroDeUso('Escreva pelo menos um horário para ligar a marcação pelo site.');
  await gravarConfig(ctx.empresaId, { ...r.data, semana }, ctx.userId);
}

/* ---------- Connecting the account ---------- */

/** The address of Google's own consent screen, plus what the return must match (kept in a cookie only the server reads). */
export function iniciarConexao(ctx: Ctx): { url: string; bilhete: string } {
  exigirAdmin(ctx);
  exigirNaoVisitante(ctx);
  if (!googleConfigurado()) throw new ErroDeUso('Falta configurar o acesso ao Google no servidor (GOOGLE_AGENDA_CLIENT_ID e GOOGLE_AGENDA_CLIENT_SECRET).');
  const estado = novoToken(24);
  const prova = novoToken(48);
  const p = new URLSearchParams({
    client_id: cliente().id,
    redirect_uri: enderecoRetorno(),
    response_type: 'code',
    scope: ['openid', 'email', ...PERMISSOES].join(' '),
    // offline + consent: Google only gives the lasting key when both are asked for.
    access_type: 'offline',
    prompt: 'consent select_account',
    state: estado,
    code_challenge: createHash('sha256').update(prova).digest('base64url'),
    code_challenge_method: 'S256',
  });
  return { url: `${enderecos().login}?${p}`, bilhete: `${estado}.${prova}.${ctx.empresaId}` };
}

const Chaves = z.object({ access_token: z.string().min(1), expires_in: z.number().default(3600), refresh_token: z.string().optional(), scope: z.string().default(''), id_token: z.string().optional() });

async function pedirChaves(dados: Record<string, string>) {
  let res: Response;
  try {
    res = await fetch(`${enderecos().token}/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: cliente().id, client_secret: cliente().segredo, ...dados }), signal: AbortSignal.timeout(PRAZO_MS) });
  } catch {
    throw new ErroGoogle('O Google não respondeu.', 0);
  }
  const corpo = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  // Only Google's short error code goes on: the answer may carry keys.
  if (!res.ok) throw new ErroGoogle(String(corpo.error ?? 'recusado').slice(0, 60), res.status);
  const r = Chaves.safeParse(corpo);
  if (!r.success) throw new ErroGoogle('resposta inesperada', res.status);
  return r.data;
}

/** The id token came straight from Google over HTTPS, so its content can be read without checking the signature. */
function emailDoIdToken(t: string | undefined): string {
  try {
    const d = JSON.parse(Buffer.from(String(t).split('.')[1], 'base64url').toString('utf8')) as { email?: unknown };
    return typeof d.email === 'string' ? d.email.slice(0, 200) : '';
  } catch {
    return '';
  }
}

export async function concluirConexao(ctx: Ctx, codigo: string, prova: string): Promise<string> {
  exigirAdmin(ctx);
  exigirNaoVisitante(ctx);
  let c: z.infer<typeof Chaves>;
  try {
    c = await pedirChaves({ grant_type: 'authorization_code', code: codigo, code_verifier: prova, redirect_uri: enderecoRetorno() });
  } catch (err) {
    console.error('[google agenda] conexão:', err instanceof ErroGoogle ? err.message : 'erro');
    throw new ErroDeUso('O Google não aceitou a conexão. Tente de novo.');
  }
  // On Google's screen the person may untick a permission.
  const dadas = c.scope.split(' ');
  if (!PERMISSOES.every((p) => dadas.includes(p))) throw new ErroDeUso('Faltou marcar as permissões da agenda na tela do Google. Conecte de novo e deixe as duas marcadas.');
  if (!c.refresh_token) throw new ErroDeUso('O Google não mandou a chave da agenda. Conecte de novo.');
  const conta = emailDoIdToken(c.id_token);
  const segredo = cifrar({ refresh_token: c.refresh_token });
  await tx(async (db) => {
    const config = { conta, conectado_em: new Date().toISOString(), precisa_reconectar: false };
    await q(
      `insert into integracoes (empresa_id, tipo, config, segredo_cifrado, atualizado_por) values ($1, 'google_agenda', $2, $3, $4)
       on conflict (empresa_id, tipo) do update set config = integracoes.config || excluded.config, segredo_cifrado = excluded.segredo_cifrado, atualizado_por = excluded.atualizado_por, atualizado_em = now()`,
      [ctx.empresaId, JSON.stringify(config), segredo, ctx.userId],
      db,
    );
    await registrar(db, ctx.empresaId, { ator: ator(ctx), tipo: 'integracao_alterada', dados: { integracao: 'google_agenda', conectada: true } });
  });
  emUso.delete(ctx.empresaId);
  return conta;
}

/** Forgets the key here and asks Google to cancel it. Meetings already booked stay in the calendar. */
export async function desconectarGoogle(ctx: Ctx) {
  exigirAdmin(ctx);
  exigirNaoVisitante(ctx);
  const l = await um<{ segredo_cifrado: string | null }>(`select segredo_cifrado from integracoes where empresa_id = $1 and tipo = 'google_agenda'`, [ctx.empresaId]);
  await tx(async (db) => {
    await q(`update integracoes set segredo_cifrado = null, config = config || '{"conta": "", "conectado_em": "", "precisa_reconectar": false}'::jsonb, atualizado_por = $2, atualizado_em = now() where empresa_id = $1 and tipo = 'google_agenda'`, [ctx.empresaId, ctx.userId], db);
    await registrar(db, ctx.empresaId, { ator: ator(ctx), tipo: 'integracao_alterada', dados: { integracao: 'google_agenda', conectada: false } });
  });
  emUso.delete(ctx.empresaId);
  const chave = decifrar(l?.segredo_cifrado ?? null).refresh_token;
  if (chave) await fetch(`${enderecos().token}/revoke`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token: chave }), signal: AbortSignal.timeout(PRAZO_MS) }).catch(() => {});
}

/* ---------- Calls ---------- */

/** Short-lived keys kept in memory, never in the database. */
const emUso = new Map<string, { token: string; ate: number }>();

async function chaveDeAcesso(empresaId: string, nova = false): Promise<string> {
  const guardada = emUso.get(empresaId);
  if (!nova && guardada && guardada.ate > Date.now()) return guardada.token;
  const l = await um<{ segredo_cifrado: string | null }>(`select segredo_cifrado from integracoes where empresa_id = $1 and tipo = 'google_agenda'`, [empresaId]);
  const refresh = decifrar(l?.segredo_cifrado ?? null).refresh_token;
  if (!refresh) throw new ErroGoogle('sem conexão', 401);
  try {
    const c = await pedirChaves({ grant_type: 'refresh_token', refresh_token: refresh });
    emUso.set(empresaId, { token: c.access_token, ate: Date.now() + (c.expires_in - 120) * 1000 });
    return c.access_token;
  } catch (err) {
    emUso.delete(empresaId);
    if (err instanceof ErroGoogle && err.message === 'invalid_grant') await avisarReconexao(empresaId, l!.segredo_cifrado!);
    throw err;
  }
}

/** The key died: the site stops offering days and the admins get one alert. */
async function avisarReconexao(empresaId: string, segredo: string) {
  // Only if the key that failed is still the stored one (someone may have just connected again).
  const mudou = await q(`update integracoes set config = config || '{"precisa_reconectar": true}'::jsonb where empresa_id = $1 and tipo = 'google_agenda' and segredo_cifrado = $2 and coalesce(config ->> 'precisa_reconectar', 'false') <> 'true' returning 1`, [empresaId, segredo]);
  if (mudou.length) await q(`insert into notificacoes (empresa_id, user_id, titulo, corpo, link, tipo) values ($1, null, $2, $3, '/painel/configuracoes#reunioes', 'agenda')`, [empresaId, 'O Google Agenda desconectou', 'O site parou de oferecer dias para a conversa. Conecte o Google de novo em Configurações.']);
}

async function chamar(empresaId: string, metodo: string, caminho: string, corpo?: unknown, repetindo = false): Promise<Record<string, unknown>> {
  const token = await chaveDeAcesso(empresaId, repetindo);
  let res: Response;
  try {
    res = await fetch(`${enderecos().api}${caminho}`, { method: metodo, headers: { Authorization: `Bearer ${token}`, ...(corpo ? { 'Content-Type': 'application/json' } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined, signal: AbortSignal.timeout(PRAZO_MS) });
  } catch {
    throw new ErroGoogle('sem resposta', 0, true);
  }
  if (res.status === 401 && !repetindo) return chamar(empresaId, metodo, caminho, corpo, true);
  if (res.status === 204) return {};
  const r = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new ErroGoogle(String((r.error as { message?: unknown } | undefined)?.message ?? 'recusado').slice(0, 200), res.status, res.status >= 500);
  return r;
}

export interface Periodo {
  inicio: Date;
  fim: Date;
}

/** Hours marked as busy in the connected calendar. */
export async function ocupados(empresaId: string, de: Date, ate: Date): Promise<Periodo[]> {
  const r = await chamar(empresaId, 'POST', '/freeBusy', { timeMin: de.toISOString(), timeMax: ate.toISOString(), items: [{ id: 'primary' }] });
  const c = (r.calendars as Record<string, { errors?: unknown[]; busy?: { start: string; end: string }[] }> | undefined)?.primary;
  // Without a clear answer no hour is offered: better none than one that is taken.
  if (!c || c.errors?.length || !Array.isArray(c.busy)) throw new ErroGoogle('agenda sem resposta', 502);
  return c.busy.map((b) => ({ inicio: new Date(b.start), fim: new Date(b.end) }));
}

export interface Evento {
  id: string;
  cancelado: boolean;
  inicio: Date | null;
  fim: Date | null;
  link: string;
  /** Google is still creating the Meet link. */
  pendente: boolean;
}

function lerResposta(r: Record<string, unknown>): Evento {
  const quando = (x: unknown) => {
    const d = new Date(String((x as { dateTime?: unknown } | undefined)?.dateTime ?? ''));
    return Number.isNaN(d.getTime()) ? null : d;
  };
  const conf = r.conferenceData as { createRequest?: { status?: { statusCode?: string } }; entryPoints?: { entryPointType?: string; uri?: string }[] } | undefined;
  const link = String(r.hangoutLink ?? conf?.entryPoints?.find((e) => e.entryPointType === 'video')?.uri ?? '');
  return {
    id: String(r.id ?? ''),
    cancelado: r.status === 'cancelled',
    inicio: quando(r.start),
    fim: quando(r.end),
    // Shown as a button on the site: only Google's own address passes.
    link: /^https:\/\/meet\.google\.com\/[a-z0-9-]+$/i.test(link) ? link : '',
    pendente: conf?.createRequest?.status?.statusCode === 'pending',
  };
}

export async function lerEvento(empresaId: string, id: string): Promise<Evento | null> {
  try {
    return lerResposta(await chamar(empresaId, 'GET', `/calendars/primary/events/${encodeURIComponent(id)}`));
  } catch (err) {
    if (err instanceof ErroGoogle && (err.status === 404 || err.status === 410)) return null;
    throw err;
  }
}

/** Creates the meeting with a new Meet link; Google itself e-mails the invitation to the guest. The id is ours, so repeating the call never creates two. */
export async function criarEvento(empresaId: string, e: { id: string; titulo: string; descricao: string; inicio: Date; fim: Date; fuso: string; convidado: string }): Promise<Evento> {
  const corpo = {
    id: e.id,
    summary: e.titulo,
    description: e.descricao,
    start: { dateTime: e.inicio.toISOString(), timeZone: e.fuso },
    end: { dateTime: e.fim.toISOString(), timeZone: e.fuso },
    attendees: [{ email: e.convidado }],
    guestsCanInviteOthers: false,
    guestsCanModify: false,
    conferenceData: { createRequest: { requestId: e.id, conferenceSolutionKey: { type: 'hangoutsMeet' } } },
    reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 60 }, { method: 'popup', minutes: 10 }] },
  };
  let ev: Evento | null;
  try {
    ev = lerResposta(await chamar(empresaId, 'POST', '/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all', corpo));
  } catch (err) {
    // No clear answer, or "this id already exists": see whether the meeting is there before giving up.
    if (!(err instanceof ErroGoogle) || !(err.incerto || err.status === 409)) throw err;
    ev = await lerEvento(empresaId, e.id);
    if (!ev || ev.cancelado) throw err;
  }
  // The Meet link can take a moment to be ready.
  for (let i = 0; i < 3 && !ev.link && ev.pendente; i++) {
    await new Promise((ok) => setTimeout(ok, 700));
    ev = (await lerEvento(empresaId, e.id).catch(() => null)) ?? ev;
  }
  return ev;
}

/** Removes the meeting from the calendar; Google tells the guest unless `silencioso`. Already gone counts as done; false when it is not in this account (the company connected another one). */
export async function apagarEvento(empresaId: string, id: string, silencioso = false): Promise<boolean> {
  try {
    await chamar(empresaId, 'DELETE', `/calendars/primary/events/${encodeURIComponent(id)}?sendUpdates=${silencioso ? 'none' : 'all'}`);
    return true;
  } catch (err) {
    if (!(err instanceof ErroGoogle) || (err.status !== 404 && err.status !== 410)) throw err;
    return err.status === 410;
  }
}

/* ---------- The settings form ---------- */

/** "9h, 10h, 14h30" (or 9:00, 14:30) to start times. Throws with the part it did not understand. */
export function lerHoras(texto: string, dia: string): string[] {
  return texto.split(/[,;\s]+/).filter(Boolean).map((p) => {
    const m = p.toLowerCase().match(/^(\d{1,2})(?:(?:h|:)(\d{2})?)?$/);
    const h = Number(m?.[1]);
    const min = Number(m?.[2] ?? 0);
    if (!m || h > 23 || min > 59) throw new ErroDeUso(`Não entendi “${p.slice(0, 12)}” em ${dia}. Escreva assim: 9h, 10h, 14h30.`);
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  });
}
export const escreverHoras = (hs: string[] | undefined) => (hs ?? []).map((h) => `${Number(h.slice(0, 2))}h${h.slice(3) === '00' ? '' : h.slice(3)}`).join(', ');
