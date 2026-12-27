import { createHash } from 'node:crypto';
import { z } from 'zod';
import { instanteLocal, textoHorario } from './agenda';
import { ator, criarTarefa, dentroDoLimite, registrar, type Ctx } from './contexto';
import { q, tx, um, type Db } from './db';
import type { Empresa } from './empresas';
import { ErroDeUso, NaoEncontrado } from './erros';
import { agendaGoogleDa, apagarEvento, criarEvento, ErroGoogle, googleConfigurado, lerEvento, ocupados, type ConfigReunioes, type Periodo } from './google-agenda';
import { ErroDeFormulario } from './pedidos';
import { hashToken, novoToken } from './segredos';

/**
 * Google Meet conversations booked on the company's site. The visitor fills the request form and chooses one of the
 * free hours on the same screen; the request is saved first and gives a code, and with it the meeting is created in
 * the company's Google Calendar. The team gets the day, the link and the company's answers in one task, instead of
 * having to call back to arrange a time.
 */

export const NOME_ESTADO_REUNIAO = { reservada: 'Marcando', marcada: 'Marcada', realizada: 'Realizada', faltou: 'Não apareceu', cancelada: 'Cancelada', falhou: 'Não marcada' } as const;
export type EstadoReuniao = keyof typeof NOME_ESTADO_REUNIAO;
const MAX_POR_DIA = 20;
const CONVITE_HORAS = 24;
/** Fixed national holidays (day/month). Others are blocked in Google Calendar itself, with an event marked as busy. */
const FERIADOS = new Set(['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25']);

/* ---------- Free hours ---------- */

export interface DiaLivre {
  /** Local date, YYYY-MM-DD. */
  data: string;
  horas: { id: string; texto: string }[];
}

const cruza = (p: Periodo, inicio: Date, fim: Date) => p.inicio < fim && p.fim > inicio;
const horaCurta = (h: string) => `${Number(h.slice(0, 2))}h${h.slice(3) === '00' ? '' : h.slice(3)}`;

/**
 * The hours offered on one date: two or three (setting `por_dia`) out of the ones the team can do, at least two hours
 * apart and, while possible, from different parts of the day. Drawn from the date itself, so every visitor sees the
 * same hours and a booked one is not replaced by another.
 */
export function sortearHoras(possiveis: string[], porDia: number, chave: string): string[] {
  if (!porDia || possiveis.length <= 1) return possiveis;
  const sorte = (x: string) => createHash('sha256').update(`${chave}:${x}`).digest().readUInt32BE(0);
  const quantas = Math.max(1, porDia - (sorte('quantas') % 2));
  const min = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
  const parte = (h: string) => (min(h) < 720 ? 'manhã' : min(h) < 1080 ? 'tarde' : 'noite');
  const fila = [...possiveis].sort((a, b) => sorte(a) - sorte(b));
  const escolhidas: string[] = [];
  const cabe = (h: string) => escolhidas.every((e) => Math.abs(min(e) - min(h)) >= 120);
  while (escolhidas.length < quantas) {
    const h = (escolhidas.length < 2 ? fila.find((x) => cabe(x) && escolhidas.every((e) => parte(e) !== parte(x))) : undefined) ?? fila.find(cabe);
    if (!h) break;
    escolhidas.push(h);
  }
  return escolhidas.sort();
}

/** Every start time the site may offer, before looking at what is taken. */
function candidatos(c: ConfigReunioes, chave: string, fuso: string, agora: Date): { data: string; hora: string; inicio: Date; fim: Date }[] {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: fuso }).format(agora).split('-').map(Number);
  const lista: { data: string; hora: string; inicio: Date; fim: Date }[] = [];
  let uteis = 0;
  for (let n = 0; n <= c.janela_dias; n++) {
    const d = new Date(Date.UTC(hoje[0], hoje[1] - 1, hoje[2] + n));
    const data = d.toISOString().slice(0, 10);
    if (FERIADOS.has(data.slice(5))) continue;
    if (n > 0 && d.getUTCDay() % 6 !== 0) uteis++;
    if (uteis < c.dias_uteis_antes) continue;
    for (const hora of sortearHoras(c.semana[String(d.getUTCDay())] ?? [], c.por_dia, `${chave}:${data}`)) {
      const inicio = instanteLocal(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), Number(hora.slice(0, 2)), Number(hora.slice(3)), fuso);
      // Even with no notice asked, never less than two hours ahead.
      if (inicio.getTime() < agora.getTime() + 2 * 3_600_000) continue;
      lista.push({ data, hora, inicio, fim: new Date(inicio.getTime() + c.duracao_min * 60_000) });
    }
  }
  return lista;
}

