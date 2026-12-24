'use server';

import { redirect } from 'next/navigation';
import { entrar, senhaConfere, senhaConfigurada } from '@/lib/sessao';

export async function loginAction(_prev: { error: string }, form: FormData): Promise<{ error: string }> {
  if (!senhaConfigurada()) return { error: 'O painel ainda não tem senha: coloque PAINEL_SENHA e SESSION_SECRET na Vercel.' };
  const senha = String(form.get('senha') ?? '');
  if (!senhaConfere(senha)) {
    // A small wait makes guessing slow.
    await new Promise((r) => setTimeout(r, 1200));
    return { error: 'Senha errada.' };
  }
  await entrar();
  redirect('/agenda');
}
