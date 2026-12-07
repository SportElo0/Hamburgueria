import { Suspense } from 'react';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { exigirSessao } from '@/lib/sessao';
import { agendaView, runAgenda } from '@/lib/agenda';
import { publicOrigin } from '@/lib/origem';
import { account, instagramConfigured, publishingUsage } from '@/lib/instagram';
import { AgendaBoard, type AgendaCard } from './AgendaBoard';
import { logoutAction } from './actions';

export const metadata = { title: 'Agenda do Instagram' };
export const dynamic = 'force-dynamic';

const arquivo = (rel: string) => '/api/arquivo/' + rel.split('/').map(encodeURIComponent).join('/');

export default async function AgendaPage() {
  await exigirSessao();
  // Opening the agenda also moves the publisher along.
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const origin = publicOrigin(`${h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')}://${host}`);
  after(() => runAgenda(origin).catch((err) => console.error('agenda: ao abrir', err)));
  const items = await agendaView();
  const connected = instagramConfigured();
  const cards: AgendaCard[] = items.map((it) => ({
    id: it.id,
    titulo: it.titulo,
    tipo: it.tipo,
    semana: it.semana ?? it.quando.slice(0, 10),
    formato: it.formato ?? '',
    legenda: it.legenda,
    quando: it.quando,
    ia: it.ia,
    palavra: it.palavra ?? '',
    fontes: it.fontes ?? '',
    status: it.status,
    error: it.state?.error ?? '',
    permalink: it.state?.permalink ?? '',
    slides: it.arquivos.length,
    thumb: arquivo(it.arquivos[0]),
    images: it.arquivos.map(arquivo),
  }));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Agenda do Instagram</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-mute">
            Os posts da semana, prontos todo domingo. Confira as imagens e a legenda e toque em <b>Aprovar e agendar</b> (ou aprove a semana inteira): no dia e na hora marcados o painel publica sozinho no @smartball.ai. Nada sai sem aprovação.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Suspense fallback={<div className="card px-4 py-3 text-sm text-ink-mute">Conferindo o Instagram…</div>}>
            <Connection connected={connected} />
          </Suspense>
          <form action={logoutAction}>
            <button type="submit" className="btn-ghost min-h-11">
              Sair
            </button>
          </form>
        </div>
      </div>
      {!connected && (
        <div className="card mt-4 space-y-2 p-5 text-sm text-ink-soft">
          <p className="font-semibold text-ink">Para o painel publicar, falta conectar o Instagram (uma vez só):</p>
          <p>
            Coloque o token do Instagram na variável <b>INSTAGRAM_TOKEN</b> do projeto na Vercel e publique de novo. Até lá você já pode aprovar e agendar: os posts esperam aqui e saem quando a conexão estiver feita (se o horário já tiver passado há mais de 3 horas, ficam como “Atrasado” para você decidir).
          </p>
        </div>
      )}
      <AgendaBoard cards={cards} connected={connected} />
    </>
  );
}

// Talks to Instagram, so it streams in after the posts instead of holding the whole page.
async function Connection({ connected }: { connected: boolean }) {
  if (!connected) {
    return (
      <div className="card px-4 py-3 text-sm">
        <p className="font-semibold text-warn">Instagram ainda não conectado</p>
      </div>
    );
  }
  let username = '';
  let usage: { used: number; total: number } | null = null;
  let connectError = '';
  try {
    username = (await account()).username;
    usage = await publishingUsage().catch(() => null);
  } catch (err) {
    connectError = err instanceof Error ? err.message : 'Não foi possível falar com o Instagram.';
  }
  return (
    <div className="card px-4 py-3 text-sm">
      {connectError ? (
        <p className="font-semibold text-bad">Erro na conexão: {connectError}</p>
      ) : (
        <p>
          Conectado como <b>@{username || 'smartball.ai'}</b>
          {usage && (
            <span className="text-ink-mute">
              {' '}
              · {usage.used} de {usage.total} posts nas últimas 24 h
            </span>
          )}
        </p>
      )}
    </div>
  );
}
