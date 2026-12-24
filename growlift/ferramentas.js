// As cinco ferramentas grátis. Tudo acontece no aparelho de quem usa: nada vem para a Growlift nem fica guardado. O texto só sai se a pessoa copiar ou abrir o WhatsApp.
(function () {
  var f = document.querySelector('[data-app]'); if (!f) return;
  var $ = function (s) { return f.querySelector(s); }, v = function (n) { return (f.elements[n].value || '').trim(); };
  var nos = function (alvo, partes) { alvo.replaceChildren.apply(alvo, partes); };
  var no = function (tag, filhos) { var x = document.createElement(tag); x.append.apply(x, [].concat(filhos)); return x; };
  var falta = function (t) { return no('mark', '[' + t + ']'); };
  // "1.250,50", "1250.50" e "1250" são o mesmo número
  var valor = function (t) { t = t.replace(/[^\d.,]/g, ''); if (!t) return NaN; var i = Math.max(t.lastIndexOf(','), t.lastIndexOf('.')); if (i > -1 && (t.length - i - 1 === 3 && (t[i] === '.' || t.indexOf(',') !== i) || t.length - i - 1 === 0)) i = -1; var s = i < 0 ? t.replace(/\D/g, '') : t.slice(0, i).replace(/\D/g, '') + '.' + t.slice(i + 1).replace(/\D/g, ''); return parseFloat(s); };
  var reais = function (n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' '); };
  var zap = function () { var a = $('#zap'); if (a) a.href = 'https://wa.me/?text=' + encodeURIComponent(window.textoLimpo($('#texto'))); };
  var junta = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; };
  f.addEventListener('submit', function (ev) { ev.preventDefault(); });

  var apps = {
    mensagens: function () {
      var d = JSON.parse($('#dados').textContent);
      function pinta() {
        var s = d.situacoes.find(function (x) { return x.id === f.elements.situacao.value; }), usa = [];
        nos($('#texto'), s.texto.split(/(\{\w+\})/).map(function (p) { if (p[0] !== '{') return p; var k = p.slice(1, -1); usa.push(k); return v(k) || falta(d.campos[k][2]); }));
        f.querySelectorAll('[data-campo]').forEach(function (l) { l.hidden = usa.indexOf(l.dataset.campo) < 0; }); $('#dica').textContent = s.dica; zap();
      } return pinta;
    },
    orcamento: function () {
      var dia = function (n) { var t = v(n); return t ? t.split('-').reverse().join('/') : ''; }, pecas = Array.from(f.querySelectorAll('.peca'));
      var x = new Date(); x.setDate(x.getDate() + 10); f.elements.validade.value = [x.getFullYear(), ('0' + (x.getMonth() + 1)).slice(-2), ('0' + x.getDate()).slice(-2)].join('-');
      $('#mais').onclick = function () { var p = pecas.find(function (q) { return q.hidden; }); if (p) { p.hidden = false; p.querySelector('input').focus(); } if (!pecas.some(function (q) { return q.hidden; })) this.hidden = true; };
      return function () {
        var mao = valor(v('mao')), total = mao || 0, L = [], sem = [], br = function () { L.push(document.createElement('br')); }, linha = function () { L.push.apply(L, arguments); br(); };
        linha(no('b', ['Orçamento para ', v('cliente') || falta('nome do cliente')])); linha('Serviço: ', v('servico') || falta('o que vai ser feito')); br();
        linha('Mão de obra: ', isNaN(mao) ? falta('valor') : reais(mao));
        pecas.forEach(function (p) { var i = p.querySelectorAll('input'), n = i[0].value.trim(), q = valor(i[1].value); if (!n && isNaN(q)) return; if (isNaN(q)) sem.push('valor de ' + n); else total += q; linha((n || 'Peça') + ': ', isNaN(q) ? falta('valor') : reais(q)); });
        linha(no('b', ['Total: ', isNaN(mao) ? falta('total') : reais(total)])); br();
        if (v('fora')) linha('Não está incluído: ' + v('fora'));
        linha('Pagamento: ', v('pagamento') || falta('forma de pagamento')); linha('Começa em ', dia('inicio') || falta('data'), ' e termina em ', dia('fim') || falta('data'));
        if (v('garantia')) linha('Garantia do serviço: ' + v('garantia')); if (dia('validade')) linha('Este orçamento vale até ' + dia('validade') + '.'); br(); L.push('Posso seguir?');
        nos($('#texto'), L);
        [['servico', 'serviço'], ['pagamento', 'pagamento'], ['inicio', 'início'], ['fim', 'término']].forEach(function (k) { if (!v(k[0])) sem.push(k[1]); }); if (isNaN(mao)) sem.splice(v('servico') ? 0 : 1, 0, 'mão de obra');
        var aviso = sem.length ? 'Falta: ' + junta(sem) + '.' : v('fim') < v('inicio') ? 'A data de término está antes do início.' : ''; $('#falta').textContent = aviso; $('#falta').hidden = !aviso; zap();
      };
    },
    qr: function () {
      var c = $('#codigo'), x = c.getContext('2d'), frases = { whatsapp: 'Chame no WhatsApp', avaliacao: 'Conte como foi o atendimento' }, antes = 'whatsapp';
      $('#baixar').onclick = function () { c.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'qr-code-' + antes + '.png'; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, 'image/png'); };
      function endereco(t) {
        if (t === 'whatsapp') { var n = v('numero').replace(/\D/g, '').replace(/^0+/, ''); if (n.length > 11 && n.slice(0, 2) === '55') n = n.slice(2); if (!/^[1-9][1-9]\d{8,9}$/.test(n)) return [null, v('numero') ? 'Confira o número, com o DDD.' : 'Escreva o número com o DDD.']; return ['https://wa.me/55' + n + (v('mensagem') ? '?text=' + encodeURIComponent(v('mensagem')) : ''), '']; }
        var l = v('avaliar'), u; if (!l) return [null, 'Cole o link de avaliação.']; try { u = new URL(/^https?:/i.test(l) ? l : 'https://' + l); } catch (e) { return [null, 'Este link parece incompleto.']; }
        if (!/(^|\.)(google\.com|google\.com\.br|g\.page|goo\.gl|g\.co)$/.test(u.hostname)) return [null, 'Este link não é do Google. Copie de novo no perfil da empresa.']; u.protocol = 'https:'; return [u.href, ''];
      }
      return function () {
        var t = f.elements.destino.value, w = t === 'whatsapp'; if (t !== antes) { if (v('frase') === frases[antes]) f.elements.frase.value = frases[t]; antes = t; }
        [['numero', w], ['mensagem', w], ['avaliar', !w]].forEach(function (k) { $('[data-campo="' + k[0] + '"]').hidden = !k[1]; });
        var r = endereco(t), ok = !!r[0] && !!window.qrcode; $('#texto').textContent = r[0] || ''; $('#falta').textContent = r[1]; $('#falta').hidden = !r[1]; $('#baixar').disabled = $('#copiar').disabled = !ok;
        x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 1200); c.setAttribute('aria-label', ok ? 'QR Code que abre ' + r[0] : 'QR Code ainda vazio');
        if (!ok) { x.strokeStyle = '#c9d1e0'; x.lineWidth = 6; x.setLineDash([28, 22]); x.strokeRect(140, 140, 920, 920); x.setLineDash([]); return; }
        var q = window.qrcode(0, 'M'); q.addData(r[0]); q.make(); var n = q.getModuleCount(), frase = v('frase'), area = frase ? 960 : 1040, m = Math.floor(area / n), lado = m * n, ex = Math.round((1200 - lado) / 2), ey = frase ? 80 : ex; x.fillStyle = '#0b1020';
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(ex + j * m, ey + i * m, m, m);
        if (frase) { var tam = 72; do x.font = '600 ' + tam-- + 'px Onest, Arial, sans-serif'; while (x.measureText(frase).width > 1040 && tam > 24); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(frase, 600, ey + lado + (1200 - ey - lado) / 2); }
      };
    },
    conta: function () {
      return function () {
        var p = valor(v('perdidos')), k = valor(v('fecham')), r = valor(v('valor')), ok = ![p, k, r].some(isNaN) && k <= 10;
        $('#copiar').disabled = !ok; if (!ok) { $('#numero').textContent = '?'; $('#texto').textContent = k > 10 ? 'Na segunda pergunta, use um número de 0 a 10.' : 'Preencha os três números para ver a conta.'; return; }
        var mes = p * k / 10 * 4.3, num = function (n) { return n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }); };
        $('#numero').textContent = reais(Math.round(mes * r)).replace(/,00$/, ''); $('#texto').textContent = num(p) + (p === 1 ? ' pedido' : ' pedidos') + ' por semana sem resposta, com ' + num(k) + ' de cada 10 fechando, a ' + reais(r) + ' cada: cerca de ' + num(mes) + (mes < 2 ? ' serviço' : ' serviços') + ' por mês, ou ' + reais(Math.round(mes * r)).replace(/,00$/, '') + '. Vale se eles fechassem como os que você responde. É uma estimativa, não uma promessa.';
      };
    },
    perfil: function () {
      var c = Array.from(f.querySelectorAll('.ponto input'));
      return function () {
        var n = c.filter(function (i) { return i.checked; }).length; $('#numero').textContent = n + ' de ' + c.length;
        c.forEach(function (i, k) { $('[data-ponto="' + k + '"]').hidden = i.checked; }); $('#copiar').hidden = n === c.length;
        $('#conta').textContent = n === c.length ? 'Tudo certo. Agora é manter: uma foto nova e as avaliações respondidas toda semana.' : n ? 'Já estão certos. Falta arrumar, nesta ordem:' : 'Marque o que já está certo. A lista mostra a ordem para arrumar o resto.';
      };
    }
  };
  // /ferramentas/mensagens-prontas#limpeza já abre com a limpeza escolhida
  var escolhe = function () { var i = location.hash.slice(1), r = i && document.getElementById(i); if (r && r.type === 'radio') r.checked = true; };
  escolhe(); var pinta = apps[f.dataset.app](); addEventListener('hashchange', function () { escolhe(); pinta(); });
  f.addEventListener('input', pinta); f.addEventListener('change', pinta); pinta();
  if (f.dataset.app === 'qr' && document.fonts) document.fonts.load('600 72px Onest').then(pinta, function () {});
})();
