'use client';

import { useState, type ReactNode } from 'react';

/**
 * Download link for the Conteúdos tab that keeps the person inside the panel.
 * A plain link to a file sent as an attachment makes the phone (above all the panel saved on the home screen, which
 * has no browser back button) leave the page for a bare file screen with no way back. Here the file is fetched and
 * saved from the page itself: the phone's share sheet ("Salvar imagem", "Salvar vídeo") when it has one, otherwise a
 * normal download. If anything fails, it falls back to the plain link.
 */
export function BaixarLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const [busy, setBusy] = useState(false);

  async function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(href, { credentials: 'same-origin' });
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? 'arquivo';
      const file = new File([blob], name, { type: blob.type });
      const phone = /iPhone|iPad|Android/i.test(navigator.userAgent);
      if (phone && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    } catch {
      window.location.href = href;
    } finally {
      setBusy(false);
    }
  }

  return (
    <a href={href} onClick={onClick} className={className} aria-busy={busy} download>
      {busy ? 'Baixando…' : children}
    </a>
  );
}
