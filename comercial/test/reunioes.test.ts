import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { paraCampoLocal, textoHorario } from '@/server/agenda';
import { listarAvisos } from '@/server/avisos';
import type { Ctx } from '@/server/contexto';
import { fecharPool, q, um } from '@/server/db';
import { agendaGoogleDa, concluirConexao, desconectarGoogle, iniciarConexao, lerHoras, escreverHoras, salvarAjustesReunioes } from '@/server/google-agenda';
import { limparDadosAntigos } from '@/server/limpeza';
import { excluirContato } from '@/server/oportunidades';
import { receberPedido, type PedidoSalvo } from '@/server/pedidos';
import { abrirConvite, amostraDeHorarios, conferirMarcadas, horariosDoConvite, horariosDoSite, horariosReuniao, marcarReuniao, mudarReuniao, nomeNoConvite, reunioes, sortearHoras } from '@/server/reunioes';
import { contar, meta, novaEmpresa, pedido, unico, type Cenario } from './apoio';
import { GoogleFalso } from './google-falso';

const FUSO = 'America/Sao_Paulo';
const google = new GoogleFalso();
let A: Cenario;
let B: Cenario;
const TODO_DIA = Object.fromEntries(['1', '2', '3', '4', '5'].map((d) => [d, ['09:00', '10:00', '14:30']]));

async function conectar(c: Cenario, ctx: Ctx = c.admin) {
  const { url, bilhete } = iniciarConexao(ctx);
  await fetch(url, { redirect: 'manual' });
  return concluirConexao(ctx, 'codigo-falso', bilhete.split('.')[1]);
}
/** A request sent on the site, with its code to choose the day. */
async function chega(c: Cenario, extra: Parameters<typeof pedido>[0] = {}) {
  const r = (await receberPedido(c.empresa, pedido({ nome: 'Padaria do Bairro', ...extra }), meta())) as PedidoSalvo;
  return { ...r, token: (await abrirConvite(c.empresa, r.oportunidadeId, extra.nome ?? 'Padaria do Bairro'))! };
}
const livre = async (c: Cenario, n = 0) => (await horariosReuniao(c.empresa)).flatMap((d) => d.horas)[n].id;
const marcar = (c: Cenario, token: string, inicio: string, email = 'dono@padaria.com.br') => marcarReuniao(c.empresa, token, { inicio, email }, unico());

beforeAll(async () => {
  const url = await google.ligar();
  Object.assign(process.env, { GOOGLE_AGENDA_CLIENT_ID: 'cliente-falso', GOOGLE_AGENDA_CLIENT_SECRET: 'segredo-falso', GOOGLE_AGENDA_LOGIN_URL: `${url}/login`, GOOGLE_AGENDA_TOKEN_BASE: url, GOOGLE_AGENDA_API_BASE: url });
  A = await novaEmpresa('Growlift Teste');
  B = await novaEmpresa('Outra Empresa');
  await conectar(A);
  await salvarAjustesReunioes(A.admin, { ativa: true, semana: TODO_DIA, duracao_min: 45, por_dia: 0, dias_uteis_antes: 2, janela_dias: 30 });
});
beforeEach(() => {
  google.eventos.clear();
  Object.assign(google, { ocupado: [], chamadas: [], aoCriar: 'normal', aoApagar: 'normal', foraDoAr: false, chaveMorta: false, semChaveLonga: false });
});
afterAll(async () => {
  await google.desligar();
  await fecharPool();
});

