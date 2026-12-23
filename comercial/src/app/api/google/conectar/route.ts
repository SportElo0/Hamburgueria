import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ErroDeUso } from '@/server/erros';
import { iniciarConexao } from '@/server/google-agenda';
import { sessao } from '@/server/sessao';
import { BILHETE, voltarAoPainel } from '../comum';

/** Starts the connection with Google Calendar. POST (from the button in the settings), so another site cannot start it with a link. */
export async function POST() {
  const s = await sessao();
  if (!s?.ctx) return voltarAoPainel('entrar');
  try {
    const { url, bilhete } = iniciarConexao(s.ctx);
    // Lax: the cookie has to come back when Google sends the person here again.
    (await cookies()).set(BILHETE, bilhete, { httpOnly: true, secure: (process.env.APP_URL ?? '').startsWith('https:'), sameSite: 'lax', path: '/api/google', maxAge: 600 });
    return NextResponse.redirect(url, 303);
  } catch (err) {
    if (err instanceof ErroDeUso) return voltarAoPainel('configurar');
    throw err;
  }
}
