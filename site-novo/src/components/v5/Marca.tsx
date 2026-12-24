/** Marca oficial (símbolo do favicon) com o nome ao lado. */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="50 40 530 415" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M280 48H410L190 450H55Z" />
      <path fill="currentColor" fillRule="evenodd" d="M470 130L570 450H258Z M418 220L480 380H309Z" />
    </svg>
  );
}

export function Marca() {
  return (
    <a className="v5-marca" href="#topo" aria-label="Growlift, voltar ao início">
      <Simbolo />
      <span>Growlift</span>
    </a>
  );
}
