import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * One shared password (PAINEL_SENHA, set in Vercel) opens the panel. The session is a signed cookie that lasts 30 days.
 * SESSION_SECRET (32+ characters) signs it; changing that secret logs everybody out.
 */

const COOKIE = 'sb_sessao';
const DAYS = 30;

// Values pasted into Vercel often carry a stray space or line break at the end: trim them all.
const sessionSecret = () => (process.env.SESSION_SECRET ?? '').trim();
const painelSenha = () => (process.env.PAINEL_SENHA ?? '').trim();
const secretOk = () => sessionSecret().length >= 32;
const key = () => createHash('sha256').update('smartball-sessao:' + sessionSecret()).digest();
const sign = (payload: string) => createHmac('sha256', key()).update(payload).digest('base64url');

export function senhaConfigurada() {
  return painelSenha().length >= 8 && secretOk();
}

/** Constant-time comparison of the typed password with PAINEL_SENHA (both hashed first, so lengths never leak). */
export function senhaConfere(digitada: string) {
  const want = createHash('sha256').update(painelSenha()).digest();
  const got = createHash('sha256').update(digitada.trim()).digest();
  return senhaConfigurada() && timingSafeEqual(want, got);
}

export function criarSessao(now = Date.now()) {
  const exp = Math.floor(now / 1000) + DAYS * 86400;
  const payload = `v1.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function sessaoValida(valor: string | undefined, now = Date.now()) {
  if (!valor || !secretOk()) return false;
  const i = valor.lastIndexOf('.');
  if (i < 0) return false;
  const payload = valor.slice(0, i);
  const want = Buffer.from(sign(payload));
  const got = Buffer.from(valor.slice(i + 1));
  if (want.length !== got.length || !timingSafeEqual(want, got)) return false;
  const exp = Number(payload.split('.')[1]);
  return Number.isInteger(exp) && exp > Math.floor(now / 1000);
}

export async function entrar() {
  (await cookies()).set(COOKIE, criarSessao(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DAYS * 86400,
  });
}

export async function sair() {
  (await cookies()).delete(COOKIE);
}

export async function logado() {
  return sessaoValida((await cookies()).get(COOKIE)?.value);
}

/** For pages and actions: sends to /login when there is no valid session. */
export async function exigirSessao() {
  if (!(await logado())) redirect('/login');
}
