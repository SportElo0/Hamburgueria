// Ícones da prévia v3 (traço simples, herdam a cor do texto).
export const Seta = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const SetaDireita = () => (
  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 14h19M16 7l7 7-7 7" /></svg>
);
export const SetaEsquerda = () => (
  <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M24 14H5M12 7l-7 7 7 7" /></svg>
);
export const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11" /></svg>
);
export const Estrela = ({ cheia = false }: { cheia?: boolean }) => (
  <svg viewBox="0 0 24 24" fill={cheia ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" /></svg>
);
export const Lupa = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
);
export const Brilho = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="1em" height="1em"><path d="M12 2c.6 4.8 2.2 6.9 7 7.6-4.8.7-6.4 2.8-7 7.6-.6-4.8-2.2-6.9-7-7.6 4.8-.7 6.4-2.8 7-7.6Z" /></svg>
);
export const DuploCheck = () => (
  <svg viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m1 6.5 3.2 3.2L10.5 2.5M7.6 9.2l.5.5 6.4-7.2" /></svg>
);
export const Pausa = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
);
export const Tocar = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" /></svg>
);

/** Marca provisória: seta em zigue-zague, como na referência 01. Trocar pelo arquivo oficial. */
export const Zigue = () => (
  <svg viewBox="0 0 40 22" fill="none" aria-hidden="true">
    <path d="M2 19 14 8.5l7 6L33.5 3" stroke="currentColor" strokeWidth="4.6" strokeLinejoin="miter" strokeLinecap="butt" />
    <path d="M25 2h11v11z" fill="currentColor" />
  </svg>
);
