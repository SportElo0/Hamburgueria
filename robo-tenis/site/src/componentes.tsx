import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

/* ---------- mídia ---------- */

export function useMedia(query: string): boolean {
  const [ok, setOk] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const f = () => setOk(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [query]);
  return ok;
}

export const movimentoReduzido = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- fotos ---------- */

type FotoProps = {
  /** nome base em /img, ex.: "saibro" (usa saibro-16x9 e saibro-9x16) */
  nome?: string;
  alt: string;
  /** só uma proporção (closes e academia) */
  unica?: string;
  larguras?: number[];
  prioridade?: boolean;
  className?: string;
};

export function Foto({ nome, alt, unica, larguras, prioridade, className }: FotoProps) {
  const carregar = prioridade ? "eager" : "lazy";
  const set = (base: string, ws: number[], ext: string) => ws.map((w) => `/img/${base}-${w}.${ext} ${w}w`).join(", ");
  if (unica) {
    const ws = larguras ?? [1024, 1600];
    return (
      <picture className={className}>
        <source type="image/avif" srcSet={set(unica, ws, "avif")} sizes="100vw" />
        <img src={`/img/${unica}-${ws[0]}.webp`} srcSet={set(unica, ws, "webp")} sizes="100vw" alt={alt} loading={carregar} decoding="async" width={2688} height={1520} />
      </picture>
    );
  }
  return (
    <picture className={className}>
      <source media="(max-width: 767px)" type="image/avif" srcSet={set(`${nome}-9x16`, [640, 1080], "avif")} sizes="100vw" />
      <source media="(max-width: 767px)" type="image/webp" srcSet={set(`${nome}-9x16`, [640, 1080], "webp")} sizes="100vw" />
      <source type="image/avif" srcSet={set(`${nome}-16x9`, [1024, 1600, 2400], "avif")} sizes="100vw" />
      <img
        src={`/img/${nome}-16x9-1600.webp`}
        srcSet={set(`${nome}-16x9`, [1024, 1600, 2400], "webp")}
        sizes="100vw"
        alt={alt}
        loading={carregar}
        fetchPriority={prioridade ? "high" : undefined}
        decoding="async"
        width={2688}
        height={1520}
      />
    </picture>
  );
}

/* ---------- trajetória ---------- */

export type Quique = { x: number; y: number; rotulo?: string };
export type Segmento = { d: string; quiques: Quique[] };
export type TrajetoriaApi = { progresso: (p: number) => void };

/** Converte um caminho no quadro 0–100 para pixels da seção (x, y alternados). */
function escalar(d: string, w: number, h: number): string {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (n) => {
    const v = Number(n) * ((i++ % 2 === 0 ? w : h) / 100);
    return v.toFixed(1);
  });
}

/**
 * Um trecho do rali. O caminho é escrito num quadro 0–100 e desenhado em pixels
 * do tamanho real da seção (traço contínuo, sem deformar); bola e quiques são HTML em %.
 */
