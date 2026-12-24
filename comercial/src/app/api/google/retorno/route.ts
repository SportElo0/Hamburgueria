import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { ErroDeUso } from '@/server/erros';
import { concluirConexao } from '@/server/google-agenda';
import { iguais } from '@/server/segredos';
import { sessao } from '@/server/sessao';
import { BILHETE, voltarAoPainel } from '../comum';

/** Google sends the person back here. The code is accepted only in the browser, login and company that started the connection. */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const guardados = await cookies();
  const [estado, prova, empresaId] = (guardados.get(BILHETE)?.value ?? '').split('.');
  guardados.set(BILHETE, '', { path: '/api/google', maxAge: 0 });
  const s = await sessao();
  if (!s?.ctx) return voltarAoPainel('entrar');
  if (p.get('error')) return voltarAoPainel('recusado');
  const codigo = p.get('code');
  if (!estado || !prova || !codigo || !iguais(estado, p.get('state') ?? '') || s.ctx.empresaId !== empresaId) return voltarAoPainel('expirou');
  try {
    await concluirConexao(s.ctx, codigo, prova);
    return voltarAoPainel('ok');
  } catch (err) {
    if (err instanceof ErroDeUso) return voltarAoPainel(/permiss/.test(err.message) ? 'permissao' : 'falhou');
    console.error('[google agenda] retorno:', err instanceof Error ? err.message : 'erro');
    return voltarAoPainel('falhou');
  }
}
