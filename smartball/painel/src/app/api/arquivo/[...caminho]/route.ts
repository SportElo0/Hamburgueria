import { NextResponse } from 'next/server';
import { readListedFile } from '@/lib/conteudo';
import { logado } from '@/lib/sessao';

export const runtime = 'nodejs';

/** The slides shown inside the panel (only for a logged-in session). */
export async function GET(_request: Request, { params }: { params: Promise<{ caminho: string[] }> }) {
  if (!(await logado())) return new NextResponse('Entre no painel', { status: 401 });
  const { caminho } = await params;
  const rel = caminho.map((s) => decodeURIComponent(s)).join('/');
  const data = await readListedFile(rel);
  if (!data) return new NextResponse('Não encontrado', { status: 404 });
  return new NextResponse(new Uint8Array(data), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600' } });
}
