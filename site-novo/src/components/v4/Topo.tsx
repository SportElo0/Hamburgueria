export function Topo() {
  return (
    <header className="v4-topo">
      {/* Marca tipográfica provisória: não há arquivo oficial do logotipo com a palavra Growlift no projeto. */}
      <a className="v4-marca" href="#topo" aria-label="Growlift, voltar ao início">
        Growlift
      </a>
      <nav aria-label="Principal">
        <ul>
          <li>
            <a href="#solucoes">Soluções</a>
          </li>
          <li>
            <a href="#diagnostico">Diagnóstico</a>
          </li>
          <li>
            <a href="#contato">Contato</a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
