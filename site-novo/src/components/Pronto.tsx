"use client";

import { useEffect } from "react";

/** Depois que todas as seções montaram o movimento, libera o que estava escondido esperando. */
export function Pronto() {
  useEffect(() => {
    document.documentElement.classList.add("mov-pronto");
  }, []);
  return null;
}
