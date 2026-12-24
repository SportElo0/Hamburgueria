"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let feito = false;
/** Registra os plugins uma vez, só no navegador. */
export function registrarV3() {
  if (feito || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  feito = true;
}

export const QUERO_MOVIMENTO = "(prefers-reduced-motion: no-preference)";
/** Desktop amplo o bastante para o pin longo do aparelho. */
export const PIN = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
