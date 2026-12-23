"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DIAS, HORAS_SEMANA, indice } from "@/lib/v5/semana";
import { useSemana } from "./estado";

const AZUL = "#0865fe";
/** Mesma condição do v5.css: em pé, os dias viram colunas. */
const EM_PE = "(max-width: 860px), (orientation: portrait) and (max-width: 1024px)";
const HORAS_ROTULO = [0, 6, 12, 18];

type Medida = { w: number; h: number; colunas: number; linhas: number; cw: number; ch: number; deitada: boolean };

/** 168 portinhas, uma por hora da semana. Azul = porta fechada. Levantada = tem alguém atendendo. */
export function Semana() {
  const s = useSemana();
  const [ligado, setLigado] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const medida = useRef<Medida | null>(null);
  const altura = useRef(new Float32Array(HORAS_SEMANA));
  const alvo = useRef(new Float32Array(HORAS_SEMANA));
  const atraso = useRef(new Float32Array(HORAS_SEMANA));
  const raf = useRef(0);
  const pincel = useRef<boolean | null>(null);

  const desenhar = useCallback(() => {
    const c = tela.current;
    const m = medida.current;
    const ctx = c?.getContext("2d");
    if (!c || !m || !ctx) return;
    const dpr = c.width / m.w;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, m.w, m.h);
    const vao = Math.max(2, Math.min(m.cw, m.ch) * 0.07);
    for (let i = 0; i < HORAS_SEMANA; i++) {
      const dia = Math.floor(i / 24);
      const hora = i % 24;
      const col = m.deitada ? hora : dia;
      const lin = m.deitada ? dia : hora;
      const x = col * m.cw + vao / 2;
      const y = lin * m.ch + vao / 2;
      const w = m.cw - vao;
      const h = m.ch - vao;
      const sobe = altura.current[i];
      // Vão aceso.
      ctx.fillStyle = "#fffbe6";
      ctx.fillRect(x, y, w, h);
      if (sobe > 0.02) {
        ctx.fillStyle = "#f0c419";
        ctx.fillRect(x, y + h - Math.max(1.5, h * 0.07), w, Math.max(1.5, h * 0.07));
      }
      // Porta: sobra um pedaço enrolado em cima.
      const ph = h * (1 - sobe * 0.86);
      ctx.fillStyle = AZUL;
      ctx.fillRect(x, y, w, ph);
      const ripa = Math.max(3.2, h / 11);
      ctx.fillStyle = "rgba(4,20,90,.34)";
      for (let k = ph - ripa; k > 0; k -= ripa) ctx.fillRect(x, y + k, w, Math.max(0.8, ripa * 0.16));
      ctx.fillStyle = "#0a1d63";
      ctx.fillRect(x, y + ph - Math.max(1.4, h * 0.05), w, Math.max(1.4, h * 0.05));
    }
  }, []);

  const animar = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const passo = (agora: number) => {
      let mexe = false;
      for (let i = 0; i < HORAS_SEMANA; i++) {
        const d = alvo.current[i] - altura.current[i];
        if (parado) altura.current[i] = alvo.current[i];
        else if (agora - t0 < atraso.current[i]) mexe = mexe || d !== 0;
        else if (Math.abs(d) > 0.004) {
          altura.current[i] += d * 0.16;
          mexe = true;
        } else altura.current[i] = alvo.current[i];
      }
      desenhar();
      if (mexe) raf.current = requestAnimationFrame(passo);
    };
    raf.current = requestAnimationFrame(passo);
  }, [desenhar]);

  // Tamanho: deitada (dias em linhas) quando há largura; em pé no celular.
  useEffect(() => {
    const el = caixa.current;
    const c = tela.current;
    if (!el || !c) return;
    const medir = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const deitada = !matchMedia(EM_PE).matches;
      const colunas = deitada ? 24 : 7;
      const linhas = deitada ? 7 : 24;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      medida.current = { w, h, colunas, linhas, cw: w / colunas, ch: h / linhas, deitada };
      desenhar();
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [desenhar]);

  // Onda: as portas sobem a partir das que já estavam abertas.
  useEffect(() => {
    for (let i = 0; i < HORAS_SEMANA; i++) {
      const v = ligado || s.aberta[i] ? 1 : 0;
      if (alvo.current[i] !== v) {
        const dia = Math.floor(i / 24);
        const hora = i % 24;
        atraso.current[i] = pincel.current === null ? Math.abs(hora - 13) * 34 + dia * 48 : 0;
      }
      alvo.current[i] = v;
    }
    animar();
  }, [s.aberta, ligado, animar]);

  const qual = (e: React.PointerEvent) => {
    const m = medida.current;
    const r = tela.current?.getBoundingClientRect();
    if (!m || !r) return -1;
    const col = Math.floor((e.clientX - r.left) / m.cw);
    const lin = Math.floor((e.clientY - r.top) / m.ch);
    if (col < 0 || lin < 0 || col >= m.colunas || lin >= m.linhas) return -1;
    return m.deitada ? indice(lin, col) : indice(col, lin);
  };

  const fechadas = HORAS_SEMANA - s.horas;
  const { expediente: e } = s;
  const mudarHora = (campo: "abre" | "fecha", v: number) => {
    setLigado(false);
    const novo = { ...e, [campo]: v };
    if (novo.fecha <= novo.abre) {
      if (campo === "abre") novo.fecha = Math.min(24, novo.abre + 1);
      else novo.abre = Math.max(0, novo.fecha - 1);
    }
    s.mudarExpediente(novo);
  };

  return (
    <section className="semana" id="semana" aria-labelledby="semana-h2">
      <div className="semana__texto">
        <h2 id="semana-h2" className="titulo" aria-live="polite">
          {ligado ? (
            <>As 168 horas da semana, com alguém respondendo.</>
          ) : (
            <>Sua porta passa {fechadas} horas por semana fechada.</>
          )}
        </h2>
        <p className="corpo">
          {ligado
            ? "É isso que a Growlift monta: quando sua equipe está, ela atende. Quando não está, a atendente de IA responde e deixa tudo anotado."
            : "A semana tem 168 horas. Marque quando tem alguém atendendo na sua empresa: ajuste o horário ou toque nas portas."}
        </p>
      </div>

      <div className="semana__quadro">
        <div className="semana__dias" aria-hidden="true">
          {DIAS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="semana__horas" aria-hidden="true">
          {HORAS_ROTULO.map((h) => (
            <span key={h} style={{ "--h": h } as React.CSSProperties}>
              {h}h
            </span>
          ))}
        </div>
        <div className="semana__grade" ref={caixa}>
          <canvas
            ref={tela}
            role="img"
            aria-label={`Grade da semana: ${s.horas} horas com alguém atendendo e ${fechadas} horas com a porta fechada.`}
            onPointerDown={(ev) => {
              const i = qual(ev);
              if (i < 0) return;
              setLigado(false);
              pincel.current = !s.aberta[i];
              s.pintar(i, !s.aberta[i]);
              if (ev.pointerType === "mouse") ev.currentTarget.setPointerCapture(ev.pointerId);
            }}
            onPointerMove={(ev) => {
              if (pincel.current === null || ev.pointerType !== "mouse" || ev.buttons === 0) return;
              const i = qual(ev);
              if (i >= 0) s.pintar(i, pincel.current);
            }}
            onPointerUp={() => (pincel.current = null)}
            onPointerCancel={() => (pincel.current = null)}
          />
          {/* Sem JavaScript: a mesma semana, parada, com o horário de exemplo. */}
          <noscript>
            <div className="semana__parada">
              {Array.from({ length: HORAS_SEMANA }, (_, i) => (
                <i key={i} style={{ "--dia": Math.floor(i / 24) + 1, "--hora": (i % 24) + 1 } as React.CSSProperties} data-aberta={s.aberta[i] ? "" : undefined} />
              ))}
            </div>
          </noscript>
        </div>
      </div>

      <noscript>
        <style>{".semana__controles, .abre__puxar { display: none !important }"}</style>
      </noscript>
      <div className="semana__controles">
        <div className="dias" role="group" aria-label="Dias em que você atende">
          {DIAS.map((d, i) => (
            <button
              key={d}
              type="button"
              aria-pressed={e.dias[i]}
              onClick={() => {
                setLigado(false);
                s.mudarExpediente({ ...e, dias: e.dias.map((x, k) => (k === i ? !x : x)) });
              }}
            >
              {d}
            </button>
          ))}
        </div>
        <label className="hora">
          <span>Abro às</span>
          <select value={e.abre} onChange={(ev) => mudarHora("abre", Number(ev.target.value))}>
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {h}h
              </option>
            ))}
          </select>
        </label>
        <label className="hora">
          <span>Fecho às</span>
          <select value={e.fecha} onChange={(ev) => mudarHora("fecha", Number(ev.target.value))}>
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h + 1} value={h + 1}>
                {h + 1}h
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="botao semana__ligar" aria-pressed={ligado} onClick={() => setLigado((v) => !v)}>
          {ligado ? "Voltar ao meu horário" : fechadas > 0 ? `Atender nas outras ${fechadas}` : "Levantar tudo"}
        </button>
      </div>
    </section>
  );
}
