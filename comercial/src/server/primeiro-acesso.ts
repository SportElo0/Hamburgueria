import { criarUsuario } from './auth';
import { CONHECIMENTO_GROWLIFT } from './conhecimento-growlift';
import { NOVEMBRO_GROWLIFT, TEXTOS_ANTIGOS_GROWLIFT } from './conhecimento-growlift-antigo';
import { type Campo, Conhecimento, SEGMENTOS, lerConfig } from './config';
import { q, tx, um } from './db';
import { criarEmpresa, empresaPorId, salvarConfig } from './empresas';

/**
 * First access to a new production database: there is no sign-up and no demo data there, so the first Growlift login
 * comes from three variables set by the partners in Vercel (PRIMEIRO_ADMIN_EMAIL, PRIMEIRO_ADMIN_NOME,
 * PRIMEIRO_ADMIN_SENHA: a new password for this system, never a personal one). Runs at the end of the build's migration,
 * only while no Growlift admin exists; after the first login the variables can be deleted. Also creates the company
 * "Growlift" (the first customer of its own system), speaking as the company, with the content of growlift.com.br as a
 * first draft of the knowledge (to be reviewed before turning the assistant on).
 * Prints only whether it ran, never the e-mail or the password.
 */
export async function prepararPrimeiroAcesso(env: Record<string, string | undefined> = process.env, { somenteSeVazio = true } = {}): Promise<string> {
  const email = env.PRIMEIRO_ADMIN_EMAIL?.trim().toLowerCase();
  const senha = env.PRIMEIRO_ADMIN_SENHA ?? '';
  const nome = env.PRIMEIRO_ADMIN_NOME?.trim() || 'Equipe Growlift';
  if (!email || !senha) return 'primeiro acesso: não configurado (sem PRIMEIRO_ADMIN_EMAIL e PRIMEIRO_ADMIN_SENHA)';
  if (somenteSeVazio && (await um('select 1 from admins_plataforma limit 1'))) return 'primeiro acesso: já existe administrador da Growlift; pode apagar as variáveis PRIMEIRO_ADMIN_*';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'primeiro acesso: PRIMEIRO_ADMIN_EMAIL inválido';
  if (senha.length < 10) return 'primeiro acesso: PRIMEIRO_ADMIN_SENHA precisa de pelo menos 10 caracteres';
  if (await um('select 1 from "user" where email = $1', [email])) return 'primeiro acesso: já existe um login com esse e-mail';

  const userId = await criarUsuario(email, nome, senha);
  await q('insert into admins_plataforma (user_id) values ($1)', [userId]);
  if (await um(`select 1 from empresas where slug = 'growlift'`)) return 'primeiro acesso: administrador criado (a empresa Growlift já existia)';
  const e = await criarEmpresa(userId, { nome: 'Growlift', slug: 'growlift', segmento: 'servicos-gerais' });
  await q(`insert into membros (user_id, empresa_id, papel) values ($1, $2, 'admin')`, [userId, e.id]);
  const ctx = { userId, nome, empresaId: e.id, papel: 'admin' as const };
  await salvarConfig(ctx, 'ia', { ...(await empresaPorId(e.id))!.config.ia, falar_como_marca: true });
  await q('update conhecimento set dados = $2 where empresa_id = $1 and versao = 1', [e.id, JSON.stringify(CONHECIMENTO_GROWLIFT)]);
  await atualizarGrowlift();
  return 'primeiro acesso: administrador da Growlift e empresa Growlift criados';
}

/** Public key of the Growlift company, written in growlift.com.br (chat.js and the diagnostic form). Public by design. */
export const CHAVE_SITE_GROWLIFT = 'pk_growlift_site';

/** The diagnostic questions of growlift.com.br, so each answer arrives as its own field in the request. */
export const CAMPOS_GROWLIFT: Campo[] = [
  { id: 'ramo', rotulo: 'Ramo do negócio', tipo: 'texto', opcoes: [], obrigatorio: true, pergunta: 'Qual é o ramo do seu negócio?' },
  { id: 'dor', rotulo: 'O que mais atrapalha hoje', tipo: 'texto', opcoes: [], obrigatorio: false, pergunta: 'O que mais atrapalha hoje no atendimento ou nas vendas?' },
  { id: 'volume', rotulo: 'Atendimentos ou pedidos por dia', tipo: 'texto', opcoes: [], obrigatorio: false, pergunta: 'Mais ou menos quantos atendimentos ou pedidos chegam por dia?' },
  { id: 'quem_responde', rotulo: 'Quem responde o WhatsApp hoje', tipo: 'texto', opcoes: [], obrigatorio: false, pergunta: 'Hoje, quem responde o WhatsApp do negócio?' },
  { id: 'presenca', rotulo: 'Instagram ou site', tipo: 'texto', opcoes: [], obrigatorio: false, pergunta: 'O negócio tem Instagram ou site? Qual?' },
];

