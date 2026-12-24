// Botão "Copiar" dos modelos do blog e das ferramentas. O negrito vira *negrito*, que é como o WhatsApp entende.
(function () {
  function texto(n) {
    if (n.nodeType === 3) return n.data.replace(/\s*\n\s*/g, ' ');
    if (n.nodeType !== 1 || n.hidden || n.classList.contains('copia') || n.classList.contains('fora-da-vista')) return '';
    if (n.nodeName === 'BR') return '\n';
    var t = Array.prototype.map.call(n.childNodes, texto).join('');
    if (n.nodeName === 'B' && t.trim()) return '*' + t.trim() + '*';
    if (n.nodeName === 'A' && n.closest('ol')) return '';
    if (n.nodeName === 'LI') return '- ' + t.trim() + '\n';
    return t;
  }
  function limpo(n) { return texto(n).replace(/[ \t]*\n[ \t]*/g, '\n').replace(/[ \t]{2,}/g, ' ').trim(); }
  function velho(t) { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); return ok; }
  var aviso = document.createElement('p'); aviso.className = 'fora-da-vista'; aviso.setAttribute('role', 'status'); document.body.append(aviso);
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-copia]'); if (!b) return;
    var alvo = b.dataset.copia ? document.querySelector(b.dataset.copia) : b.closest('.modelo'), t = limpo(alvo), nome = b.dataset.nome || (b.dataset.nome = b.textContent);
    function fim(ok) { b.textContent = ok ? 'Copiado' : 'Não deu, selecione o texto'; aviso.textContent = ok ? 'Texto copiado.' : 'Não foi possível copiar.'; clearTimeout(b.volta); b.volta = setTimeout(function () { b.textContent = nome; aviso.textContent = ''; }, 2200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { fim(true); }, function () { b.focus(); fim(velho(t)); b.focus(); }); else { fim(velho(t)); b.focus(); }
  });
  window.textoLimpo = limpo;
})();
