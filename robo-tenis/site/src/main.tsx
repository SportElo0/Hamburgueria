import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/unbounded/latin-600.css";
import "@fontsource/unbounded/latin-700.css";
import "@fontsource/geist/latin-400.css";
import "@fontsource/geist/latin-500.css";
import "@fontsource/geist/latin-600.css";
import "@fontsource/geist-mono/latin-500.css";
import "lenis/dist/lenis.css";
import "./estilo.css";
import { APP_URL } from "./config";
import { iniciarRolagem, ScrollTrigger } from "./movimento";
import { Abertura, Topo } from "./secoes/Abertura";
import { ComoFunciona } from "./secoes/ComoFunciona";
import { Academias, Duvidas, Fechamento, Rodape } from "./secoes/Final";
import { OndeEsta } from "./secoes/OndeEsta";
import { Problema } from "./secoes/Problema";
import { Robo } from "./secoes/Robo";

// Links antigos do sistema (#/entrar, retorno do e-mail de login) continuam indo para o sistema de reservas.
const hash = window.location.hash;
if (/^#\/|access_token=|error_description=|error_code=/.test(hash)) {
  window.location.replace(APP_URL + hash);
}

function App() {
  useEffect(() => {
    iniciarRolagem();
    const atualizar = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(atualizar);
    window.addEventListener("load", atualizar);
    return () => window.removeEventListener("load", atualizar);
  }, []);

  return (
    <>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Topo />
      <main id="conteudo">
        <Abertura />
        <Problema />
        <Robo />
        <ComoFunciona />
        <OndeEsta />
        <Duvidas />
        <Academias />
        <Fechamento />
      </main>
      <Rodape />
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