/** Company data shown in the chat and in the privacy notice; the same as in growlift.com.br. */
const SITE_GROWLIFT = {
  descricao: 'A Growlift monta no seu negócio um sistema que responde quem pergunta, transforma ligação perdida em conversa, lembra quem sumiu e mostra quais pedidos viraram venda.',
  whatsapp: '11942279336',
  email: 'contato@growlift.com.br',
  endereco: 'Rua Barão de Monte Mor, 55, Real Parque, São Paulo/SP, CEP 05687-010',
  razao_social: '69.611.450 LUCAS CORREA ENNSER',
  cnpj: '69.611.450/0001-17',
  responsavel_dados: 'contato@growlift.com.br',
  link_privacidade: 'https://growlift.com.br/privacidade.html',
};

/** The fields in which a saved knowledge differs from `texto`. Saving it in the panel turns every \n into \r\n. */
function camposMudados(salvo: unknown, texto: Conhecimento): string[] {
  const r = Conhecimento.safeParse(salvo);
  if (!r.success) return ['formato'];
  const igual = (v: unknown) => JSON.stringify(v).replaceAll('\\r\\n', '\\n');
  return (Object.keys(texto) as (keyof Conhecimento)[]).filter((k) => igual(r.data[k]) !== igual(texto[k]));
}

/**
 * Keeps the Growlift company ready for growlift.com.br, at every build. The public key must always match the site.
 * So must the data retention: at most the 12 months its privacy policy promises. The rest is applied once, while the
 * company is still as it was created (diagnostic fields still the segment's defaults, or the knowledge still one of
 * our own old texts, untouched), so nothing the partners change in the panel is undone: the diagnostic fields, the
 * empty company data and the current knowledge.
 * Does nothing when the company does not exist (demo databases, a database not set up yet).
 */
export async function atualizarGrowlift(): Promise<string> {
  return tx(async (db) => {
    const e = await um<{ id: string; config: unknown; chave_publica: string }>(`select id, config, chave_publica from empresas where slug = 'growlift' for update`, [], db);
    if (!e) return 'growlift: empresa não existe neste banco';
    const feito: string[] = [];
    if (e.chave_publica !== CHAVE_SITE_GROWLIFT) {
      await q('update empresas set chave_publica = $2 where id = $1', [e.id, CHAVE_SITE_GROWLIFT], db);
      feito.push('chave do site');
    }
    const c = lerConfig(e.config);
    const ultima = await um<{ versao: number; dados: unknown }>('select versao, dados from conhecimento where empresa_id = $1 order by versao desc limit 1', [e.id], db);
    const antigo = !!ultima && TEXTOS_ANTIGOS_GROWLIFT.some((t) => camposMudados(ultima.dados, t).length === 0);
    const camposPadrao = JSON.stringify(c.campos) === JSON.stringify(SEGMENTOS['servicos-gerais'].campos);
    if (camposPadrao || antigo) {
      if (camposPadrao) c.campos = CAMPOS_GROWLIFT;
      for (const [k, v] of Object.entries(SITE_GROWLIFT) as [keyof typeof SITE_GROWLIFT, string][]) if (!c.site[k]) c.site[k] = v;
      await q('update empresas set config = $2 where id = $1', [e.id, JSON.stringify(c)], db);
      feito.push('perguntas do diagnóstico e dados da empresa');
    }
    // The site's privacy policy promises 12 months: never keep longer (0 = never delete would break it too).
    if (c.dados.guarda_meses === 0 || c.dados.guarda_meses > 12) {
      await q(`update empresas set config = jsonb_set(config, '{dados,guarda_meses}', '12') where id = $1`, [e.id], db);
      feito.push('guarda de 12 meses (política do site)');
    }
    if (ultima && antigo) {
      await q('insert into conhecimento (empresa_id, versao, dados) values ($1, $2, $3)', [e.id, ultima.versao + 1, JSON.stringify(CONHECIMENTO_GROWLIFT)], db);
      feito.push(`conhecimento versão ${ultima.versao + 1}`);
    }
    // The team's own text stays. The log says so, with the fields and never the content.
    const daEquipe = ultima && !antigo ? camposMudados(ultima.dados, CONHECIMENTO_GROWLIFT) : [];
    const aviso = daEquipe.length ? `; conhecimento versão ${ultima!.versao} é da equipe e ficou como está (diferente do texto novo em: ${daEquipe.join(', ')}; do de novembro em: ${camposMudados(ultima!.dados, NOVEMBRO_GROWLIFT).join(', ')})` : '';
    return (feito.length ? `growlift: atualizado (${feito.join(', ')})` : 'growlift: nada a atualizar') + aviso;
  });
}
