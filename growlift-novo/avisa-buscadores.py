# Avisa o Bing e outros buscadores que as páginas mudaram (IndexNow). O Google não participa.
# Só faz sentido DEPOIS de o site estar no ar. Sem --enviar, mostra o que mandaria e não manda nada.
#   python3 avisa-buscadores.py            mostra
#   python3 avisa-buscadores.py --enviar   manda
import json, pathlib, re, sys, urllib.request
aqui = pathlib.Path(__file__).resolve().parent
chave = next(p.stem for p in (aqui / 'publico').glob('*.txt') if re.fullmatch(r'[0-9a-f]{32}', p.stem))
enderecos = re.findall(r'<loc>([^<]+)</loc>', (aqui / 'pronto/sitemap.xml').read_text())
pedido = {'host': 'growlift.com.br', 'key': chave, 'keyLocation': f'https://growlift.com.br/{chave}.txt', 'urlList': enderecos}
if '--enviar' not in sys.argv: print(json.dumps(pedido, indent=1)); sys.exit('Nada foi mandado. Com o site no ar, rode com --enviar.')
with urllib.request.urlopen(pedido['keyLocation'], timeout=20) as r:
    if r.read().decode().strip() != chave: sys.exit('O arquivo da chave ainda não está no ar. Publique o site primeiro.')
q = urllib.request.Request('https://api.indexnow.org/indexnow', json.dumps(pedido).encode(), {'Content-Type': 'application/json; charset=utf-8'})
with urllib.request.urlopen(q, timeout=30) as r: print('Resposta', r.status, '· 200 ou 202 quer dizer que receberam', len(enderecos), 'endereços')
