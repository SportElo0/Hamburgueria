"use client";

import { useEffect, useState } from "react";

// GA4 preparado, mas DESLIGADO: só liga se a variável NEXT_PUBLIC_GA_ID existir na hospedagem
// e a pessoa aceitar no aviso. Antes do aceite nada é carregado (LGPD).
// Grupo de canal "IA" no GA4 (configurar no painel do GA, não aqui): origem que combina com
//   chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|bing\.com/chat
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const CHAVE = "growlift-analise";

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

function carregarGa(id: string) {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

export function Analise() {
  const [perguntar, setPerguntar] = useState(false);

  useEffect(() => {
    if (!GA_ID) return;
    const escolha = localStorage.getItem(CHAVE);
    if (escolha === "sim") carregarGa(GA_ID);
    else if (escolha !== "nao") setPerguntar(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  if (!GA_ID || !perguntar) return null;

  const decidir = (sim: boolean) => {
    localStorage.setItem(CHAVE, sim ? "sim" : "nao");
    if (sim) carregarGa(GA_ID);
    setPerguntar(false);
  };

  return (
    <div role="region" aria-label="Aviso de cookies" className="fixed inset-x-3 bottom-20 z-[60] mx-auto max-w-xl rounded-2xl border border-linha bg-white p-5 text-[15px] lg:bottom-6">
      <p>
        Usamos o Google Analytics para contar visitas e saber de onde elas vêm. Ele só liga se você aceitar.{" "}
        <a href="/privacidade" className="underline underline-offset-4">Política de privacidade</a>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" className="btn btn-azul btn-pequeno" onClick={() => decidir(true)}>Aceitar</button>
        <button type="button" className="btn btn-linha btn-pequeno" onClick={() => decidir(false)}>Recusar</button>
      </div>
    </div>
  );
}
