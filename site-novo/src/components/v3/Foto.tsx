"use client";

import { useEffect, useState } from "react";

/**
 * Foto com recorte próprio para celular. Na prévia, "?foto=b" troca para a segunda opção gerada,
 * para comparar as duas no próprio site.
 */
export function Foto({ nome, alt = "", prioridade = false, className }: { nome: "escritorio" | "piscina"; alt?: string; prioridade?: boolean; className?: string }) {
  const [opcao, setOpcao] = useState<"a" | "b">("a");
  useEffect(() => {
    if (new URLSearchParams(location.search).get("foto") === "b") setOpcao("b"); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);
  const base = `/img/v3/${nome}-${opcao}`;
  return (
    <picture>
      <source media="(max-width: 1023px) and (orientation: portrait)" srcSet={`/img/v3/${nome}-v.webp`} type="image/webp" />
      <source srcSet={`${base}-960.webp 960w, ${base}.webp 1464w`} sizes="100vw" type="image/webp" />
      <img className={className} src={`${base}.webp`} alt={alt} width={1464} height={823} decoding="async" loading={prioridade ? "eager" : "lazy"} fetchPriority={prioridade ? "high" : "auto"} />
    </picture>
  );
}
