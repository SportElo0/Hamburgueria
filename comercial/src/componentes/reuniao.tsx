import Link from 'next/link';
import { reuniaoAcao } from '@/app/acoes';
import { Enviar, Formulario } from '@/componentes/formulario';
import { textoHorario } from '@/server/agenda';
import { formatarTelefone } from '@/server/config';
import { NOME_ESTADO_REUNIAO, type ReuniaoLista } from '@/server/reunioes';

const COR: Record<string, string> = { marcada: 'etiqueta-ok', realizada: 'etiqueta-ok', faltou: 'etiqueta-erro', cancelada: '' };

/** One Google Meet conversation booked on the site, with its actions. Changing the day is done in Google Calendar, which tells the guest. */
export function CartaoReuniao({ r, fuso, mostrarCliente = true }: { r: ReuniaoLista; fuso: string; mostrarCliente?: boolean }) {
  const botao = (acao: string, rotulo: string) => (
    <Formulario acao={reuniaoAcao} key={acao}>
      <input type="hidden" name="id" value={r.id} />
      <input type="hidden" name="acao" value={acao} />
      <Enviar secundario className="min-h-9 px-3 py-1 text-sm">{rotulo}</Enviar>
    </Formulario>
  );
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-tinta first-letter:uppercase">{textoHorario(r.inicio, fuso)}</p>
          {mostrarCliente && <p className="text-[15px]"><Link className="underline" href={`/painel/oportunidades/${r.oportunidade_id}`}>{r.nome || formatarTelefone(r.telefone)}</Link>{r.cidade ? ` · ${r.cidade}` : ''}</p>}
          <p className="break-all text-sm text-suave">{r.email}</p>
        </div>
        <span className={`etiqueta ${COR[r.estado]}`}>{NOME_ESTADO_REUNIAO[r.estado]}</span>
      </div>
      {r.estado === 'marcada' && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {r.link_meet ? <a className="botao min-h-9 px-3 py-1 text-sm" href={r.link_meet} target="_blank" rel="noopener noreferrer">Entrar no Meet</a> : <span className="text-sm text-suave">O link está no evento do Google Agenda.</span>}
          {r.passou && botao('realizada', 'Aconteceu')}
          {r.passou && botao('faltou', 'Não apareceu')}
          {!r.passou && botao('cancelada', 'Cancelar e avisar por e-mail')}
        </div>
      )}
    </li>
  );
}
