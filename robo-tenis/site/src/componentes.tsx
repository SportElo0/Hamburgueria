import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from "react";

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

/**
 * Um trecho do rali. O caminho fica num quadro 0–100 que estica com a seção
 * (o traço não deforma); a bola e as marcas de quique são HTML em %.
 */
export const Trajetoria = forwardRef<TrajetoriaApi, { desktop: Segmento; celular: Segmento; inicial?: number; className?: string }>(
  function Trajetoria({ desktop, celular, inicial = 0, className }, ref) {
    const largo = useMedia("(min-width: 768px)");
    const seg = largo ? desktop : celular;
    const linha = useRef<SVGPathElement>(null);
    const bola = useRef<HTMLSpanElement>(null);
    const marcas = useRef<(HTMLSpanElement | null)[]>([]);
    const atual = useRef(inicial);

    // fração do caminho em que cada quique acontece
    const fracoes = useMemo(() => ({ d: seg.d, f: [] as number[] }), [seg.d]);

    const aplicar = (p: number) => {
      const el = linha.current;
      if (!el) return;
      atual.current = p;
      const total = el.getTotalLength();
      if (fracoes.f.length !== seg.quiques.length) {
        fracoes.f = seg.quiques.map((q) => {
          let melhor = 0;
          let dist = Infinity;
          for (let i = 0; i <= 200; i++) {
            const pt = el.getPointAtLength((total * i) / 200);
            const dd = (pt.x - q.x) ** 2 + (pt.y - q.y) ** 2;
            if (dd < dist) {
              dist = dd;
              melhor = i / 200;
            }
          }
          return melhor;
        });
      }
      el.style.strokeDashoffset = String(1 - p);
      const pt = el.getPointAtLength(total * Math.min(Math.max(p, 0), 1));
      if (bola.current) {
        bola.current.style.left = `${pt.x}%`;
        bola.current.style.top = `${pt.y}%`;
        bola.current.style.opacity = p > 0.001 && p < 0.999 ? "1" : "0";
      }
      fracoes.f.forEach((f, i) => marcas.current[i]?.classList.toggle("ativo", p >= f - 0.002));
    };

    useImperativeHandle(ref, () => ({ progresso: aplicar }));
    useEffect(() => {
      aplicar(atual.current);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seg.d]);

    return (
      <div className={`traj ${className ?? ""}`} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path ref={linha} d={seg.d} pathLength={1} vectorEffect="non-scaling-stroke" className="traj-linha" />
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
