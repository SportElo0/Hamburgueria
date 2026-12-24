import { createHash } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { pathToFileURL } from 'node:url';

/** A local stand-in for Google (sign-in, keys, busy hours and events), so tests never touch a real calendar. */
export interface EventoFalso {
  id: string;
  status: string;
  summary: string;
  description: string;
  start: { dateTime: string };
  end: { dateTime: string };
  attendees: { email: string }[];
  hangoutLink?: string;
  [k: string]: unknown;
}

export class GoogleFalso {
  eventos = new Map<string, EventoFalso>();
  ocupado: { start: string; end: string }[] = [];
  chamadas: { metodo: string; caminho: string; corpo: Record<string, unknown> }[] = [];
  desafio = '';
  escopo = '';
  semChaveLonga = false;
  chaveMorta = false;
  /** "erro": answers 500 without creating. "cria-e-erra": creates and answers 500 (a lost answer). */
  aoCriar: 'normal' | 'erro' | 'cria-e-erra' | 'pendente' = 'normal';
  foraDoAr = false;
  aoApagar: 'normal' | 'erro' = 'normal';
  private servidor = createServer((q, s) => void this.atender(q, s));

  async ligar(porta = 0): Promise<string> {
    await new Promise<void>((ok) => this.servidor.listen(porta, '127.0.0.1', ok));
    return `http://127.0.0.1:${(this.servidor.address() as AddressInfo).port}`;
  }
  desligar = () => new Promise<void>((ok) => (this.servidor.closeAllConnections(), this.servidor.close(() => ok())));
  ativos = () => [...this.eventos.values()].filter((e) => e.status !== 'cancelled');

  private async atender(q: IncomingMessage, s: ServerResponse) {
    let texto = '';
    for await (const p of q) texto += p;
    const u = new URL(q.url!, 'http://x');
    const json = (corpo: unknown, status = 200) => s.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(corpo));
    if (u.pathname === '/login') {
      // The consent screen: approves at once.
      this.desafio = u.searchParams.get('code_challenge') ?? '';
      this.escopo ||= u.searchParams.get('scope') ?? '';
      const volta = new URL(u.searchParams.get('redirect_uri')!);
      volta.searchParams.set('code', 'codigo-falso');
      volta.searchParams.set('state', u.searchParams.get('state')!);
      return void s.writeHead(302, { Location: volta.href }).end();
    }
    if (u.pathname === '/token') {
      const d = Object.fromEntries(new URLSearchParams(texto));
      this.chamadas.push({ metodo: 'POST', caminho: '/token', corpo: d });
      if (d.client_secret !== 'segredo-falso') return json({ error: 'invalid_client' }, 401);
      if (d.grant_type === 'refresh_token') return this.chaveMorta || d.refresh_token !== 'chave-longa-falsa' ? json({ error: 'invalid_grant' }, 400) : json({ access_token: 'acesso-falso', expires_in: 3600, scope: this.escopo });
      if (createHash('sha256').update(d.code_verifier ?? '').digest('base64url') !== this.desafio) return json({ error: 'invalid_grant' }, 400);
      const id = Buffer.from(JSON.stringify({ email: 'growlift.teste@gmail.com' })).toString('base64url');
      return json({ access_token: 'acesso-falso', expires_in: 3600, scope: this.escopo, id_token: `x.${id}.x`, ...(this.semChaveLonga ? {} : { refresh_token: 'chave-longa-falsa' }) });
    }
    if (u.pathname === '/revoke') return (this.chamadas.push({ metodo: 'POST', caminho: '/revoke', corpo: {} }), json({}));
    if (this.foraDoAr) return json({ error: { message: 'Backend Error' } }, 503);
    if (q.headers.authorization !== 'Bearer acesso-falso') return json({ error: { message: 'Invalid Credentials' } }, 401);
    const corpo = texto ? JSON.parse(texto) : {};
    this.chamadas.push({ metodo: q.method!, caminho: u.pathname + u.search, corpo });
    if (u.pathname === '/calendar/v3/freeBusy') return json({ calendars: { primary: { busy: [...this.ocupado, ...this.ativos().map((e) => ({ start: e.start.dateTime, end: e.end.dateTime }))] } } });
    const m = u.pathname.match(/^\/calendar\/v3\/calendars\/primary\/events(?:\/(.+))?$/);
    if (!m) return json({ error: { message: 'Not Found' } }, 404);
    if (q.method === 'POST') {
      if (this.aoCriar === 'erro') return json({ error: { message: 'Backend Error' } }, 500);
      if (this.eventos.has(corpo.id)) return json({ error: { message: 'The requested identifier already exists.' } }, 409);
      const pendente = this.aoCriar === 'pendente';
      const e: EventoFalso = { ...corpo, status: 'confirmed', conferenceData: { createRequest: { status: { statusCode: pendente ? 'pending' : 'success' } } }, ...(pendente ? {} : { hangoutLink: 'https://meet.google.com/abc-defg-hij' }) };
      this.eventos.set(e.id, e);
      return this.aoCriar === 'cria-e-erra' ? json({ error: { message: 'Backend Error' } }, 500) : json(e);
    }
    const e = this.eventos.get(m[1]);
    if (!e) return json({ error: { message: 'Not Found' } }, 404);
    if (q.method === 'GET') {
      if (this.aoCriar === 'pendente' && !e.hangoutLink) Object.assign(e, { hangoutLink: 'https://meet.google.com/pen-dent-ezz', conferenceData: { createRequest: { status: { statusCode: 'success' } } } });
      return json(e);
    }
    if (q.method === 'DELETE') {
      if (this.aoApagar === 'erro') return json({ error: { message: 'Backend Error' } }, 500);
      if (e.status === 'cancelled') return json({ error: { message: 'Resource has been deleted' } }, 410);
      e.status = 'cancelled';
      return void s.writeHead(204).end();
    }
    return json({ error: { message: 'Not Found' } }, 404);
  }
}

// `npx tsx test/google-falso.ts 4599`: for trying the panel and the site by hand.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void new GoogleFalso().ligar(Number(process.argv[2] ?? 4599)).then((u) => console.log(`Google de mentira em ${u}`));
}
