# Procura erro em tudo o que está em pronto/: títulos, descrições, links, âncoras, imagens, ficha do Google, mapa do site e palavras proibidas.
#   python3 monta.py https://growlift-sistema.vercel.app && python3 confere.py
import html, json, pathlib, re, sys
from collections import Counter, defaultdict
R = pathlib.Path(__file__).resolve().parent / 'pronto'; S = 'https://growlift.com.br'
V = json.loads((R / 'vercel.json').read_text()); erros = []; avisos = []
def regra(f): return re.compile('^' + re.sub(r':\w+', '([^/]+)', f.replace('/:path*', '(?:/.*)?')) + '$')
def destino(u):
    """Arquivo que a Vercel entregaria para o endereço, ou None."""
    for d in V['redirects']:
        if regra(d['source']).match(u): return destino(d['destination'].split('#')[0])
    f = R / u.lstrip('/')
    if u.endswith('/'): f = f / 'index.html'
    if f.is_file(): return f
    for w in V['rewrites']:
        m = regra(w['source']).match(u)
        if m:
            f = R / re.sub(r':\w+', m[1] if m.groups() else '', w['destination']).lstrip('/')
            if f.is_file(): return f
puro = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t))).strip()
P = {f: f.read_text() for f in sorted(R.rglob('*.html'))}
fora = {'404.html', 'whatsapp.html'}; titulos = defaultdict(list); descricoes = defaultdict(list); chegam = Counter(); canon = {}
for f, t in P.items():
    n = str(f.relative_to(R)); erra = lambda m: erros.append(f'{n}: {m}'); sem = re.sub(r'<(script|style|noscript)\b.*?</\1>', '', t, flags=re.S)
    if n not in fora:
        ti = puro(re.search(r'<title>(.*?)</title>', t)[1]); titulos[ti].append(n)
        if len(ti) > 62: avisos.append(f'{n}: título com {len(ti)} letras')
        d = re.search(r'<meta name="description" content="([^"]*)"', t)
        if not d: erra('sem descrição')
        else:
            descricoes[d[1]].append(n); k = len(html.unescape(d[1]))
            if not 70 <= k <= 165: avisos.append(f'{n}: descrição com {k} letras')
        c = re.findall(r'<link rel="canonical" href="([^"]+)"', t)
        if len(c) != 1: erra(f'{len(c)} canônicos')
        else:
            canon[c[0]] = n
            if destino(c[0].removeprefix(S)) != f: erra(f'o canônico {c[0]} não abre esta página')
        if 'noindex' in t: erra('página escondida do Google')
        if not re.search(r'<main\b', t): erra('sem <main>')
        if '<h1' not in t: erra('sem título principal')
    if len(re.findall(r'<h1\b', t)) > 1: erra('mais de um título principal')
    niveis = [int(x) for x in re.findall(r'<h([1-6])\b', sem)]
    for a, b in zip(niveis, niveis[1:]):
        if b > a + 1: erra(f'título pula de h{a} para h{b}'); break
    ids = re.findall(r'\bid="([^"]+)"', sem)
    for i, k in Counter(ids).items():
        if k > 1: erra(f'id repetido: {i}')
    for alvo in re.findall(r'(?:href|src)="([^"]+)"', t):
        alvo = html.unescape(alvo)
        if alvo.startswith(('data:', 'mailto:', 'tel:', 'https://wa.me', '/_vercel/')): continue
        if alvo.startswith(S): alvo = alvo.removeprefix(S) or '/'
        if alvo.startswith('http'): continue
        caminho, _, anc = alvo.partition('#')
        if not caminho: g = f
        else:
            u = caminho if caminho.startswith('/') else '/' + str((f.relative_to(R).parent / caminho)); g = destino(u.replace('/./', '/'))
        if g is None: erra(f'link quebrado: {alvo}'); continue
        if g != f and g.suffix == '.html': chegam[str(g.relative_to(R))] += 1
        if anc and f'id="{anc}"' not in P.get(g, g.read_text()): erra(f'âncora não existe: {alvo}')
    for u in re.findall(r'<meta property="og:image" content="([^"]+)"', t):
        if not destino(u.removeprefix(S)): erra(f'imagem de compartilhamento não existe: {u}')
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S):
        g = json.loads(j)['@graph']; visivel = puro(re.sub(r'<br>\s*', ' ', sem))
        if len({x['@type'] if x['@type'] != 'Offer' else id(x) for x in g}) != len(g): erra('ficha repetida')
        for x in g:
            if x['@type'] == 'FAQPage':
                for q in x['mainEntity']:
                    for v in (q['name'], q['acceptedAnswer']['text']):
                        if v not in visivel: erra(f'a ficha diz algo que a página não diz: {v[:60]}')
            if x['@type'] == 'BlogPosting' and x['headline'] not in visivel: erra('manchete da ficha diferente da página')
    v = puro(re.sub(r'<(br|/p|/li|/h\d|/div|/span|/summary|/b)[^>]*>', ' ', sem))
    for ruim in (r'mensagem automática', r'\bR\$ ?\d', r'\bautocarro\b', r'\btelemóvel\b', r'\bLorem\b', r'\{\{', r'\bP\.S\.', r'—'):
        # as páginas dos ramos são as de novembro, e a de privacidade precisa avisar das mensagens automáticas: é texto jurídico
        if re.search(ruim, v, re.I) and n not in {'clinicas.html', 'restaurantes.html', 'imobiliarias.html', 'outros.html', 'privacidade.html'}: erra(f'texto proibido: {ruim}')
    for h in re.findall(r'<h[1-3]\b[^>]*>(.*?)</h[1-3]>', sem, re.S):
        if re.search(r'[a-zà-ú,.?!]</span><span', h): erra(f'palavras grudadas no título: {puro(h)}')