/** What the site would offer on the next days if nothing were taken, for the team to check in the settings. */
export const amostraDeHorarios = (empresa: Empresa, config: ConfigReunioes, dias = 8, agora = new Date()) => {
  const porData = Map.groupBy(candidatos(config, empresa.id, empresa.config.regras.fuso, agora), (h) => h.data);
  return [...porData].slice(0, dias).map(([data, hs]) => ({ data, horas: hs.map((h) => horaCurta(h.hora)) }));
};

/** Free hours: what the settings allow, minus what is busy in Google Calendar and what is being booked right now. */
export async function horariosReuniao(empresa: Empresa, agora = new Date()): Promise<DiaLivre[]> {
  const { config, conectada } = await agendaGoogleDa(empresa.id);
  if (!config.ativa || !conectada || !googleConfigurado()) return [];
  const todos = candidatos(config, empresa.id, empresa.config.regras.fuso, agora);
  if (!todos.length) return [];
  const [google, segurando] = await Promise.all([
    ocupados(empresa.id, todos[0].inicio, todos.at(-1)!.fim),
    q<Periodo>(`select inicio, fim from reunioes where empresa_id = $1 and (estado = 'marcada' or (estado = 'reservada' and criado_em > now() - interval '3 minutes')) and fim > now()`, [empresa.id]),
  ]);
  const tomados = [...google, ...segurando];
  const dias = new Map<string, DiaLivre>();
  for (const h of todos) {
    if (tomados.some((p) => cruza(p, h.inicio, h.fim))) continue;
    const dia = dias.get(h.data) ?? { data: h.data, horas: [] };
    dias.set(h.data, dia);
    dia.horas.push({ id: h.inicio.toISOString(), texto: horaCurta(h.hora) });
  }
  return [...dias.values()];
}

/* ---------- The code that ties the choice of day to the request ---------- */

/** Called right after the request is saved. Null when the company does not book meetings on the site. */
export async function abrirConvite(empresa: Empresa, oportunidadeId: string, nome: string): Promise<string | null> {
  const { config, conectada } = await agendaGoogleDa(empresa.id);
  if (!config.ativa || !conectada || !googleConfigurado()) return null;
  const token = `rn_${novoToken(24)}`;
  await q(`insert into convites_reuniao (token_hash, empresa_id, oportunidade_id, nome, expira_em) values ($1, $2, $3, $4, now() + make_interval(hours => $5))`, [hashToken(token), empresa.id, oportunidadeId, nome.trim().slice(0, 80), CONVITE_HORAS]);
  return token;
}

interface Convite {
  token_hash: string;
  oportunidade_id: string;
  contato_id: string;
  nome: string;
  reuniao_id: string | null;
}

async function lerConvite(empresa: Empresa, token: unknown): Promise<Convite> {
  const t = typeof token === 'string' && /^rn_[A-Za-z0-9_-]{20,64}$/.test(token) ? token : null;
  const c = t
    ? await um<Convite>(
        `select v.token_hash, v.oportunidade_id, o.contato_id, v.nome, v.reuniao_id from convites_reuniao v join oportunidades o on o.id = v.oportunidade_id
         where v.empresa_id = $1 and v.token_hash = $2 and v.expira_em > now()`,
        [empresa.id, hashToken(t)],
      )
    : null;
  if (!c) throw new ErroDeUso('Este pedido expirou. Mande o formulário de novo para escolher o dia.', 404);
  return c;
}

async function livresOuNada(empresa: Empresa): Promise<DiaLivre[]> {
  try {
    return await horariosReuniao(empresa);
  } catch (err) {
    if (!(err instanceof ErroGoogle)) throw err;
    console.error('[reunioes] horários:', err.status, err.message);
    return [];
  }
}

async function podeVer(empresa: Empresa, ipHash: string) {
  if (!(await dentroDoLimite(`reuniao-ver:${empresa.id}:${ipHash}`, 30, 600))) throw new ErroDeUso('Muitas tentativas seguidas. Aguarde alguns minutos.', 429);
}

/** Free hours at this very moment, for who has already sent a request (after an hour was taken by someone else). */
export async function horariosDoConvite(empresa: Empresa, token: unknown, ipHash: string): Promise<DiaLivre[]> {
  await lerConvite(empresa, token);
  await podeVer(empresa, ipHash);
  return livresOuNada(empresa);
}

