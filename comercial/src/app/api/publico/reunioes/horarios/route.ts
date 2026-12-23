import { empresaPorChave } from '@/server/empresas';
import { ErroDeUso } from '@/server/erros';
import { CORS, json, lerCorpo, respostaDeErro } from '@/server/publico';
import { horariosDoConvite } from '@/server/reunioes';
import { ipHash } from '@/server/sessao';

export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });

/** Free days and hours for a Google Meet conversation. Only for who has just sent the form (code in the body, never in the address). */
export async function POST(req: Request) {
  try {
    const corpo = await lerCorpo(req, 2_000);
    const empresa = await empresaPorChave(String(corpo.chave ?? ''));
    if (!empresa) throw new ErroDeUso('Chave da empresa inválida.', 404);
    return json({ dias: await horariosDoConvite(empresa, corpo.reuniao, await ipHash()), fuso: empresa.config.regras.fuso });
  } catch (err) {
    return respostaDeErro(err);
  }
}
