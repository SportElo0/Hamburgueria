import { after } from 'next/server';
import { empresaPorChave } from '@/server/empresas';
import { ErroDeUso } from '@/server/erros';
import { CORS, json, lerCorpo, respostaDeErro } from '@/server/publico';
import { enviarAvisosCelular } from '@/server/push';
import { marcarReuniao } from '@/server/reunioes';
import { ipHash } from '@/server/sessao';

export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });

/** Books the Google Meet conversation of a request sent on the site. Answers only after Google created it. */
export async function POST(req: Request) {
  try {
    const corpo = await lerCorpo(req, 2_000);
    const empresa = await empresaPorChave(String(corpo.chave ?? ''));
    if (!empresa) throw new ErroDeUso('Chave da empresa inválida.', 404);
    // Booked or not (then it became a task), the team's phones are told right after the answer.
    after(() => enviarAvisosCelular().catch(() => {}));
    return json({ ok: true, ...(await marcarReuniao(empresa, corpo.reuniao, { inicio: corpo.inicio, email: typeof corpo.email === 'string' ? corpo.email.trim() : corpo.email }, await ipHash())) }, 201);
  } catch (err) {
    return respostaDeErro(err);
  }
}
