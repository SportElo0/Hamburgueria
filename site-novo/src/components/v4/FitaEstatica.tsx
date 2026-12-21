import { desenhar, estadoDoScroll, PRESET_CELULAR, PRESET_DESKTOP, type Preset } from "@/lib/v4/fita";

// Fita em repouso, gerada no build pela mesma geometria do canvas.
// Aparece sem JavaScript e com movimento reduzido.
function Cena({ preset, w, h, classe }: { preset: Preset; w: number; h: number; classe: string }) {
  const d = desenhar(preset, estadoDoScroll(preset, 0), w, h, null, 90);
  const f = (n: number) => Math.round(n * 10) / 10;
  const pts = (p: [number, number][]) => p.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
  const s = d.sinal;
  return (
    <svg className={classe} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${classe}-sombra`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={h * 0.02} />
        </filter>
      </defs>
      <g filter={`url(#${classe}-sombra)`} fill="rgba(24,32,58,0.11)" transform={`translate(${f(w * 0.012)} ${f(h * 0.05)})`}>
        {d.sombra.map((q, i) => (
          <polygon key={i} points={pts(q)} />
        ))}
      </g>
      <g strokeWidth="0.8" strokeLinejoin="round">
        {d.polis.map((p, i) => (
          <polygon key={i} points={pts(p.pts)} fill={p.cor} stroke={p.cor} />
        ))}
      </g>
      <circle cx={f(s.x)} cy={f(s.y)} r={f(s.r * 3)} fill="rgba(16,43,239,0.12)" />
      <circle cx={f(s.x)} cy={f(s.y)} r={f(s.r)} fill="#102BEF" />
    </svg>
  );
}

export function FitaEstatica() {
  return (
    <div className="v4-fita-svg" aria-hidden="true">
      <Cena preset={PRESET_DESKTOP} w={1672} h={941} classe="v4-fita-larga" />
      <Cena preset={PRESET_CELULAR} w={390} h={844} classe="v4-fita-alta" />
    </div>
  );
}
