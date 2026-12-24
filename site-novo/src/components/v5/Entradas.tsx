"use client";

import { useEffect } from "react";

/** Entrada das partes de cada seção, uma vez só. Sem script, tudo já está visível. */
export function Entradas() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>("[data-entra]")];
    els.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.9) el.classList.add("espera");
    });
    const io = new IntersectionObserver(
      (es) =>
        es
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.transitionDelay = `${i * 80}ms`;
            el.classList.remove("espera");
            el.classList.add("chegou");
            io.unobserve(el);
          }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      els.forEach((el) => {
        el.classList.remove("espera");
        el.style.transitionDelay = "";
      });
    };
  }, []);
  return null;
}
