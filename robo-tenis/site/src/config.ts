// Endereços e regras confirmados pelo cliente. Mudou alguma coisa? Mude só aqui.

/** Sistema de reservas que já funciona (React + Supabase + Stripe). A landing só manda para lá. */
export const APP_URL = "https://robo-tenis-reservas.vercel.app/";
export const linkApp = (rota = "/") => `${APP_URL}#${rota}`;

/** Supabase do sistema. A chave é a publicável (a mesma que o app já usa no navegador). */
export const SUPABASE_URL = "https://ceuowpzxwaqscupbibcx.supabase.co";
export const SUPABASE_KEY = "sb_publishable_9gmGyP6tg5t3Dk2PaYF9zQ_3GErg8gU";

/** WhatsApp para donos de academia (informado pelo cliente em 01/12/2026). */
export const WHATSAPP = "5511994463234";
export const linkWhatsAcademia = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
  "Olá! Tenho uma academia de tênis e quero receber o Robô de Tênis.",
)}`;

/** Vídeo oficial do fabricante (só link; uso de imagem do robô depende de autorização). */
export const VIDEO_OFICIAL = "https://www.youtube.com/watch?v=-1z8RuD4nNA";

export const PRECO_HORA = 80;
export const TOLERANCIA_MIN = 10;
export const EXTRA_REAIS = 20;
export const EXTRA_A_CADA_MIN = 15;
export const CANCELA_ATE_HORAS = 2;

/** Calendário planejado pelo cliente para 2027 (blocos de duas semanas). Academias ainda a confirmar. */
export const PLANO_2027 = ["2027-02-15", "2027-03-01", "2027-03-15", "2027-03-29", "2027-04-12", "2027-04-26"];