for nome, grupo in (('título', titulos), ('descrição', descricoes)):
    for k, l in grupo.items():
        if len(l) > 1: erros.append(f'{nome} repetido em {l}')
M = re.findall(r'<loc>([^<]+)</loc>', (R / 'sitemap.xml').read_text())
for u in M:
    if u not in canon: erros.append(f'no mapa do site, mas nenhuma página é {u}')
for u, n in canon.items():
    if u not in M: erros.append(f'{n} não está no mapa do site')
    if n != 'index.html' and not chegam[n]: erros.append(f'{n}: nenhuma página leva até ela')
if len(M) != len(set(M)): erros.append('endereço repetido no mapa do site')
antigos = ['/', '/clinicas', '/restaurantes', '/imobiliarias', '/outros', '/termos.html', '/privacidade.html']
for u in antigos:
    if S + u not in M: erros.append(f'{u} já está no Google e sumiu do mapa do site')
# a partir da página inicial, em quantos toques se chega a cada página
visto = {R / 'index.html': 0}; fila = [R / 'index.html']
while fila:
    f = fila.pop(0)
    for alvo in re.findall(r'<a [^>]*href="([^"#]+)', P[f]):
        if alvo.startswith(('http', 'mailto', 'tel')): continue
        g = destino(alvo if alvo.startswith('/') else '/' + str(f.relative_to(R).parent / alvo))
        if g in P and g not in visto: visto[g] = visto[f] + 1; fila.append(g)
longe = {str(f.relative_to(R)): visto.get(f) for f in P if str(f.relative_to(R)) not in fora}
print(len(P), 'páginas,', len(M), 'no mapa do site. Mais longe da inicial:', max(v if v is not None else 99 for v in longe.values()), 'toques')
for a in avisos: print('aviso ', a)
for x in sorted(set(erros)): print('ERRO  ', x)
print('Tudo certo.' if not erros else f'{len(set(erros))} erros'); sys.exit(bool(erros))
