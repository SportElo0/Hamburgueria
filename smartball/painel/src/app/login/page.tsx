import { redirect } from 'next/navigation';
import { logado } from '@/lib/sessao';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Entrar' };
export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await logado()) redirect('/agenda');
  return <LoginForm />;
}
