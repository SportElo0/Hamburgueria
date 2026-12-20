// Prévia v3: dados de contato num lugar só.
// WhatsApp: é o número que já está no site no ar (growlift.com.br). Confirmar com o Lucas antes de publicar.
export const WHATSAPP = "5511942279336";
export const INSTAGRAM = "https://www.instagram.com/growlift.ai/";
export const SITE_PRODUCAO = "https://growlift.com.br";

/** Número internacional, só dígitos: 55 + DDD + número. */
export function numeroValido(n: string) {
  return /^55\d{10,11}$/.test(n);
}