describe('conectar o Google', () => {
  it('pede só as permissões da agenda e guarda a chave cifrada', async () => {
    const { url, bilhete } = iniciarConexao(A.admin);
    const p = new URL(url).searchParams;
    expect(p.get('scope')).toBe('openid email https://www.googleapis.com/auth/calendar.events.owned https://www.googleapis.com/auth/calendar.freebusy');
    expect(p.get('access_type')).toBe('offline');
    expect(p.get('redirect_uri')).toBe('http://localhost:3100/api/google/retorno');
    expect(url).not.toContain(bilhete.split('.')[1]);
    const l = await um<{ segredo_cifrado: string; config: object }>(`select segredo_cifrado, config from integracoes where empresa_id = $1 and tipo = 'google_agenda'`, [A.empresa.id]);
    expect(l!.segredo_cifrado).toMatch(/^v1\./);
    expect(JSON.stringify(l)).not.toContain('chave-longa-falsa');
    expect(await agendaGoogleDa(A.empresa.id)).toMatchObject({ conectada: true, config: { conta: 'growlift.teste@gmail.com' } });
  });

  it('recusa vendedor, visitante, código de outra tentativa e permissão desmarcada', async () => {
    expect(() => iniciarConexao(B.vendedor)).toThrow(/administrador/);
    expect(() => iniciarConexao({ ...B.admin, visitante: true })).toThrow(/demonstração/);
    iniciarConexao(B.admin);
    await expect(concluirConexao(B.admin, 'codigo-falso', 'prova-de-outra-tentativa')).rejects.toThrow(/não aceitou/);
    const escopo = google.escopo;
    google.escopo = 'openid email https://www.googleapis.com/auth/calendar.freebusy';
    await expect(conectar(B)).rejects.toThrow(/permissões/);
    google.escopo = escopo;
    google.semChaveLonga = true;
    await expect(conectar(B)).rejects.toThrow(/não mandou a chave/);
    expect((await agendaGoogleDa(B.empresa.id)).conectada).toBe(false);
  });

  it('entende os horários escritos e recusa os apertados demais', async () => {
    expect(lerHoras('9h, 10h; 14h30 16:00', 'segunda')).toEqual(['09:00', '10:00', '14:30', '16:00']);
    expect(escreverHoras(['09:00', '14:30'])).toBe('9h, 14h30');
    for (const ruim of ['25h', '9h75', 'manhã']) expect(() => lerHoras(ruim, 'terça')).toThrow(/Não entendi/);
    const base = { ativa: true, duracao_min: 45, por_dia: 0, dias_uteis_antes: 2, janela_dias: 30 };
    await expect(salvarAjustesReunioes(A.admin, { ...base, semana: { 1: ['09:00', '09:30'] } })).rejects.toThrow(/menos de 45 minutos/);
    await expect(salvarAjustesReunioes(A.admin, { ...base, semana: {} })).rejects.toThrow(/pelo menos um horário/);
    await expect(salvarAjustesReunioes(A.vendedor, { ...base, semana: TODO_DIA })).rejects.toThrow(/administrador/);
  });
});