export const Trajetoria = forwardRef<TrajetoriaApi, { desktop: Segmento; celular: Segmento; inicial?: number; className?: string }>(
  function Trajetoria({ desktop, celular, inicial = 0, className }, ref) {
    const largo = useMedia("(min-width: 768px)");
    const seg = largo ? desktop : celular;
    const caixa = useRef<HTMLDivElement>(null);
    const linha = useRef<SVGPathElement>(null);
    const bola = useRef<HTMLSpanElement>(null);
    const marcas = useRef<(HTMLSpanElement | null)[]>([]);
    const atual = useRef(inicial);
    const [tam, setTam] = useState({ w: 100, h: 100 });

    useEffect(() => {
      const el = caixa.current;
      if (!el) return;
      const medir = () => {
        const r = el.getBoundingClientRect();
        if (r.width && r.height) setTam((t) => (Math.abs(t.w - r.width) < 1 && Math.abs(t.h - r.height) < 1 ? t : { w: r.width, h: r.height }));
      };
      medir();
      const ro = new ResizeObserver(medir);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const dPx = useMemo(() => escalar(seg.d, tam.w, tam.h), [seg.d, tam.w, tam.h]);
    // fração do caminho em que cada quique acontece (recalculada quando o desenho muda)
    const fracoes = useRef({ d: "", f: [] as number[] });
    // caminho fora da tela, só para medir (a geometria do caminho desenhado pode chegar atrasada)
    const medidor = useMemo(() => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", dPx);
      return { p, W: tam.w, H: tam.h, d: dPx };
    }, [dPx, tam.w, tam.h]);

    const aplicar = (p: number) => {
      const el = linha.current;
      if (!el) return;
      atual.current = p;
      const { p: geo, W, H, d: dAtual } = medidor;
      const total = geo.getTotalLength();
      if (!total) return;
      if (fracoes.current.d !== dAtual) {
        fracoes.current.d = dAtual;
        fracoes.current.f = seg.quiques.map((q) => {
          const qx = (q.x / 100) * W;
          const qy = (q.y / 100) * H;
          let melhor = 0;
          let dist = Infinity;
          for (let i = 0; i <= 240; i++) {
            const pt = geo.getPointAtLength((total * i) / 240);
            const dd = (pt.x - qx) ** 2 + (pt.y - qy) ** 2;
            if (dd < dist) {
              dist = dd;
              melhor = i / 240;
            }
          }
          return melhor;
        });
      }
      const c = Math.min(Math.max(p, 0), 1);
      el.style.strokeDashoffset = String(1 - c);
      const pt = geo.getPointAtLength(total * c);
      if (bola.current) {
        bola.current.style.left = `${(pt.x / W) * 100}%`;
        bola.current.style.top = `${(pt.y / H) * 100}%`;
        bola.current.style.opacity = c > 0.001 && c < 0.999 ? "1" : "0";
      }
      fracoes.current.f.forEach((f, i) => marcas.current[i]?.classList.toggle("ativo", c >= f - 0.002));
    };

    useImperativeHandle(ref, () => ({ progresso: aplicar }));
    // depois de cada desenho (mudou o tamanho da seção), reaplica o ponto atual do rali.
    // Espera um quadro: o navegador só recalcula a geometria do caminho depois do estilo.
    useLayoutEffect(() => {
      const id = requestAnimationFrame(() => aplicar(atual.current));
      return () => cancelAnimationFrame(id);
    });

    return (
      <div ref={caixa} className={`traj ${className ?? ""}`} aria-hidden="true">
        <svg viewBox={`0 0 ${tam.w} ${tam.h}`}>
          <path ref={linha} d={dPx} pathLength={1} className="traj-linha" />
        </svg>
        {seg.quiques.map((q, i) => (
          <span key={`${seg.d}-${i}`} ref={(el) => (marcas.current[i] = el)} className={`quique ${q.x > 62 ? "esq" : ""}`} style={{ left: `${q.x}%`, top: `${q.y}%` }}>
            <i className="marca" />
            {q.rotulo && <em className="rotulo">{q.rotulo}</em>}
          </span>
        ))}
        <span ref={bola} className="bola" />
      </div>
    );
  },
);

/* ---------- botões ---------- */

export function BotaoReserva({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={`botao botao-principal ${className ?? ""}`} href={href}>
      <span>{children}</span>
      <span className="botao-bola" aria-hidden="true" />
    </a>
  );
}

/* ---------- título que entra por linhas ---------- */

export function Titulo({ como: Tag = "h2", linhas, className, id }: { como?: "h1" | "h2"; linhas: string[]; className?: string; id?: string }) {
  return (
    <Tag className={className} id={id}>
      {linhas.map((l, i) => (
        <span className="linha" key={i}>
          <span className="linha-dentro">{l}</span>{" "}
        </span>
      ))}
    </Tag>
  );
}
