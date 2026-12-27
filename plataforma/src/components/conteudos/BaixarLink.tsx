'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

type Pronto = { blob: Blob; file: File; name: string };

/**
 * Download link for the Conteúdos tab that never leaves the page.
 * A plain link to an attachment makes the phone (above all the panel saved on the home screen, which has no browser
 * back button) open a bare file screen with no way back. So the file is fetched here and saved from the page:
 *  - phone: the share sheet ("Salvar imagem"/"Salvar vídeo"). Safari only opens it right inside the tap, so when the
 *    file is not downloaded yet the first tap prepares it ("Preparando…") and the button then asks for a second tap.
 *    `preparar` downloads it ahead of time (used on the single-image screen), so one tap is enough.
 *  - computer: a normal download.
 * It is a button, not a link, so a tap can never navigate to the file (even before the page finished loading). It never falls back to navigating to the file: on failure it says so and lets the person try again.
 */
export function BaixarLink({ href, className, children, preparar = false }: { href: string; className?: string; children: ReactNode; preparar?: boolean }) {
  const [estado, setEstado] = useState<'parado' | 'preparando' | 'pronto' | 'erro'>('parado');
  const pronto = useRef<Pronto | null>(null);
  const emCurso = useRef<Promise<Pronto | null> | null>(null);

  function buscar(): Promise<Pronto | null> {
    if (pronto.current) return Promise.resolve(pronto.current);
    if (emCurso.current) return emCurso.current;
    const p = (async () => {
      try {
        const res = await fetch(href, { credentials: 'same-origin' });
        if (!res.ok) return null;
        const blob = await res.blob();
        const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? 'arquivo';
        const file = new File([blob], name, { type: blob.type });
        pronto.current = { blob, file, name };
        return pronto.current;
      } catch {
        return null;
      } finally {
        emCurso.current = null;
      }
    })();
    emCurso.current = p;
    return p;
  }

  useEffect(() => {
    if (preparar) void buscar().then((r) => r && setEstado('pronto'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preparar, href]);

  const celular = () => typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const podeCompartilhar = (f: File) => typeof navigator.canShare === 'function' && typeof navigator.share === 'function' && navigator.canShare({ files: [f] });

  function baixarNoComputador(r: Pronto) {
    const url = URL.createObjectURL(r.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = r.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }

  function onClick() {
    const r = pronto.current;
    if (r) {
      // Everything below runs straight inside the tap, which is what Safari requires to open the share sheet.
      if (celular() && podeCompartilhar(r.file)) {
        navigator.share({ files: [r.file] }).catch(() => {});
      } else {
        baixarNoComputador(r);
      }
      return;
    }
    if (estado === 'preparando') return;
    setEstado('preparando');
    void buscar().then((feito) => {
      if (!feito) return setEstado('erro');
      setEstado('pronto');
      if (!celular()) baixarNoComputador(feito); // a computer needs no second tap
    });
  }

  const rotulo =
    estado === 'preparando' ? 'Preparando…' : estado === 'erro' ? 'Não deu. Tentar de novo' : estado === 'pronto' && celular() && !preparar ? 'Toque de novo para salvar' : children;

  return (
    <button type="button" onClick={onClick} className={className} aria-busy={estado === 'preparando'}>
      {rotulo}
    </button>
  );
}