const VALE_MS = 60_000;
const guardados = new Map<string, { ate: number; dias: Promise<DiaLivre[]> }>();

/**
 * Free hours for the calendar shown next to the form, before anything is sent. Only the hours the site offers, never
 * what is in the calendar. Kept for a minute, so many visitors do not become many calls to Google; booking always
 * checks again.
 */
export async function horariosDoSite(empresa: Empresa, ipHash: string, agora = Date.now()): Promise<DiaLivre[]> {
  await podeVer(empresa, ipHash);
  const tem = guardados.get(empresa.id);
  if (tem && tem.ate > agora) return tem.dias;
  const dias = livresOuNada(empresa);
  guardados.set(empresa.id, { ate: agora + VALE_MS, dias });
  dias.catch(() => guardados.delete(empresa.id));
  return dias;
}

/* ---------- Booking ---------- */

const Entrada = z.object({ inicio: z.iso.datetime(), email: z.email().max(120) });

export interface ReuniaoMarcada {
  quando: string;
  inicio: string;
  /** Empty when Google had not finished creating it: it is in the invitation anyway. */
  meet: string;
}

/** The name goes into an e-mail Google sends to whatever address was typed: letters, numbers and simple marks only, no links or phone numbers. */
export const nomeNoConvite = (nome: string) =>
  nome.normalize('NFC').replace(/[^\p{L}\p{N} &'’-]/gu, ' ').replace(/\d{5,}/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).trim();

const resposta = (empresa: Empresa, r: { inicio: Date; link_meet: string }): ReuniaoMarcada => ({ quando: textoHorario(r.inicio, empresa.config.regras.fuso), inicio: r.inicio.toISOString(), meet: r.link_meet });
const ocupado = () => new ErroDeUso('Esse horário acabou de ser marcado. Escolha outro.', 409);

export async function marcarReuniao(empresa: Empresa, token: unknown, entrada: unknown, ipHash: string): Promise<ReuniaoMarcada> {
  const convite = await lerConvite(empresa, token);
  const r = Entrada.safeParse(entrada);
  if (!r.success) {
    const campos = Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.path[0] === 'email' ? 'Confira o e-mail. O convite chega nele.' : 'Escolha um horário.']));
    throw new ErroDeFormulario(campos);
  }
  const inicio = new Date(r.data.inicio);
  const email = r.data.email.toLowerCase();

  // The same person pressing twice (or a lost answer): the meeting they already have, not another one.
  if (convite.reuniao_id) {
    const ja = await um<{ inicio: Date; link_meet: string; estado: EstadoReuniao }>('select inicio, link_meet, estado from reunioes where id = $1', [convite.reuniao_id]);
    if (ja?.estado === 'marcada') return resposta(empresa, ja);
    if (ja?.estado === 'reservada') throw new ErroDeUso('A sua conversa está sendo marcada. Aguarde alguns segundos.', 409);
  }
  if (!(await dentroDoLimite(`reuniao:${empresa.id}:${ipHash}`, 10, 3600))) throw new ErroDeUso('Muitas tentativas seguidas. Aguarde alguns minutos.', 429);

  let livres: DiaLivre[];
  try {
    livres = await horariosReuniao(empresa);
  } catch (err) {
    if (!(err instanceof ErroGoogle)) throw err;
    return semGoogle(empresa, convite, inicio, email, err);
  }
  if (!livres.some((d) => d.horas.some((h) => h.id === inicio.toISOString()))) throw ocupado();
  await conferirMarcadas(empresa.id, convite.contato_id);

  const { config } = await agendaGoogleDa(empresa.id);
  const fim = new Date(inicio.getTime() + config.duracao_min * 60_000);
  // 1. Hold the hour here, with the company's calendar locked for the moment of the check.
  const id = await tx(async (db) => {
    await db.query('select pg_advisory_xact_lock(hashtext($1))', [`reuniao:${empresa.id}`]);
    await q(`update reunioes set estado = 'falhou', atualizado_em = now() where empresa_id = $1 and estado = 'reservada' and criado_em < now() - interval '3 minutes'`, [empresa.id], db);
    // Two presses at the same moment: the second one waits for the first instead of being told the hour is gone.
    if (await um(`select 1 from convites_reuniao v join reunioes r on r.id = v.reuniao_id where v.token_hash = $1 and r.estado in ('reservada', 'marcada')`, [convite.token_hash], db)) {
      throw new ErroDeUso('A sua conversa está sendo marcada. Aguarde alguns segundos.', 409);
    }
    if (await um(`select 1 from reunioes where empresa_id = $1 and estado in ('reservada', 'marcada') and inicio < $3 and fim > $2`, [empresa.id, inicio, fim], db)) throw ocupado();
    if (await um(`select 1 from reunioes where empresa_id = $1 and contato_id = $2 and estado in ('reservada', 'marcada') and fim > now()`, [empresa.id, convite.contato_id], db)) {
      throw new ErroDeUso('Este WhatsApp já tem uma conversa marcada. Para mudar o dia, responda o convite que chegou no seu e-mail.', 409);
    }
    const hoje = await um<{ n: number }>(`select count(*)::int as n from reunioes where empresa_id = $1 and estado <> 'falhou' and criado_em > now() - interval '24 hours'`, [empresa.id], db);
    if (hoje!.n >= MAX_POR_DIA) throw new ErroDeUso('A agenda de hoje fechou para marcações pelo site. Seu pedido já chegou e a equipe combina o dia com você.', 429);
    const nova = await um<{ id: string }>(
      `insert into reunioes (empresa_id, oportunidade_id, contato_id, inicio, fim, email) values ($1, $2, $3, $4, $5, $6) returning id`,
      [empresa.id, convite.oportunidade_id, convite.contato_id, inicio, fim, email],
      db,
    );
    await q('update convites_reuniao set reuniao_id = $2 where token_hash = $1', [convite.token_hash, nova!.id], db);
    return nova!.id;
  });

  // 2. Create it in Google Calendar (outside the transaction: the network can take seconds).
  const evento = `gl${id.replace(/-/g, '')}`;
  const nome = nomeNoConvite(convite.nome);
  let link = '';
  try {
    const ev = await criarEvento(empresa.id, {
      id: evento,
      titulo: `Conversa com a ${empresa.nome}${nome ? `: ${nome}` : ''}`,
      descricao: `Conversa pelo Google Meet com a equipe da ${empresa.nome}. O link está neste convite.\n\nPrecisa mudar o dia? Responda este convite.`,
      inicio,
      fim,
      fuso: empresa.config.regras.fuso,
      convidado: email,
    });
    link = ev.link;
  } catch (err) {
    await q(`update reunioes set estado = 'falhou', atualizado_em = now() where id = $1`, [id]);
    if (!(err instanceof ErroGoogle)) throw err;
    // If it was created after all, the guest must not keep an invitation the team does not know about.
    if (err.incerto) await apagarEvento(empresa.id, evento).catch(() => {});
    return semGoogle(empresa, convite, inicio, email, err);
  }

  // 3. Confirm and hand everything to the team.
  await tx(async (db) => {
    await q(`update reunioes set estado = 'marcada', evento_google = $2, link_meet = $3, atualizado_em = now() where id = $1`, [id, evento, link], db);
    await entregarParaEquipe(db, empresa, convite, { id, inicio, email, link });
  });
  return resposta(empresa, { inicio, link_meet: link });
}

