import { NextResponse } from 'next/server';

export const BILHETE = 'google_agenda_bilhete';

/** Back to the settings with a short code; the page has the text of each one. */
export const voltarAoPainel = (resultado: string) => NextResponse.redirect(`${(process.env.APP_URL ?? '').replace(/\/$/, '')}/painel/configuracoes?google=${resultado}#reunioes`, 303);
