import { NextResponse } from 'next/server';
import { readListedFile } from '@/lib/conteudo';
import { verifyContentLink } from '@/lib/link-publico';

export const runtime = 'nodejs';

/** The JPEG Instagram downloads when it publishes: only with a valid, unexpired signature, only files in agenda.json. */
export async function GET(request: Request, { params }: { params: Promise<{ caminho: string[] }> }) {
  const { caminho } = await params;
  const url = new URL(request.url);
  const rel = caminho
    .map((seg) => {
      try {
        return decodeURIComponent(seg);
      } catch {
        return seg;
      }
    })
    .join('/');
  if (!verifyContentLink(rel, url.searchParams.get('e'), url.searchParams.get('s'))) return new NextResponse('Link inválido ou vencido', { status: 403 });
  const data = await readListedFile(rel);
  if (!data) return new NextResponse('Não encontrado', { status: 404 });
  return new NextResponse(new Uint8Array(data), {
    headers: { 'Content-Type': 'image/jpeg', 'Content-Length': String(data.length), 'Cache-Control': 'private, max-age=600', 'X-Robots-Tag': 'noindex' },
  });
}
