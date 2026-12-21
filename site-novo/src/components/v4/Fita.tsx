"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, registrarV3 } from "@/components/v3/gsap";
import { cameraEm, desenhar, PRESET_CELULAR, PRESET_DESKTOP, type Alvo, type Preset } from "@/lib/v4/fita";
import { pintar } from "./pintar";

/**
 * Fita em movimento (canvas fixo sobre a abertura).
 * Sem movimento reduzido: o SVG estático do hero continua no lugar e a busca aparece pronta.
 */
export function Fita() {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registrarV3();
      const canvas = raiz.current?.querySelector("canvas");
      const pagina = raiz.current?.closest<HTMLElement>(".v4");
      const hero = pagina?.querySelector<HTMLElement>("#topo");
      const busca = pagina?.querySelector<HTMLElement>(".v4-busca");
      const cursor = pagina?.querySelector<HTMLElement>(".v4-cursor");
      const aparelho = pagina?.querySelector<HTMLElement>(".v4-aparelho");
      if (!canvas || !pagina || !hero || !busca || !cursor || !aparelho) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          paisagem: "(min-aspect-ratio: 1/1) and (min-width: 768px) and (prefers-reduced-motion: no-preference)",
          retrato: "(not ((min-aspect-ratio: 1/1) and (min-width: 768px))) and (prefers-reduced-motion: no-preference)",
        },
        (mctx) => {
          const preset: Preset = mctx.conditions?.paisagem ? PRESET_DESKTOP : PRESET_CELULAR;
          const sombra = document.createElement("canvas");
          let w = 0;
          let h = 0;
          let visivel = true;
          const st = { revela: 0, entrada: 0, sinal: preset.sinalInicio, cam: 0, deriva: 0, forma: 0 };

          const ajustar = () => {
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            sombra.width = Math.max(1, Math.round(w / 4));
            sombra.height = Math.max(1, Math.round(h / 4));
          };

          const medirAlvo = (): Alvo => {
            const r = busca.getBoundingClientRect();
            const c = cursor.getBoundingClientRect();
            const borda = parseFloat(getComputedStyle(busca).borderTopWidth) || 2;
            return { x: r.left, y: r.top, w: r.width, h: r.height, borda, cursor: { x: c.left + c.width / 2, y: c.top + c.height / 2, h: c.height } };
          };

          const render = () => {
            const forma = st.forma;
            // passagem de bastão: a borda real assume quando a fita termina de convergir
            const final = gsap.utils.clamp(0, 1, (forma - 0.94) / 0.06);
            pagina.style.setProperty("--v4-forma", forma.toFixed(3));
            pagina.style.setProperty("--v4-final", final.toFixed(3));
            const deveAparecer = final < 1;
            if (deveAparecer !== visivel) {
              visivel = deveAparecer;
              canvas.style.visibility = visivel ? "visible" : "hidden";
            }
            if (!visivel) return;
            canvas.style.opacity = String(1 - final);
            const d = desenhar(
              preset,
              { revela: st.revela, sinal: st.sinal * st.entrada, camera: cameraEm(preset, st.cam, st.deriva), forma },
              w,
              h,
              forma > 0 ? medirAlvo() : null,
              mctx.conditions?.paisagem ? 160 : 120,
            );
            pintar(ctx, forma < 0.6 ? sombra : null, d, w, h);
          };

          ajustar();
          pagina.classList.add("v4-viva");

          // abertura: a fita entra e o sinal percorre o primeiro trecho, sem bloquear nada
          const entrada = gsap.timeline({ onUpdate: render });
          entrada.to(st, { revela: 1, duration: 1.3, ease: "power2.out" }, 0).to(st, { entrada: 1, duration: 1.1, ease: "power1.inOut" }, 0.45);

          // rolagem: três trechos na mesma linha do tempo, reversível
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            onUpdate: render,
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 0.45,
              invalidateOnRefresh: true,
              onRefresh: () => {
                ajustar();
                render();
              },
            },
          });
          // no retrato a fita sobe com a página para não cruzar o título que entra por baixo
          tl.to(st, { deriva: 1, duration: 0.7 }, 0);
          tl.addLabel("sinal", 0)
            .to(st, { sinal: preset.sinalFim, duration: 0.3, ease: "power1.inOut" }, "sinal")
            .addLabel("gira", 0.3)
            .to(st, { cam: 1, duration: 0.4, ease: "power2.inOut" }, "gira")
            .addLabel("busca", 0.7)
            .to(st, { forma: 1, duration: 0.3, ease: "power2.inOut" }, "busca");

          // a barra se move com a página; enquanto a fita converge, redesenha a cada scroll
          const aoRolar = () => {
            if (st.forma > 0 && visivel) render();
          };
          window.addEventListener("scroll", aoRolar, { passive: true });

          document.fonts?.ready.then(() => ScrollTrigger.refresh());
          render();

          return () => {
            window.removeEventListener("scroll", aoRolar);
            pagina.classList.remove("v4-viva");
            pagina.style.removeProperty("--v4-forma");
            pagina.style.removeProperty("--v4-final");
            canvas.style.visibility = "";
            canvas.style.opacity = "";
            ctx.clearRect(0, 0, w, h);
          };
        },
      );
      return () => mm.revert();
    },
    { scope: raiz },
  );

  return (
    <div ref={raiz} className="v4-fita-viva" aria-hidden="true">
      <canvas />
    </div>
  );
}
