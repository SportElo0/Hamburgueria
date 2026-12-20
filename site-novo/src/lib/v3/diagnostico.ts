import { WHATSAPP, numeroValido } from "./config";

export type IdOpcao = "google" | "whatsapp" | "site" | "avaliacoes" | "volta" | "naosei";

export type Opcao = { id: IdOpcao; rotulo: string; foco: string; acao: string; exclusiva?: boolean };

/** Ordem fixa: os focos aparecem sempre nesta ordem, não na ordem do clique. */
export const OPCOES: readonly Opcao[] = [
  { id: "google", rotulo: "Aparecer no Google", foco: "visibilidade", acao: "aparecer no Google" },
  { id: "whatsapp", rotulo: "Responder no WhatsApp", foco: "atendimento", acao: "responder no WhatsApp" },
  { id: "site", rotulo: "Melhorar meu site", foco: "conversão", acao: "melhorar meu site" },
  { id: "avaliacoes", rotulo: "Receber avaliações", foco: "reputação", acao: "receber mais avaliações" },
  { id: "volta", rotulo: "Trazer clientes de volta", foco: "reativação", acao: "trazer clientes de volta" },
  { id: "naosei", rotulo: "Ainda não sei", foco: "diagnóstico aberto", acao: "", exclusiva: true },
];

const ORDEM = OPCOES.map((o) => o.id);
const porId = (id: IdOpcao) => OPCOES.find((o) => o.id === id)!;

/** Liga ou desliga uma opção. "Ainda não sei" é exclusiva e reversível. */
export function alternar(selecao: readonly IdOpcao[], id: IdOpcao): IdOpcao[] {
  if (id === "naosei") return selecao.includes("naosei") ? [] : ["naosei"];
  const sem: IdOpcao[] = selecao.filter((s) => s !== "naosei");
  const nova = sem.includes(id) ? sem.filter((s) => s !== id) : [...sem, id];
  return ORDEM.filter((o) => nova.includes(o));
}

/** "a", "a e b", "a, b e c". */
export function juntar(itens: readonly string[]) {
  if (itens.length <= 1) return itens.join("");
  return `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`;
}

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** O texto de "Seu foco". */
export function resumo(selecao: readonly IdOpcao[]) {
  if (selecao.length === 0) return "Diagnóstico geral";
  if (selecao.includes("naosei")) return "Diagnóstico aberto";
  return maiuscula(juntar(selecao.map((id) => porId(id).foco)));
}

/** A mensagem que vai pronta para o WhatsApp. Nada é enviado sozinho: a pessoa revisa e envia. */
export function mensagem(selecao: readonly IdOpcao[]) {
  if (selecao.length === 0)
    return "Olá, Growlift! Quero um diagnóstico gratuito para entender onde meu negócio pode melhorar. Podemos conversar?";
  if (selecao.includes("naosei"))
    return "Olá, Growlift! Quero um diagnóstico gratuito. Ainda não sei por onde começar e queria ajuda para entender o que meu negócio precisa. Podemos conversar?";
  return `Olá, Growlift! Quero um diagnóstico gratuito. Preciso de ajuda para ${juntar(selecao.map((id) => porId(id).acao))}. Podemos conversar?`;
}

export function linkWhatsApp(selecao: readonly IdOpcao[], numero = WHATSAPP) {
  if (!numeroValido(numero)) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem(selecao))}`;
}
