// Telas de exemplo dos itens de apoio (site, busca, avaliação, retomada), em HTML.
// Empresas fictícias, todas marcadas "Exemplo".

export function TelaSite() {
  return (
    <div className="flex h-full flex-col bg-white">
      <span className="selo-ex">Exemplo</span>
      <div className="flex items-center justify-between px-[18px] pt-[50px] pb-3 text-xs font-semibold">
        <span>Clínica Exemplo</span>
        <span aria-hidden="true" className="h-2.5 w-[22px] border-y-2 border-tinta" />
      </div>
      <div className="mx-3.5 mt-1 grid h-[180px] place-items-end-start bg-[#dbe8e3] p-3 text-[11px] text-grafite">Espaço para foto real da clínica</div>
      <p className="mx-[18px] mt-4 text-[25px] font-semibold leading-none tracking-[-0.04em]">Odontologia em Moema.</p>
      <p className="mx-[18px] mt-2 text-[12.5px] text-grafite">Consultas de segunda a sábado. Fale com a recepção pelo WhatsApp.</p>
      <span className="mx-[18px] mt-4 rounded-full bg-azul py-2.5 text-center text-[13px] font-semibold text-white">Agendar pelo WhatsApp</span>
    </div>
  );
}

export function TelaBusca() {
  return (
    <div className="flex h-full flex-col gap-3 bg-white px-3.5 pt-[50px] pb-3.5 text-[12.5px]">
      <span className="selo-ex">Exemplo</span>
      <div className="rounded-full border border-linha px-3.5 py-2.5">ar-condicionado em Campinas</div>
      <div className="rounded-2xl bg-[#eef3ff] p-3.5">
        <b className="mb-1.5 block text-[11.5px] text-azul-escuro">Resposta de IA</b>
        Algumas empresas atendem Campinas. A Climatize Exemplo faz instalação e conserto de split, com visita marcada pelo WhatsApp.
      </div>
      <div className="border-t border-linha pt-3">
        <small className="block text-[#2f6b2f]">climatize-exemplo.com.br</small>
        <strong className="my-0.5 block text-[15px] font-medium text-[#1a3fb8]">Ar-condicionado em Campinas: instalação e conserto</strong>
        <span className="text-grafite">Instalação, limpeza e manutenção de split. Fale pelo WhatsApp.</span>
      </div>
    </div>
  );
}

export function TelaAvaliacao() {
  return (
    <>
      <span className="selo-ex">Exemplo</span>
      <div className="zap-topo"><span className="avatar" aria-hidden="true">S</span><div><b>Solar Exemplo</b><small>online</small></div></div>
      <div className="conversa">
        <span className="marco">Depois da instalação</span>
        <div className="msg eu">
          Oi, Marina! Obrigado por escolher a Solar Exemplo. Se puder, conta no Google como foi a instalação.
          <span className="mt-1.5 block overflow-hidden rounded-xl border border-linha bg-white">
            <i className="block h-12 bg-[#e8efff]" aria-hidden="true" />
            <span className="block px-2.5 py-2 text-xs font-semibold">Avaliar no Google</span>
          </span>
          <time>10:12</time>
        </div>
      </div>
      <div className="zap-base" aria-hidden="true"><span>Mensagem</span><i /></div>
    </>
  );
}

export function TelaRetomada() {
  return (
    <>
      <span className="selo-ex">Exemplo</span>
      <div className="zap-topo"><span className="avatar" aria-hidden="true">C</span><div><b>Climatize Exemplo</b><small>online</small></div></div>
      <div className="conversa">
        <span className="marco">Segunda-feira</span>
        <p className="msg eu">Segue o orçamento da instalação, Paulo.<time>14:03</time></p>
        <span className="marco">Três dias depois</span>
        <p className="msg eu">Oi, Paulo! O orçamento continua valendo. Quer que eu reserve um horário nesta semana?<time>09:30</time></p>
        <p className="msg">Pode ser quinta de manhã.<time>09:47</time></p>
      </div>
      <div className="zap-base" aria-hidden="true"><span>Mensagem</span><i /></div>
    </>
  );
}

export const telasApoio = [TelaSite, TelaBusca, TelaAvaliacao, TelaRetomada];
