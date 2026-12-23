import { INSTAGRAM, numeroValido, WHATSAPP } from "@/lib/v3/config";

export { INSTAGRAM };
/** Link do WhatsApp com a mensagem pronta. Nada é enviado sozinho. */
export const linkZap = (mensagem: string) =>
  numeroValido(WHATSAPP) ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}` : "#contato";