describe('dias e horários oferecidos', () => {
  it('começa dois dias úteis depois, pula fim de semana e feriado e tira o que está ocupado no Google', async () => {
    // Tuesday 22/12/2026: 23 and 24 are the two business days, 25 is a holiday, 26 and 27 the weekend.
    const agora = new Date('2026-12-22T15:00:00Z');
    google.ocupado = [{ start: '2026-12-24T09:30:00-03:00', end: '2026-12-24T10:15:00-03:00' }, { start: '2026-12-28T00:00:00-03:00', end: '2026-12-29T00:00:00-03:00' }];
    const dias = await horariosReuniao(A.empresa, agora);
    expect(dias.map((d) => d.data).slice(0, 5)).toEqual(['2026-12-24', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-04']);
    // Thirty days ahead, and not one more.
    expect(dias.at(-1)!.data).toBe('2027-01-21');
    // The 45-minute conversation at 9h ends at 9h45: it touches the busy time too.
    expect(dias[0].horas.map((h) => h.texto)).toEqual(['14h30']);
    expect(dias[1].horas).toEqual([
      { id: '2026-12-29T12:00:00.000Z', texto: '9h' },
      { id: '2026-12-29T13:00:00.000Z', texto: '10h' },
      { id: '2026-12-29T17:30:00.000Z', texto: '14h30' },
    ]);
  });

  it('sorteia 2 ou 3 horários por dia, em partes diferentes do dia, sempre os mesmos para cada data', async () => {
    const possiveis = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '19:00', '20:00'];
    const min = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
    const dias = Array.from({ length: 60 }, (_, i) => sortearHoras(possiveis, 3, `empresa:${i}`));
    for (const hs of dias) {
      expect([2, 3]).toContain(hs.length);
      expect(new Set(hs.map((h) => (min(h) < 720 ? 'm' : min(h) < 1080 ? 't' : 'n'))).size).toBeGreaterThan(1);
      hs.slice(1).forEach((h, i) => expect(min(h) - min(hs[i])).toBeGreaterThanOrEqual(120));
    }
    // Varied: both sizes, every hour used, many different days.
    expect(new Set(dias.map((d) => d.length)).size).toBe(2);
    expect(new Set(dias.flat()).size).toBe(possiveis.length);
    expect(new Set(dias.map(String)).size).toBeGreaterThan(20);
    expect(sortearHoras(possiveis, 3, 'empresa:7')).toEqual(dias[7]);
    expect(sortearHoras(possiveis, 0, 'x')).toEqual(possiveis);
    expect(sortearHoras(['09:00'], 3, 'x')).toEqual(['09:00']);
    expect(sortearHoras([], 3, 'x')).toEqual([]);
  });

  it('horário fora do sorteio não pode ser marcado, e o marcado não é trocado por outro', async () => {
    const c = await novaEmpresa('Sorteio');
    await conectar(c);
    // Without writing any hour, the connected company already has Monday to Friday, morning, afternoon and evening.
    const { config } = await agendaGoogleDa(c.empresa.id);
    expect(config).toMatchObject({ ativa: false, por_dia: 3, janela_dias: 30 });
    await salvarAjustesReunioes(c.admin, { ...config, ativa: true });
    const antes = await horariosReuniao(c.empresa);
    const dia = antes[0];
    expect(amostraDeHorarios(c.empresa, { ...config, ativa: true })[0]).toEqual({ data: dia.data, horas: dia.horas.map((h) => h.texto) });
    const a = await chega(c);
    const fora = ['09', '10', '11', '14', '15', '16', '17', '19', '20'].map((h) => new Date(`${dia.data}T${h}:00:00-03:00`).toISOString()).find((x) => !dia.horas.some((h) => h.id === x))!;
    await expect(marcar(c, a.token, fora)).rejects.toThrow(/acabou de ser marcado/);
    await marcar(c, a.token, dia.horas[0].id);
    const depois = (await horariosReuniao(c.empresa)).find((d) => d.data === dia.data);
    expect(depois?.horas ?? []).toEqual(dia.horas.slice(1));
  });

  it('empresa sem Google ou com a marcação desligada não oferece nada', async () => {
    const r = (await receberPedido(B.empresa, pedido(), meta())) as PedidoSalvo;
    expect(await abrirConvite(B.empresa, r.oportunidadeId, 'x')).toBeNull();
    expect(await horariosReuniao(B.empresa)).toEqual([]);
  });

  it('o calendário do site abre antes do pedido, sem ir ao Google a cada visita, e guarda por um minuto só', async () => {
    const c = await novaEmpresa('Calendário aberto');
    expect(await horariosDoSite(c.empresa, unico())).toEqual([]);
    await conectar(c);
    await salvarAjustesReunioes(c.admin, { ativa: true, semana: TODO_DIA, duracao_min: 45, por_dia: 0, dias_uteis_antes: 0, janela_dias: 30 });
    const agora = Date.now() + 61_000;
    const dias = await horariosDoSite(c.empresa, unico(), agora);
    expect(dias.length).toBeGreaterThan(15);
    // Only day and hour go out, nothing about what is in the calendar.
    expect(Object.keys(dias[0]).sort()).toEqual(['data', 'horas']);
    expect(Object.keys(dias[0].horas[0]).sort()).toEqual(['id', 'texto']);
    const antes = google.chamadas.length;
    expect(await Promise.all([horariosDoSite(c.empresa, unico(), agora), horariosDoSite(c.empresa, unico(), agora + 59_000)])).toEqual([dias, dias]);
    expect(google.chamadas.length).toBe(antes);
    google.foraDoAr = true;
    expect(await horariosDoSite(c.empresa, unico(), agora + 61_000)).toEqual([]);
    google.foraDoAr = false;
    const mesmo = unico();
    for (let i = 0; i < 30; i++) await horariosDoSite(c.empresa, mesmo, agora);
    await expect(horariosDoSite(c.empresa, mesmo, agora)).rejects.toThrow(/Muitas tentativas/);
  });

  it('o código do pedido não serve em outra empresa nem depois de vencer', async () => {
    const a = await chega(A);
    expect((await horariosDoConvite(A.empresa, a.token, unico())).length).toBeGreaterThan(15);
    await expect(horariosDoConvite(A.empresa, 'rn_inventado_inventado_inventado', unico())).rejects.toThrow(/expirou/);
    await expect(horariosDoConvite(B.empresa, a.token, unico())).rejects.toThrow(/expirou/);
    await q(`update convites_reuniao set expira_em = now() where oportunidade_id = $1`, [a.oportunidadeId]);
    await expect(marcar(A, a.token, await livre(A))).rejects.toThrow(/expirou/);
  });

  it('Google fora do ar: não oferece horário que não pôde conferir', async () => {
    const a = await chega(A);
    google.foraDoAr = true;
    expect(await horariosDoConvite(A.empresa, a.token, unico())).toEqual([]);
  });
});

describe('marcar a conversa', () => {
  it('cria a reunião com link do Meet, convida a pessoa e entrega o dia com os dados da empresa', async () => {
    const a = await chega(A, { cidade: 'Santos', necessidade: 'Quer melhorar: atender à noite' });
    await q(`update tarefas set detalhe = E'Resumo da IA: padaria que perde pedido à noite.\\n\\nSugestões: Atendente de IA no WhatsApp\\n\\nRascunho da primeira mensagem (confira):\\nOi!' where chave = $1`, [`atender:${a.oportunidadeId}`]);
    const inicio = await livre(A);
    const r = await marcar(A, a.token, inicio, 'Dono@Padaria.com.br');
    expect(r).toEqual({ quando: textoHorario(new Date(inicio), FUSO), inicio, meet: 'https://meet.google.com/abc-defg-hij' });

    const criar = google.chamadas.find((c) => c.metodo === 'POST' && c.caminho.includes('/events'))!;
    expect(criar.caminho).toContain('conferenceDataVersion=1&sendUpdates=all');
    const [ev] = google.ativos();
    expect(ev).toMatchObject({ summary: 'Conversa com a Growlift Teste: Padaria do Bairro', attendees: [{ email: 'dono@padaria.com.br' }], guestsCanInviteOthers: false, conferenceData: {} });
    // What the guest reads in the invitation has none of the answers of the form.
    expect(JSON.stringify(ev)).not.toMatch(/Santos|atender à noite/);
    expect(new Date(ev.end.dateTime).getTime() - new Date(ev.start.dateTime).getTime()).toBe(45 * 60_000);

    const tarefas = await q<{ tipo: string; titulo: string; detalhe: string; concluida_em: Date | null }>('select tipo, titulo, detalhe, concluida_em from tarefas where oportunidade_id = $1 order by criado_em', [a.oportunidadeId]);
    expect(tarefas.map((t) => [t.tipo, !!t.concluida_em])).toEqual([['atender_pedido', true], ['preparar_reuniao', false]]);
    expect(tarefas[1].titulo).toBe(`Conversa marcada: ${r.quando} · Padaria do Bairro`);
    for (const parte of ['https://meet.google.com/abc-defg-hij', 'dono@padaria.com.br', 'Cidade: Santos', 'atender à noite', 'Resumo da IA: padaria', 'Sugestões: Atendente']) expect(tarefas[1].detalhe).toContain(parte);
    expect(tarefas[1].detalhe).not.toContain('Rascunho');
    expect(await contar(`trabalhos where chave = $1 and estado = 'cancelado'`, [`sla:${a.oportunidadeId}`])).toBe(1);
    const aviso = (await listarAvisos(A.admin, { grupo: 'agenda' })).avisos[0];
    expect(aviso.titulo).toContain('Conversa marcada');
    expect((await reunioes(A.vendedor, new Date(), new Date('2100-01-01'), a.oportunidadeId))[0]).toMatchObject({ estado: 'marcada', email: 'dono@padaria.com.br' });
  });

  it('apertar duas vezes devolve a mesma conversa', async () => {
    const a = await chega(A);
    const inicio = await livre(A, 1);
    const r = await marcar(A, a.token, inicio);
    expect(await marcar(A, a.token, inicio)).toEqual(r);
    expect(google.ativos()).toHaveLength(1);
    expect(await contar('reunioes where oportunidade_id = $1', [a.oportunidadeId])).toBe(1);
  });

  it('duas pessoas no mesmo horário, ao mesmo tempo: só uma fica com ele', async () => {
    const [a, b] = [await chega(A), await chega(A)];
    const inicio = await livre(A, 2);
    const rs = await Promise.allSettled([marcar(A, a.token, inicio), marcar(A, b.token, inicio, 'outra@loja.com.br')]);
    expect(rs.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(String((rs.find((r) => r.status === 'rejected') as PromiseRejectedResult).reason)).toMatch(/acabou de ser marcado/);
    expect(google.ativos()).toHaveLength(1);
    expect((await horariosReuniao(A.empresa)).flatMap((d) => d.horas).some((h) => h.id === inicio)).toBe(false);
  });

  it('recusa e-mail errado, horário inventado e uma segunda conversa do mesmo WhatsApp', async () => {
    const p = pedido();
    const a = await chega(A, p);
    await expect(marcar(A, a.token, await livre(A), 'sem-arroba')).rejects.toMatchObject({ status: 422, campos: { email: expect.stringMatching(/e-mail/) } });
    const h = new Date(await livre(A));
    await expect(marcar(A, a.token, new Date(h.getTime() + 5 * 60_000).toISOString())).rejects.toThrow(/acabou de ser marcado/);
    await expect(marcar(A, a.token, '2020-01-06T12:00:00.000Z')).rejects.toThrow(/acabou de ser marcado/);
    await marcar(A, a.token, h.toISOString());
    const outro = await chega(A, { telefone: p.telefone, necessidade: 'Outro pedido, dias depois' });
    await expect(marcar(A, outro.token, await livre(A))).rejects.toThrow(/já tem uma conversa marcada/);
    expect(google.ativos()).toHaveLength(1);
  });

  it('o nome no convite não leva link nem telefone', () => {
    expect(nomeNoConvite('Zé & Filhos Ar-Condicionado')).toBe('Zé & Filhos Ar-Condicionado');
    expect(nomeNoConvite('Ganhe já: http://golpe.com/x 11999998888 <b>')).toBe('Ganhe já http golpe com x b');
    expect(nomeNoConvite('a'.repeat(200))).toHaveLength(40);
  });

  it('espera o Meet ficar pronto quando o Google demora', async () => {
    google.aoCriar = 'pendente';
    const a = await chega(A);
    expect((await marcar(A, a.token, await livre(A))).meet).toBe('https://meet.google.com/pen-dent-ezz');
  });

  it('resposta perdida: acha a reunião que foi criada, sem criar outra', async () => {
    google.aoCriar = 'cria-e-erra';
    const a = await chega(A);
    expect((await marcar(A, a.token, await livre(A))).meet).toContain('meet.google.com');
    expect(google.ativos()).toHaveLength(1);
  });

  it('Google não cria: diz a verdade, avisa a equipe e solta o horário', async () => {
    google.aoCriar = 'erro';
    const a = await chega(A);
    const inicio = await livre(A);
    await expect(marcar(A, a.token, inicio)).rejects.toMatchObject({ status: 503, message: expect.stringMatching(/seu pedido já está com a gente/i) });
    const t = await um<{ titulo: string; detalhe: string }>(`select titulo, detalhe from tarefas where oportunidade_id = $1 and tipo = 'combinar_reuniao'`, [a.oportunidadeId]);
    expect(t!.titulo).toContain(textoHorario(new Date(inicio), FUSO));
    expect(t!.detalhe).toContain('dono@padaria.com.br');
    google.aoCriar = 'normal';
    expect(await marcar(A, a.token, inicio)).toMatchObject({ inicio });
  });
});

describe('depois de marcada', () => {
  it('mudou ou cancelou no Google Agenda: o painel acompanha', async () => {
    const [a, b] = [await chega(A), await chega(A)];
    await marcar(A, a.token, await livre(A));
    await marcar(A, b.token, await livre(A));
    const [e1, e2] = google.ativos();
    const novo = new Date(new Date(e1.start.dateTime).getTime() + 7 * 86_400_000);
    Object.assign(e1, { start: { dateTime: novo.toISOString() }, end: { dateTime: new Date(novo.getTime() + 45 * 60_000).toISOString() } });
    e2.status = 'cancelled';
    await conferirMarcadas(A.empresa.id);
    const ver = async (op: string) => (await reunioes(A.admin, new Date(), new Date('2100-01-01'), op))[0];
    expect(paraCampoLocal((await ver(a.oportunidadeId)).inicio, FUSO)).toBe(paraCampoLocal(novo, FUSO));
    expect((await ver(b.oportunidadeId)).estado).toBe('cancelada');
    // Cancelled there: the person may choose another day with the same code.
    expect(await marcar(A, b.token, await livre(A))).toMatchObject({ meet: expect.stringContaining('meet') });
  });

  it('a equipe cancela pelo painel; outra empresa não; sem resposta do Google nada muda', async () => {
    const a = await chega(A);
    await marcar(A, a.token, await livre(A));
    const { id } = (await reunioes(A.admin, new Date(), new Date('2100-01-01'), a.oportunidadeId))[0];
    await expect(mudarReuniao(B.admin, id, 'cancelada')).rejects.toThrow(/não encontrada/);
    google.aoApagar = 'erro';
    await expect(mudarReuniao(A.admin, id, 'cancelada')).rejects.toThrow(/continua marcada/);
    expect(google.ativos()).toHaveLength(1);
    google.aoApagar = 'normal';
    expect(await mudarReuniao(A.admin, id, 'cancelada')).toEqual({ avisada: true });
    expect(google.ativos()).toHaveLength(0);
    expect(google.chamadas.at(-1)!.caminho).toContain('sendUpdates=all');
    expect(await contar(`tarefas where chave = $1 and concluida_em is null`, [`reuniao:${id}`])).toBe(0);
  });

  it('trocar a conta do Google não cancela o que foi marcado na conta antiga', async () => {
    const a = await chega(A);
    await marcar(A, a.token, await livre(A));
    google.eventos.clear();
    await conferirMarcadas(A.empresa.id);
    const [r] = await reunioes(A.admin, new Date(), new Date('2100-01-01'), a.oportunidadeId);
    expect(r.estado).toBe('marcada');
    expect(await mudarReuniao(A.admin, r.id, 'cancelada')).toEqual({ avisada: false });
  });

  it('excluir o contato apaga também a reunião no Google; a limpeza não apaga quem tem conversa marcada', async () => {
    const a = await chega(A);
    await marcar(A, a.token, await livre(A));
    await q(`update contatos set criado_em = now() - interval '5 years' where id = $1`, [a.contatoId]);
    await q(`update oportunidades set ultima_interacao_em = now() - interval '5 years' where id = $1`, [a.oportunidadeId]);
    await limparDadosAntigos(true);
    expect(await contar('contatos where id = $1', [a.contatoId])).toBe(1);
    await excluirContato(A.admin, a.contatoId);
    expect(google.ativos()).toHaveLength(0);
    expect(await contar('reunioes where contato_id = $1', [a.contatoId])).toBe(0);
    expect(await contar('convites_reuniao where oportunidade_id = $1', [a.oportunidadeId])).toBe(0);
  });

  it('desconectar apaga a chave aqui e no Google', async () => {
    const c = await novaEmpresa('Desconecta');
    await conectar(c);
    await desconectarGoogle(c.admin);
    expect(google.chamadas.some((x) => x.caminho === '/revoke')).toBe(true);
    expect(await um(`select segredo_cifrado from integracoes where empresa_id = $1 and tipo = 'google_agenda'`, [c.empresa.id])).toEqual({ segredo_cifrado: null });
  });

  it('chave recusada pelo Google: o site para de oferecer dias e a equipe recebe um aviso só', async () => {
    const c = await novaEmpresa('Chave Morta');
    await conectar(c);
    await salvarAjustesReunioes(c.admin, { ativa: true, semana: TODO_DIA, duracao_min: 45, por_dia: 0, dias_uteis_antes: 0, janela_dias: 30 });
    const a = await chega(c);
    google.chaveMorta = true;
    expect(await horariosDoConvite(c.empresa, a.token, unico())).toEqual([]);
    expect(await horariosDoConvite(c.empresa, a.token, unico())).toEqual([]);
    expect((await agendaGoogleDa(c.empresa.id)).config.precisa_reconectar).toBe(true);
    expect(await contar(`notificacoes where empresa_id = $1 and titulo = 'O Google Agenda desconectou'`, [c.empresa.id])).toBe(1);
    const b = (await receberPedido(c.empresa, pedido(), meta())) as PedidoSalvo;
    expect(await abrirConvite(c.empresa, b.oportunidadeId, 'x')).toBeNull();
    google.chaveMorta = false;
    await conectar(c);
    expect((await horariosReuniao(c.empresa)).length).toBeGreaterThan(15);
  });
});
