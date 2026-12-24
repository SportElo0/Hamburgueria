class DCLogic{constructor(p){this.props=p||{}}setState(o){Object.assign(this.state,o);pinta()}}
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { ativo: 0, vistos: 5, ligada: false, chegando: false, indo: false, falhas: [], etapa: 'dados', nota: 0, virou: false };
    this.palco = { current: null }; this.rastro = { current: null }; this.peca = { current: null };
    this.cartaoNota = { current: null }; this.ligaTela = { current: null }; this.pedido = { current: null }; this.chave = { current: null }; this.rodona = { current: null }; this.duvidas = { current: null }; this.pe = { current: null }; this.mais = { current: null }; this.aviso = { current: null };
  }
  componentDidMount() {
    this.calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.s = null; this.calda = 0; this.passo = 0; this.relogio = 0;
    this.refaz = () => { this.mede(); this.s = null; if (!this.rodando) this.anda(performance.now()); };
    this.tamanho = new ResizeObserver(this.refaz); this.tamanho.observe(this.palco.current); window.addEventListener('resize', this.refaz);
    this.calmo.addEventListener('change', this.refaz);
    this.mede(); this.montaChave(); this.montaDuvidas(); this.montaAviso(); this.montaDias();
    if (this.rola && !this.calmo.matches) this.setState({ vistos: 0 });
    const perto = new Map();
    this.vista = new IntersectionObserver((e) => { e.forEach((x) => perto.set(x.target, x.isIntersecting)); this.rodando = [...perto.values()].some(Boolean); cancelAnimationFrame(this.quadro); if (this.rodando) { this.antes = performance.now(); this.quadro = requestAnimationFrame((t) => this.anda(t)); } }, { rootMargin: '20% 0px' });
    this.vista.observe(this.palco.current); this.vista.observe(this.ligaTela.current);
    this.anda(performance.now());
  }
  componentWillUnmount() {
    this.rodando = false; cancelAnimationFrame(this.quadro); this.tamanho.disconnect(); this.vista.disconnect(); this.vistaLiga.disconnect(); this.vistaPe.disconnect(); clearTimeout(this.rolagem); clearTimeout(this.vira); window.removeEventListener('resize', this.refaz); window.removeEventListener('scroll', this.desceu); this.calmo.removeEventListener('change', this.refaz);
  }
  // o caminho: faixas deitadas ligadas por lados em pé, com cantos redondos
  mede() {
    const p = this.palco.current, d = [...p.querySelectorAll('li')], L = p.clientWidth, g = this.g = this.peca.current.offsetWidth / 0.86, u = g / 0.235, rc = u * 0.42;
    const lado = (n) => n.querySelector('.lado').offsetLeft, xd = lado(d[0]) + u * 0.52, xe = lado(d[1]) + u * 0.3175, ini = this.peca.current.offsetLeft + g * 0.43;
    const y = [...d.map((n) => n.offsetTop + g / 2), p.clientHeight - g / 2], T = this.trechos = []; let s = 0;
    const poe = (o) => { o.s = s; s += o.c; T.push(o); };
    for (let k = 0; k < 5; k++) {
      const dir = k % 2 === 0, x = dir ? xd : xe, sinal = dir ? 1 : -1, de = k === 0 ? ini : (dir ? xe + rc : xd - rc);
      poe({ x: de, y: y[k], dx: sinal, dy: 0, c: Math.abs(x - sinal * rc - de) });
      poe({ cx: x - sinal * rc, cy: y[k] + rc, a: -Math.PI / 2, g: sinal, r: rc, c: rc * Math.PI / 2 });
      poe({ x, y: y[k] + rc, dx: 0, dy: 1, c: y[k + 1] - y[k] - 2 * rc });
      poe({ cx: x - sinal * rc, cy: y[k + 1] - rc, a: dir ? 0 : Math.PI, g: sinal, r: rc, c: rc * Math.PI / 2 });
    }
    poe({ x: xd - rc, y: y[5], dx: -1, dy: 0, c: xd - rc + g }); // sai pela esquerda, para a próxima tela
    this.total = s; this.y = y; this.rc = rc;
    // nos lados em pé a rodinha acompanha a rolagem; nas faixas deitadas ela corre
    this.mapa = [[y[0] - rc, 0]]; for (let k = 0; k < 5; k++) { const v = T[k * 4 + 2]; this.mapa.push([v.y, v.s], [v.y + v.c, v.s + v.c]); } this.mapa.push([y[5] + rc * 0.9, s]);
    this.meios = [2, 6, 10, 14, 18].map((i) => T[i].s + T[i].c / 2);
    const r = document.scrollingElement || document.documentElement; this.rola = window.innerHeight < 1600 && r.scrollHeight > window.innerHeight + 60; this.alto = p.clientHeight;
    const q = Math.min(2, window.devicePixelRatio || 1), c = this.rastro.current; this.q = q; this.cs = c.offsetWidth; c.width = c.height = Math.round(this.cs * q);
  }
  ponto(s) {
    const T = this.trechos; if (s < 0) return [T[0].x + s, T[0].y];
    let o = T[T.length - 1]; for (const k of T) if (s <= k.s + k.c) { o = k; break; }
    const d = Math.min(s - o.s, o.c); if (o.r === undefined) return [o.x + o.dx * d, o.y + o.dy * d];
    const w = o.a + o.g * d / o.r; return [o.cx + Math.cos(w) * o.r, o.cy + Math.sin(w) * o.r];
  }
  // onde a rodinha deve estar para a rolagem de agora: sempre perto do meio da tela
  alvo() {
    if (!this.rola) return this.meios[this.passo % 5];
    const v = window.innerHeight, b = this.palco.current.getBoundingClientRect(), r = document.scrollingElement || document.documentElement;
    const resta = Math.max(0, r.scrollHeight - v - r.scrollTop), perto = v * 0.56 - b.top, ultimo = perto + resta;
    // se a página acaba antes, a rodinha adianta só no último trecho, para chegar ao fim
    const f = Math.min(1, Math.max(0, 1 - resta / (v * 0.7))), foco = perto + Math.max(0, this.alto - ultimo) * f * f * (3 - 2 * f);
    this.k = -1; this.y.forEach((y, k) => { if (k < 5 && foco >= y - this.rc) this.k = k; });
    if (this.calmo.matches) return this.meios[Math.max(0, this.k)];
    const M = this.mapa; if (foco <= M[0][0]) return M[0][1];
    for (let i = 1; i < M.length; i++) if (foco <= M[i][0]) return M[i - 1][1] + (M[i][1] - M[i - 1][1]) * (foco - M[i - 1][0]) / (M[i][0] - M[i - 1][0]);
    return this.total;
  }
  // terceira tela: a chave liga com um toque, arrastando ou pelo teclado
  montaChave() {
    const c = this.chave.current; let x0 = 0, y0 = 0, l0 = 0, preso = false, mexeu = false;
    c.addEventListener('pointerdown', (e) => { if (e.button) return; preso = true; mexeu = false; x0 = e.clientX; y0 = e.clientY; l0 = Math.max(0, this.l || 0); });
    c.addEventListener('pointermove', (e) => { if (!preso) return; const d = e.clientX - x0; if (!mexeu && Math.abs(d) > 7 && Math.abs(d) > Math.abs(e.clientY - y0) * 1.5) { mexeu = true; c.setPointerCapture(e.pointerId); } if (mexeu) this.puxa = Math.min(1, Math.max(0, l0 + d / (c.clientWidth - c.clientHeight))); });
    const solta = () => { if (preso && mexeu) { this.ligado = this.puxa > 0.45; this.puxa = null; this.abriu(); } preso = false; };
    c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', solta);
    c.addEventListener('dragstart', (e) => e.preventDefault());
    c.addEventListener('click', () => { if (mexeu) { mexeu = false; return; } this.ligado = !this.ligado; this.abriu(); });
    this.pedido.current.addEventListener('input', (e) => this.confere(e));
    this.pedido.current.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.campo-pedido input')) { e.preventDefault(); this.marca(); } });
  }
  // o botão de dúvidas abre o chat de verdade, que só é carregado no primeiro toque; se ele não abrir (ou na demonstração), aparece o cartão do WhatsApp
  montaDuvidas() {
    const d = this.duvidas.current, b = d.lastElementChild, c = d.firstElementChild, vendo = new Map(), muda = (abre) => { c.hidden = !abre; b.setAttribute('aria-expanded', String(abre)); b.textContent = abre ? 'Fechar' : 'Tirar dúvidas'; };
    b.addEventListener('click', () => { if (!c.hidden) return muda(false); this.abreChat(b).catch(() => muda(true)); }); d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !c.hidden) { muda(false); b.focus(); } });
    this.mostraDuvidas = () => { const depois = vendo.get(this.pe.current) || vendo.get(this.mais.current), sim = depois || (vendo.get(this.ligaTela.current) && !this.state.ligada); d.classList.toggle('fora', !sim); if (!sim) muda(false);
      const livre = this.pediuAviso || !vendo.get(this.ligaTela.current); this.aviso.current.classList.toggle('fora', !(this.pergunta && livre)); };
    const anota = (e) => { e.forEach((x) => vendo.set(x.target, x.isIntersecting)); this.mostraDuvidas(); };
    this.vistaLiga = new IntersectionObserver(anota, { rootMargin: '0px 0px -45% 0px' }); this.vistaLiga.observe(this.ligaTela.current);
    this.vistaPe = new IntersectionObserver(anota, { rootMargin: '0px 0px -84px 0px' }); this.vistaPe.observe(this.pe.current); this.vistaPe.observe(this.mais.current);
  }
  async abreChat(b) {
    const s = document.querySelector('meta[name="sistema"]')?.content; if (!s) throw new Error('demonstração');
    if (this.chamando) return; this.chamando = true; b.textContent = 'Abrindo…';
    try {
      if (!document.getElementById('growlift-chat-botao')) await new Promise((ok, erro) => {
        const e = document.createElement('script'), desiste = setTimeout(erro, 8000); e.src = `${s}/chat.js`; e.dataset.chave = 'pk_growlift_site'; e.dataset.texto = 'Tirar dúvidas'; e.dataset.cor = '#0865fe';
        e.onload = () => { clearTimeout(desiste); ok(); }; e.onerror = () => { clearTimeout(desiste); e.remove(); erro(); }; document.head.append(e);
        // ao fechar o chat, o foco volta para o botão do site
        window.addEventListener('message', (m) => { if (m.origin === s && m.data?.growlift === 'fechar') setTimeout(() => b.focus({ preventScroll: true })); });
      });
      document.getElementById('growlift-chat-botao').click(); setTimeout(() => document.getElementById('growlift-chat-quadro')?.focus());
    } finally { this.chamando = false; b.textContent = 'Tirar dúvidas'; }
  }
  // cookies: pergunta quando a pessoa começa a descer; a resposta fica guardada no navegador, e a contagem de visitas (sem cookies) só carrega com o "Pode"
  montaAviso() {
    const a = this.aviso.current, [sim, nao] = a.querySelectorAll('button'), guarda = 'growlift-contagem', conta = () => { if (!document.querySelector('meta[name="sistema"]') || document.getElementById('contagem')) return; const e = document.createElement('script'); e.id = 'contagem'; e.src = '/_vercel/insights/script.js'; e.defer = true; document.head.append(e); }, responde = (r) => { const era = this.contagem; this.contagem = r; try { localStorage.setItem(guarda, r); } catch {} if (r === 'sim') conta(); else if (era === 'sim') return location.reload(); this.pergunta = this.pediuAviso = false; this.mostraDuvidas(); };
    sim.addEventListener('click', () => responde('sim')); nao.addEventListener('click', () => responde('nao'));
    try { this.contagem = { sim: 'sim', nao: 'nao' }[localStorage.getItem(guarda)]; } catch {} if (this.contagem === 'sim') conta();
    this.desceu = () => { if (this.contagem || this.pergunta || !this.rola || window.scrollY < window.innerHeight * 0.35) return; this.pergunta = true; this.mostraDuvidas(); };
    window.addEventListener('scroll', this.desceu, { passive: true });
    this.pe.current.querySelector('.abre-aviso').addEventListener('click', () => { this.pergunta = this.pediuAviso = true; this.mostraDuvidas(); sim.focus({ preventScroll: true }); });
  }
  // corrigiu o campo, o aviso some
  confere(e) { const n = e.target.name; if (this.state.falhas.includes(n)) this.setState({ falhas: this.state.falhas.filter((x) => x !== n) }); }
  // depois de abrir, traz o pedido inteiro para a tela
  abriu() {
    clearTimeout(this.rolagem); this.parado = 0; if (!this.rodando) this.anda(performance.now()); if (!this.ligado) return; this.buscaDias();
    this.rolagem = setTimeout(() => {
      const v = window.innerHeight, f = this.pedido.current.getBoundingClientRect().bottom - v + 20, d = Math.min(f, this.chave.current.getBoundingClientRect().top - 24);
      if (this.rola && d > 4) window.scrollBy({ top: d, behavior: this.calmo.matches ? 'auto' : 'smooth' });
    }, this.calmo.matches ? 240 : 2100);
  }
  ligaAnda(agora, dt) {
    const c = this.chave.current, v = window.innerHeight; let a = 0;
    if (this.puxa !== null && this.puxa !== undefined) a = this.puxa;
    else if (this.ligado) a = 1;
    else if (this.rola && !this.calmo.matches) { const r = c.getBoundingClientRect(), meio = r.top + r.height / 2; a = -Math.min(1, Math.max(0, (meio - v * 0.74) / (v * 0.3))); }
    if (this.l === null || this.l === undefined || this.calmo.matches) this.l = a;
    this.l += (a - this.l) * (1 - Math.exp(-dt / (this.puxa != null ? 30 : 110))); if (Math.abs(a - this.l) < 0.0006) this.l = a;
    // parada, ela dá um empurrãozinho de vez em quando para mostrar que mexe
    this.parado = a === 0 && this.l === 0 && !this.calmo.matches ? (this.parado || 0) + dt : 0; const t = (this.parado % 3600) - 2700, dica = t > 0 ? Math.sin(Math.PI * t / 900) ** 2 * 0.035 : 0;
    const l = this.l + dica; if (l !== this.lv) {
      this.lv = l; const n = this.rodona.current, e = Math.max(0, -l), k = c.clientHeight, sobe = Math.min(1, e * 6);
      n.style.setProperty('--l', Math.max(0, l).toFixed(4)); n.style.transform = e ? `translate(${-(c.offsetLeft + k) * e}px, ${-k * 0.05 * sobe}px) scale(${1 + 0.1 * sobe})` : 'none';
    }
    const ligada = this.l > (this.state.ligada ? 0.9 : 0.985), chegando = this.l < -0.03, indo = this.l > 0.06;
    if (ligada !== this.state.ligada || chegando !== this.state.chegando || indo !== this.state.indo) { this.setState({ ligada, chegando, indo }); this.mostraDuvidas(); }
  }
  // qualquer nota leva ao mesmo lugar: a página da Growlift no Google
  avalia(n) {
    this.setState({ nota: n }); clearTimeout(this.vira);
    this.vira = setTimeout(() => { this.setState({ virou: true }); requestAnimationFrame(() => this.cartaoNota.current.querySelector('.nossa').focus({ preventScroll: true })); }, this.calmo.matches ? 250 : 850);
  }
  voltaNota() { clearTimeout(this.vira); this.setState({ nota: 0, virou: false }); requestAnimationFrame(() => this.cartaoNota.current.querySelector('.estrelas button').focus({ preventScroll: true })); }
  // confere os campos, na ordem em que aparecem na tela
  faltas() {
    const p = this.pedido.current, q = (n) => p.querySelector(`[name="${n}"]`), falhas = ['empresa', 'ramo', 'cidade'].filter((n) => q(n).value.trim().length < 2);
    const z = q('zap').value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); if (!/^[1-9]{2}9?\d{8}$/.test(z)) falhas.push('zap');
    if (!this.semCalendario && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q('email').value.trim())) falhas.push('email');
    if (!this.semCalendario && !p.querySelector('[name="hora"]:checked')) falhas.push('hora');
    if (!q('aceite').checked) falhas.push('aceite');
    return falhas;
  }
  mostraFaltas(falhas) { this.setState({ falhas }); this.pedido.current.querySelector(`[name="${falhas[0]}"]`)?.focus(); }
  // um botão só: manda o pedido e marca a conversa no dia escolhido. O sistema cria a reunião na agenda da Growlift, com um link novo do Google Meet, e avisa a equipe com os dados da empresa. Na demonstração nada sai da página
  async marca() {
    const p = this.pedido.current, q = (n) => p.querySelector(`[name="${n}"]`), v = (n) => q(n).value.trim(), falhas = this.faltas();
    if (falhas.length) return this.mostraFaltas(falhas);
    const h = p.querySelector('[name="hora"]:checked');
    if (!this.sistema) return this.confirma(this.dias[+p.querySelector('[name="dia"]:checked').value].data, h.value);
    // o mesmo formulário mandado de novo (internet caiu, horário pego) não vira dois pedidos
    const junto = ['empresa', 'ramo', 'cidade', 'zap'].map(v).join('|'); if (junto !== this.mandado) { this.mandado = junto; this.vez = crypto.randomUUID(); this.bilhete = null; }
    if (!this.bilhete) {
      const r = await this.manda('pedidos', {
        nome: v('empresa'), telefone: v('zap'), cidade: v('cidade'), necessidade: 'Pediu o diagnóstico gratuito pelo site.', preferencia_contato: 'WhatsApp', aceite_whatsapp: false, chave_idempotencia: this.vez, site_url: q('site_url').value,
        extras: { ramo: v('ramo') }, campanha: Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^(utm_(source|medium|campaign|term|content)|gclid|fbclid)$/.test(k)).map(([k, x]) => [k, x.slice(0, 120)])),
      });
      if (!r) return;
      if (r.campos) { const de = { nome: 'empresa', telefone: 'zap', cidade: 'cidade', ramo: 'ramo' }, f = Object.keys(r.campos).map((k) => de[k]).filter(Boolean); if (f.length) return this.mostraFaltas(f); }
      if (r.erro) return this.avisa(r.erro);
      this.bilhete = r.reuniao; if (!r.reuniao || this.semCalendario) return this.semDia();
    }
    const r = await this.manda('reunioes', { reuniao: this.bilhete, inicio: h.value, email: v('email') });
    if (!r) return;
    if (r.campos?.email) return this.mostraFaltas(['email']);
    if (r.codigo === 503) return this.semDia(r.erro);
    if (r.erro) {
      if (r.codigo === 404) this.bilhete = null;
      // o horário foi pego por outra pessoa: mostra os que sobraram
      if (r.codigo === 409) { const n = await this.fala('reunioes/horarios', { reuniao: this.bilhete }); if (n.dias?.length) this.pintaDias(n.dias); }
      return this.avisa(r.erro);
    }
    const d = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(r.inicio)).map((x) => [x.type, x.value]));
    const b = p.querySelector('.recado .enviar'); if (/^https:\/\/meet\.google\.com\//.test(r.meet)) b.href = r.meet; else b.hidden = true;
    this.confirma(`${d.year}-${d.month}-${d.day}`, `${+d.hour}h${d.minute === '00' ? '' : d.minute}`);
  }
  // fala com o sistema da Growlift
  async fala(caminho, corpo) {
    const corta = new AbortController(), tempo = setTimeout(() => corta.abort(), 25000);
    try {
      const r = await fetch(`${this.sistema}/api/publico/${caminho}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chave: 'pk_growlift_site', ...corpo }), signal: corta.signal }), d = await r.json();
      return r.ok ? d : { ...d, erro: d.erro || 'Não deu certo agora. Tente de novo em instantes.', codigo: r.status };
    } catch { return { erro: 'Não consegui enviar. Confira a internet e tente de novo.', codigo: 0 }; } finally { clearTimeout(tempo); }
  }
  // o mesmo, com o botão esperando; devolve null se já havia um envio andando
  async manda(caminho, corpo) {
    if (this.mandando) return null; this.mandando = true;
    const b = this.pedido.current.querySelector('.pedido .enviar'), texto = this.semCalendario ? 'Enviar pedido' : 'Marcar conversa'; b.textContent = this.semCalendario ? 'Enviando…' : 'Marcando…'; b.setAttribute('aria-disabled', 'true'); this.avisa('');
    try { return await this.fala(caminho, corpo); } finally { b.textContent = texto; b.removeAttribute('aria-disabled'); this.mandando = false; }
  }
  avisa(texto) { this.pedido.current.querySelector('.aviso-envio').textContent = texto; }
  // o pedido chegou, mas não há dia para oferecer (agenda desligada, cheia ou o Google fora do ar): a equipe combina
  semDia(texto) {
    const r = this.pedido.current.querySelector('.recado'), b = r.querySelector('.enviar');
    r.querySelector('h3').textContent = 'Pedido recebido.'; r.querySelector('.quando').textContent = texto || 'A gente chama você no WhatsApp para combinar o dia da conversa.'; r.querySelector('.depois').textContent = 'Nada começa sem o seu ok.'; b.hidden = true; this.vai('pronto', '.recado');
  }
  // passa para a próxima etapa e traz o começo dela para a tela
  vai(etapa, onde) {
    this.setState({ falhas: [], etapa });
    setTimeout(() => { this.pedido.current.querySelector(onde).focus({ preventScroll: true }); const t = this.chave.current.getBoundingClientRect().top; if (this.rola && t < 24) window.scrollBy({ top: t - 90, behavior: this.calmo.matches ? 'auto' : 'smooth' }); }, 60);
  }
  // o calendário dos próximos 30 dias; de verdade, os horários livres vêm do sistema, e na demonstração são sorteados aqui, do mesmo jeito
  montaDias() {
    this.sistema = document.querySelector('meta[name="sistema"]')?.content || ''; this.pedido.current.classList.toggle('de-verdade', !!this.sistema);
    this.pedido.current.querySelector('.dias').addEventListener('change', () => { this.pintaHoras(); const r = this.pedido.current.querySelector('.horas').getBoundingClientRect(); if (r.bottom > innerHeight - 24) window.scrollBy({ top: r.bottom - innerHeight + 24, behavior: this.calmo.matches ? 'auto' : 'smooth' }); });
    if (this.sistema) return this.pintaDias([]);
    const feriado = ['1/1', '21/4', '1/5', '7/9', '12/10', '2/11', '15/11', '20/11', '25/12'], dias = [];
    for (let n = 1, uteis = 0; n <= 30; n++) { const d = this.dia(n); if (d.getDay() % 6 && !feriado.includes(`${d.getDate()}/${d.getMonth() + 1}`) && ++uteis >= 2) dias.push({ data: this.iso(d), horas: this.sorteia(this.iso(d)).map((h) => ({ id: `${h}h`, texto: `${h}h` })) }); }
    this.pintaDias(dias);
  }
  // ligado ao sistema, os horários livres chegam quando a pessoa abre a chave; sem eles, o formulário vai sozinho e a equipe combina o dia
  async buscaDias() {
    if (!this.sistema || this.buscou) return; this.buscou = true;
    const r = await this.fala('reunioes/horarios', {}); if (r.dias?.length) return this.pintaDias(r.dias);
    const p = this.pedido.current; this.semCalendario = true; p.classList.add('sem-dias');
    p.querySelector('.pedido h3').textContent = 'Agora conte da sua empresa.'; p.querySelector('.conta').textContent = 'A gente estuda a sua empresa e chama você no WhatsApp para combinar o dia da conversa.'; p.querySelector('.pedido .enviar').textContent = 'Enviar pedido';
  }
  dia(n) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  iso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  // 2 ou 3 horários por dia, em partes diferentes do dia; o sorteio sai da própria data, então não muda a cada visita
  sorteia(data) {
    const sorte = (x) => { let v = 2166136261; for (const c of `${data}:${x}`) v = Math.imul(v ^ c.charCodeAt(0), 16777619); v ^= v >>> 15; v = Math.imul(v, 2246822507); return (v ^ v >>> 13) >>> 0; };
    const parte = (h) => (h < 12 ? 0 : h < 18 ? 1 : 2), fila = [9, 10, 11, 14, 15, 16, 17, 19, 20].sort((a, b) => sorte(a) - sorte(b)), saem = [], cabe = (h) => saem.every((e) => Math.abs(e - h) >= 2);
    for (const quantas = 2 + sorte('quantas') % 2; saem.length < quantas;) saem.push((saem.length < 2 && fila.find((h) => cabe(h) && saem.every((e) => parte(e) !== parte(h)))) || fila.find(cabe));
    return saem.sort((a, b) => a - b);
  }
  // as semanas inteiras de hoje até o último dia; só os dias com horário livre viram botão
  pintaDias(dias) {
    const c = this.pedido.current.querySelector('.dias'), era = this.dias?.[+c.querySelector(':checked')?.value]?.data, fica = Math.max(0, dias.findIndex((d) => d.data === era)), meses = new Set(), mes = (d, o) => d.toLocaleDateString('pt-BR', { month: o }).replace('.', '');
    const fim = Math.max(30, dias.length && Math.round((new Date(`${dias.at(-1).data}T12:00:00`) - this.dia(0)) / 864e5)), quadros = []; this.dias = dias;
    for (let n = -this.dia(0).getDay(); n <= fim; n++) {
      const d = this.dia(n), k = dias.findIndex((x) => x.data === this.iso(d)), livre = k >= 0, q = document.createElement(livre ? 'label' : 'span'), s = livre ? document.createElement('span') : q; q.className = livre ? 'opcao' : 'fora'; quadros.push(q);
      if (n < 0) { q.setAttribute('aria-hidden', 'true'); continue; }
      meses.add(mes(d, 'long')); s.textContent = d.getDate(); if (n === 0 || d.getDate() === 1) { const b = document.createElement('b'); b.textContent = mes(d, 'short'); s.append(b); }
      if (livre) { const i = document.createElement('input'); Object.assign(i, { type: 'radio', name: 'dia', value: String(k), checked: k === fica }); i.setAttribute('aria-label', `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${dias[k].horas.length === 1 ? '1 horário' : `${dias[k].horas.length} horários`}`); q.append(i, s); }
    }
    c.replaceChildren(...quadros); const m = [...meses].join(' e '); this.pedido.current.querySelector('.titulo-mes').textContent = m[0].toUpperCase() + m.slice(1); this.pintaHoras();
  }
  pintaHoras() {
    const p = this.pedido.current; if (!this.dias.length) { p.querySelector('.titulo-dia').textContent = 'Abrindo o calendário…'; return; }
    const dia = this.dias[+p.querySelector('[name="dia"]:checked').value], nome = new Date(`${dia.data}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    p.querySelector('.titulo-dia').textContent = nome[0].toUpperCase() + nome.slice(1);
    p.querySelector('.horas').replaceChildren(...dia.horas.map((h) => { const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); l.className = 'opcao'; Object.assign(i, { type: 'radio', name: 'hora', value: h.id }); s.textContent = h.texto; l.append(i, s); return l; }));
  }
  confirma(data, hora) {
    const dia = new Date(`${data}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    this.pedido.current.querySelector('.quando').textContent = `${dia[0].toUpperCase()}${dia.slice(1)}, às ${hora}, pelo Google Meet.`; this.vai('pronto', '.recado');
  }
  anda(agora) {
    const dt = Math.min(64, agora - (this.antes || agora)); this.antes = agora; this.ligaAnda(agora, dt);
    if (!this.rola && !this.calmo.matches) { this.relogio += dt; if (this.relogio > 3600) { this.relogio = 0; this.passo++; if (this.passo % 5 === 0) this.s = -this.g; } }
    const a = this.alvo(), pula = this.s === null || this.calmo.matches; if (pula) this.s = a;
    const falta = a - this.s; this.s += falta * (1 - Math.exp(-dt / (this.rola ? 130 : 420)));
    const base = this.g * 1.5, meta = pula ? base : Math.max(-this.g * 4.4, Math.min(this.g * 4.4, base + (a - this.s) * (this.rola ? 0.9 : 0.5)));
    this.calda += (meta - this.calda) * (pula ? 1 : 1 - Math.exp(-dt / 90));
    if (this.s !== this.sv || Math.abs(this.calda - this.cv) > 0.2) { this.desenha(this.s, this.calda); this.sv = this.s; this.cv = this.calda; }
    let i = 0; this.trechos.forEach((o, k) => { if (k % 4 === 0 && k < 20 && this.s >= o.s + o.c * 0.5) i = k / 4; });
    const vistos = this.rola && !this.calmo.matches ? Math.max(this.ligou ? this.state.vistos : 0, this.k + 1) : 5; this.ligou = true;
    if (i !== this.state.ativo || vistos !== this.state.vistos) this.setState({ ativo: i, vistos });
    if (this.rodando) this.quadro = requestAnimationFrame((t) => this.anda(t));
  }
  desenha(s, calda) {
    const [x, y] = this.ponto(s), p = this.peca.current, m = this.cs / 2, r = this.rastro.current;
    p.style.transform = `translate(${x - p.offsetLeft - this.g * 0.43}px, ${y - p.offsetTop - this.g * 0.43}px)`;
    r.style.transform = `translate(${x - m}px, ${y - m}px)`;
    const c = r.getContext('2d'), N = 48; c.setTransform(this.q, 0, 0, this.q, (m - x) * this.q, (m - y) * this.q); c.clearRect(x - m, y - m, this.cs, this.cs);
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,101,254,.0275)';
    const n = 40, pts = []; for (let k = 0; k <= n; k++) pts.push(this.ponto(s - calda * k / n));
    for (let i = 0; i < N; i++) { c.lineWidth = this.g * (0.7 + 0.18 * (i * 5 % 12) / 11); const ate = n * Math.pow(1 - i / N, 1.25); c.beginPath(); c.moveTo(x, y); for (let k = 1; k <= ate; k++) c.lineTo(pts[k][0], pts[k][1]); const f = this.ponto(s - calda * ate / n); c.lineTo(f[0], f[1]); c.stroke(); }
  }
  renderVals() {
    const v = { palco: this.palco, rastro: this.rastro, peca: this.peca };
    for (let i = 0; i < 5; i++) { v['f' + (i + 1)] = i < this.state.vistos ? 'dobra' : 'dobra espera'; v['i' + (i + 1)] = i === this.state.ativo ? 'sim' : 'nao'; }
    const m = this.state; Object.assign(v, { ligaTela: this.ligaTela, chave: this.chave, rodona: this.rodona, pedido: this.pedido, duvidas: this.duvidas, pe: this.pe, mais: this.mais, aviso: this.aviso, marca: () => this.marca() });
    v.liga = `liga-tela${m.ligada ? ' ligada' : ''}${m.chegando ? ' chegando' : ''}${m.indo ? ' indo' : ''}`; v.marcada = m.ligada ? 'true' : 'false';
    ['empresa', 'ramo', 'cidade', 'zap', 'email'].forEach((n) => { v[n] = m.falhas.includes(n) ? 'campo-pedido falha' : 'campo-pedido'; }); v.aceite = m.falhas.includes('aceite') ? 'aceite falha' : 'aceite';
    v.cartaoNota = this.cartaoNota; v.voltaNota = () => this.voltaNota();
    v.avaliacao = `cartao pergunta${m.virou ? ' virou' : ''}${m.ativo === 3 && !m.nota ? ' chama' : ''}`;
    for (let i = 1; i < 6; i++) { v['s' + i] = i <= m.nota ? 'cheia' : 'vaga'; v['d' + i] = () => this.avalia(i); }
    v.formulario = m.etapa === 'dados' ? 'pedido' : 'pedido some'; v.recado = m.etapa === 'pronto' ? 'recado' : 'recado some'; v.hora = m.falhas.includes('hora') ? 'da-hora falha' : 'da-hora';
    return v;
  }
}
// a janelinha do chat acompanha o teclado do celular
(() => { const v = window.visualViewport, h = document.documentElement; if (!v) return; const mede = () => { const t = v.scale > 1.05 ? 0 : Math.max(0, Math.round(window.innerHeight - v.height - v.offsetTop)); h.style.setProperty('--teclado', (t > 80 ? t : 0) + 'px'); h.style.setProperty('--altura-vista', Math.round(v.scale > 1.05 ? window.innerHeight : v.height) + 'px'); h.toggleAttribute('data-teclado', t > 80); }; v.addEventListener('resize', mede); v.addEventListener('scroll', mede); mede(); })();

const nos=[];for(const[d,a]of[['classe','class'],['marcada','aria-checked'],['ref','ref'],['toque','toque']])document.querySelectorAll(`[data-${d}]`).forEach(n=>nos.push([n,a,n.dataset[d]]));
const comp=new Component({});function pinta(){const v=comp.renderVals();nos.forEach(([n,a,k])=>{if(a==='ref')v[k].current=n;else if(a==='toque')n.onclick=v[k];else if(n.getAttribute(a)!==v[k])n.setAttribute(a,v[k])})}
pinta();comp.componentDidMount();