/** The day, the link and the company's answers in one task; the "first contact" task and its alert are no longer needed. */
async function entregarParaEquipe(db: Db, empresa: Empresa, convite: Convite, m: { id: string; inicio: Date; email: string; link: string }) {
  const o = (await um<{ responsavel_id: string | null; necessidade: string; telefone: string; cidade: string; dados: Record<string, unknown> }>(
    `select o.responsavel_id, o.necessidade, c.telefone, c.cidade, c.dados from oportunidades o join contatos c on c.id = o.contato_id where o.empresa_id = $1 and o.id = $2`,
    [empresa.id, convite.oportunidade_id],
    db,
  ))!;
  const antes = await um<{ detalhe: string }>(`update tarefas set concluida_em = now() where empresa_id = $1 and chave = $2 and concluida_em is null returning detalhe`, [empresa.id, `atender:${convite.oportunidade_id}`], db);
  await q(`update trabalhos set estado = 'cancelado', resultado = 'A pessoa marcou a conversa pelo site.', concluido_em = now() where empresa_id = $1 and chave = $2 and estado = 'pendente'`, [empresa.id, `sla:${convite.oportunidade_id}`], db);
  const quando = textoHorario(m.inicio, empresa.config.regras.fuso);
  const rotulos = new Map(empresa.config.campos.map((c) => [c.id, c.rotulo]));
  // The AI summary was left in the first-contact task; its draft of a first message no longer applies.
  const resumo = (antes?.detalhe ?? '').split('\n\n').filter((p) => /^(Resumo da IA|Sugestões): /.test(p));
  const detalhe = [
    [`Google Meet: ${m.link || 'o link está no evento do Google Agenda'}`, `E-mail: ${m.email}`, o.cidade ? `Cidade: ${o.cidade}` : ''].filter(Boolean).join('\n'),
    [...Object.entries(o.dados ?? {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${rotulos.get(k) ?? k}: ${String(v)}`), o.necessidade].filter(Boolean).join('\n'),
    ...resumo,
  ].filter(Boolean).join('\n\n').slice(0, 4000);
  // Due the evening before, so there is time to prepare.
  const prazo = new Date(Math.max(Date.now() + 3_600_000, m.inicio.getTime() - 15 * 3_600_000));
  await criarTarefa(db, empresa.id, { oportunidadeId: convite.oportunidade_id, tipo: 'preparar_reuniao', titulo: `Conversa marcada: ${quando} · ${convite.nome || 'sem nome'}`, detalhe, prazo, responsavelId: o.responsavel_id, chave: `reuniao:${m.id}` });
  await q('update oportunidades set ultima_interacao_em = now() where empresa_id = $1 and id = $2', [empresa.id, convite.oportunidade_id], db);
  await registrar(db, empresa.id, { oportunidadeId: convite.oportunidade_id, contatoId: convite.contato_id, ator: { tipo: 'visitante' }, tipo: 'reuniao_marcada', dados: { quando } });
}

/** Google did not answer: the wish is not lost, the team gets it and the visitor is told the truth. */
async function semGoogle(empresa: Empresa, convite: Convite, inicio: Date, email: string, err: ErroGoogle): Promise<never> {
  console.error('[reunioes] marcar:', err.status, err.message);
  const quando = textoHorario(inicio, empresa.config.regras.fuso);
  await tx(async (db) => {
    const o = await um<{ responsavel_id: string | null }>('select responsavel_id from oportunidades where empresa_id = $1 and id = $2', [empresa.id, convite.oportunidade_id], db);
    await criarTarefa(db, empresa.id, { oportunidadeId: convite.oportunidade_id, tipo: 'combinar_reuniao', titulo: `Marcar à mão a conversa de ${quando} · ${convite.nome || 'sem nome'}`, detalhe: `O Google não respondeu quando a pessoa escolheu ${quando}. Confira no Google Agenda se ela já não está lá; se não estiver, crie a reunião e convide ${email}.`, prazo: new Date(Date.now() + 3_600_000), responsavelId: o?.responsavel_id ?? null, chave: `reuniao-manual:${convite.oportunidade_id}` });
  });
  throw new ErroDeUso('A agenda não respondeu agora. Seu pedido já está com a gente, com o horário que você escolheu, e a equipe confirma com você pelo WhatsApp.', 503);
}

/* ---------- Keeping up with changes made in Google Calendar ---------- */

/** A meeting moved or cancelled in Google Calendar changes here too. Google not answering leaves everything as it is. */
export async function conferirMarcadas(empresaId: string, contatoId?: string) {
  if (!googleConfigurado() || !(await agendaGoogleDa(empresaId)).conectada) return;
  const lista = await q<{ id: string; evento_google: string; inicio: Date; fim: Date; oportunidade_id: string; contato_id: string }>(
    `select id, evento_google, inicio, fim, oportunidade_id, contato_id from reunioes where empresa_id = $1 and estado = 'marcada' and fim > now() and ($2::uuid is null or contato_id = $2) order by inicio limit 15`,
    [empresaId, contatoId ?? null],
  );
  await Promise.all(
    lista.map(async (m) => {
      try {
        const ev = await lerEvento(empresaId, m.evento_google);
        // Not found is not cancelled: the company may have connected another Google account since.
        if (!ev) return;
        if (ev.cancelado) return await tx((db) => encerrar(db, empresaId, m, 'cancelada', { tipo: 'sistema' }));
        const mudou = ev.inicio && ev.fim && ev.fim > ev.inicio && (ev.inicio.getTime() !== m.inicio.getTime() || ev.fim.getTime() !== m.fim.getTime());
        if (mudou || ev.link) await q(`update reunioes set inicio = $2, fim = $3, link_meet = case when $4 <> '' then $4 else link_meet end, atualizado_em = case when $5 then now() else atualizado_em end where id = $1 and estado = 'marcada'`, [m.id, mudou ? ev.inicio : m.inicio, mudou ? ev.fim : m.fim, ev.link, !!mudou]);
      } catch (err) {
        console.error('[reunioes] conferir:', err instanceof ErroGoogle ? `${err.status} ${err.message}` : err);
      }
    }),
  );
}

/* ---------- The team ---------- */

export interface ReuniaoLista {
  id: string;
  oportunidade_id: string;
  inicio: Date;
  fim: Date;
  estado: EstadoReuniao;
  email: string;
  link_meet: string;
  nome: string;
  cidade: string;
  telefone: string;
  /** Already started (computed by the database, so the screens stay pure). */
  passou: boolean;
}

export async function reunioes(ctx: Ctx, de: Date, ate: Date, oportunidadeId?: string): Promise<ReuniaoLista[]> {
  return q<ReuniaoLista>(
    `select r.id, r.oportunidade_id, r.inicio, r.fim, r.estado, r.email, r.link_meet, c.nome, c.cidade, c.telefone, r.inicio < now() as passou
     from reunioes r join contatos c on c.id = r.contato_id
     where r.empresa_id = $1 and r.inicio >= $2 and r.inicio < $3 and r.estado not in ('reservada', 'falhou') and ($4::uuid is null or r.oportunidade_id = $4)
     order by r.inicio limit 200`,
    [ctx.empresaId, de, ate, oportunidadeId ?? null],
  );
}

type Quem = Parameters<typeof registrar>[2]['ator'];
async function encerrar(db: Db, empresaId: string, m: { id: string; oportunidade_id: string; contato_id: string }, estado: 'realizada' | 'faltou' | 'cancelada', quem: Quem) {
  const mudou = await q(`update reunioes set estado = $3, atualizado_em = now() where empresa_id = $1 and id = $2 and estado = 'marcada' returning 1`, [empresaId, m.id, estado], db);
  if (!mudou.length) return;
  await q(`update tarefas set concluida_em = now() where empresa_id = $1 and chave = $2 and concluida_em is null`, [empresaId, `reuniao:${m.id}`], db);
  await registrar(db, empresaId, { oportunidadeId: m.oportunidade_id, contatoId: m.contato_id, ator: quem, tipo: 'reuniao_alterada', dados: { estado } });
}

/** `avisada`: Google told the guest about the cancellation. */
export async function mudarReuniao(ctx: Ctx, id: string, acao: 'realizada' | 'faltou' | 'cancelada'): Promise<{ avisada: boolean }> {
  let avisada = false;
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new NaoEncontrado();
  const m = await um<{ id: string; oportunidade_id: string; contato_id: string; estado: EstadoReuniao; evento_google: string }>('select id, oportunidade_id, contato_id, estado, evento_google from reunioes where empresa_id = $1 and id = $2', [ctx.empresaId, id]);
  if (!m) throw new NaoEncontrado('Conversa não encontrada.');
  if (m.estado !== 'marcada') throw new ErroDeUso('Esta conversa já foi encerrada.');
  if (acao === 'cancelada') {
    // Google first: the guest is only told by Google, so without its answer nothing is marked as cancelled.
    try {
      avisada = await apagarEvento(ctx.empresaId, m.evento_google);
    } catch (err) {
      if (err instanceof ErroGoogle) throw new ErroDeUso('O Google não respondeu e a conversa continua marcada. Tente de novo ou cancele direto no Google Agenda.');
      throw err;
    }
  }
  await tx((db) => encerrar(db, ctx.empresaId, m, acao, ator(ctx)));
  return { avisada };
}

/** Before a contact is deleted: what is in Google Calendar about them goes too (best effort; future guests are told). */
export async function apagarEventosDoContato(empresaId: string, contatoId: string) {
  const lista = await q<{ evento_google: string; futura: boolean }>(`select evento_google, inicio > now() as futura from reunioes where empresa_id = $1 and contato_id = $2 and evento_google <> '' and estado <> 'cancelada' limit 50`, [empresaId, contatoId]);
  await Promise.all(lista.map((m) => apagarEvento(empresaId, m.evento_google, !m.futura).catch((err) => console.error('[reunioes] apagar:', err instanceof ErroGoogle ? err.status : 'erro'))));
}
