# Transforma os textos de blog/ e paginas/ em páginas prontas. Quem chama é o monta.py.
import html, json, pathlib, re, sys
import ferramentas
SITE = 'https://growlift.com.br'
TEMAS = {  # chave: (nome no blog, serviço ligado ao tema)
    'google': ('Ser encontrado no Google', 'servicos/site-para-empresas'),
    'whatsapp': ('Atendimento no WhatsApp', 'servicos/atendente-de-ia-no-whatsapp'),
    'agenda': ('Ligação, agenda e orçamento', 'servicos/ligacao-perdida'),
    'avaliacao': ('Avaliações', 'servicos/avaliacoes-no-google'),
    'antigos': ('Clientes antigos', 'servicos/reativacao-de-clientes'),
}
MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split()
e = lambda t: html.escape(t, quote=True)
texto_puro = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t))).strip()
por_extenso = lambda d: f'{int(d[8:])} de {MESES[int(d[5:7]) - 1]} de {d[:4]}'

def le(arquivo):
    cabeca, corpo = arquivo.read_text().split('\n---\n', 1) if '\n---\n' in arquivo.read_text() else (arquivo.read_text().rstrip().removesuffix('---'), '')
    d = {'fontes': [], 'arquivo': arquivo.stem, 'corpo': corpo.strip()}
    for linha in cabeca.strip().splitlines():
        k, v = linha.split(': ', 1)
        if k == 'fonte': d['fontes'].append(tuple(x.strip() for x in v.split(' | ')))
        else: d[k] = v.strip()
    for k in ('veja', 'blog'): d[k] = [x.strip() for x in d.get(k, '').split(',') if x.strip()]
    return d

def linha(t):
    t = e(t).replace('&#x27;', "'")
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t); t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    def link(m):
        fora = m[2].startswith('http')
        return f'<a href="{m[2]}"' + (' target="_blank" rel="noopener"' if fora else '') + f'>{m[1]}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, t)

def ancora(t):
    import unicodedata
    return re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()).strip('-')

def corpo_html(texto):
    """Só o que os textos usam: ## e ###, parágrafo, listas, citação (vira balão de mensagem) e tabela."""
    sai = []
    for bloco in re.split(r'\n\s*\n', texto):
        L = bloco.strip('\n').split('\n')
        while L:
            a = L[0]
            if a.startswith('#'):
                n = 2 if a.startswith('## ') else 3; t = a.lstrip('# ').strip(); sai.append(f'<h{n} id="{ancora(t)}">{linha(t)}</h{n}>'); L = L[1:]
            elif a.startswith('>'):
                falas = []
                while L and L[0].startswith('>'): falas.append(linha(L[0][1:].strip())); L = L[1:]
                copia = '' if any(x.startswith(('<b>Cliente:', '<b>Atendente:')) for x in falas) else '<button class="copia" type="button" data-copia="">Copiar</button>'
                sai.append('<blockquote class="modelo"><p>' + '<br>\n'.join(falas) + '</p>' + copia + '</blockquote>')
            elif a.startswith('- ') or re.match(r'\d+\. ', a):
                tag = 'ul' if a.startswith('- ') else 'ol'; itens = []
                while L and (L[0].startswith('- ') if tag == 'ul' else re.match(r'\d+\. ', L[0])): itens.append('<li>' + linha(re.sub(r'^(- |\d+\. )', '', L[0])) + '</li>'); L = L[1:]
                sai.append(f'<{tag}>\n' + '\n'.join(itens) + f'\n</{tag}>')
            elif a.startswith('|'):
                li = [[c.strip() for c in x.strip().strip('|').split('|')] for x in L]; L = []
                sai.append('<div class="quadro"><table><thead><tr>' + ''.join(f'<th scope="col">{linha(c)}</th>' for c in li[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + f'<th scope="row">{linha(r[0])}</th>' + ''.join(f'<td>{linha(c)}</td>' for c in r[1:]) + '</tr>' for r in li[2:]) + '</tbody></table></div>')
            else:
                p = []
                while L and not re.match(r'(#|>|- |\d+\. |\|)', L[0]): p.append(L[0]); L = L[1:]
                sai.append('<p>' + linha(' '.join(p)) + '</p>')
    return '\n'.join(sai)

FONTE = '<style>' + (pathlib.Path(__file__).parent / 'publico/fonts/onest.css').read_text().strip().replace('url(', 'url(/fonts/') + '</style>'
MARCA = '<svg width="30" height="24" viewBox="50 40 530 415" aria-hidden="true"><path fill="#0865FE" d="M280 48H410L190 450H55Z"/><path fill="#0865FE" fill-rule="evenodd" d="M470 130L570 450H258Z M418 220L480 380H309Z"/></svg>'

def moldura(caminho, titulo, descricao, miolo, ficha, capa=None, indexa=True, tipo='website', extra=''):
    app = re.search(r'data-app="(\w+)"', miolo)
    scripts = [x for x, usa in (('qr', app and app[1] == 'qr'), ('copiar', 'data-copia' in miolo), ('ferramentas', app)) if usa]
    junto = ('<link rel="stylesheet" href="/ferramentas.css">\n' if app else '') + ('<noscript><style>.copia,.oficina .botoes{display:none!important}</style></noscript>\n' if 'copiar' in scripts else '') + ''.join(f'<script src="/{x}.js" defer></script>\n' for x in scripts)
    url = f'{SITE}/{caminho}'; img = f'{SITE}/img/{capa}' if capa else f'{SITE}/img/og.jpg'
    robos = '' if indexa else '<meta name="robots" content="noindex, follow">\n'
    canonico = f'<link rel="canonical" href="{url}">\n' if indexa else ''
    dados = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': ficha}, ensure_ascii=False).replace('<', '\\u003c') + '</script>\n' if ficha else ''
    social = f'''<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="Growlift">
<meta property="og:locale" content="pt_BR">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(texto_puro(titulo))}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
''' if indexa else ''
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
{robos}{canonico}{social}<meta name="theme-color" content="#f1f2f5">
<meta name="format-detection" content="telephone=no, address=no, email=no">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/img/icone-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/icone-180.png">
<link rel="alternate" type="application/rss+xml" title="Blog da Growlift" href="/blog/feed.xml">
<link rel="preload" href="/fonts/onest-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
{FONTE}
<link rel="stylesheet" href="/doc.css">
<link rel="stylesheet" href="/blog.css">
{junto}{dados}<script src="/contagem.js" defer></script>
</head>
<body>
<a class="pula" href="#conteudo">Pular para o conteúdo</a>
<div class="pagina"><div class="doc">
<header class="topo"><a href="/" aria-label="Growlift, página inicial">{MARCA} Growlift</a><nav aria-label="Principal"><a href="/servicos">Serviços</a><a href="/blog">Blog</a><a class="so-largo" href="/ferramentas">Ferramentas</a><a class="so-largo" href="/#contato">Contato</a></nav></header>
<main id="conteudo" tabindex="-1">
{miolo}
</main>
<footer class="rodape"><nav aria-label="Rodapé"><a href="/">Início</a><a href="/servicos">Serviços</a><a href="/blog">Blog</a><a href="/ferramentas">Ferramentas</a><a href="/glossario">Glossário</a><a href="/sobre">Sobre</a><a href="https://wa.me/5511942279336?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20Growlift%20e%20tenho%20uma%20d%C3%BAvida." target="_blank" rel="noopener">WhatsApp</a><a href="/privacidade.html">Privacidade</a><a href="/termos.html">Termos</a></nav>
<p>© {extra or '2026'} Growlift · 69.611.450 LUCAS CORREA ENNSER · CNPJ 69.611.450/0001-17 · Rua Barão de Monte Mor, 55, Real Parque, São Paulo/SP, CEP 05687-010</p></footer>
</div></div>
</body>
</html>
'''

def trilha(url, *passos):
    return {'@type': 'BreadcrumbList', '@id': url + '#trilha', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': f'{SITE}/{c}'} for i, (n, c) in enumerate(passos)]}

def migalhas(*passos):
    return '<nav class="migalhas" aria-label="Você está em"><ol>' + ''.join(f'<li><a href="/{c}">{e(n)}</a></li>' for n, c in passos) + '</ol></nav>'

def chamada(servico=None):
    mais = f'<p>Veja como funciona: <a href="/{servico["endereco"]}">{e(servico["nome"])}</a>.</p>' if servico else ''
    return f'<aside class="chamada"><div><h2>Quer isso na sua empresa?</h2><p>Comece pelo diagnóstico gratuito. É uma conversa pelo Google Meet, e nada começa sem o seu ok.</p>{mais}</div><a class="acao" href="/#contato">Diagnóstico gratuito</a></aside>'

def cartoes(lista, titulo, nivel=2):
    return f'<section class="grupo"><h{nivel}>{e(titulo)}</h{nivel}><ul>' + ''.join(f'<li><a href="/{c}"><b>{e(t)}</b> <span>{e(d)}</span></a></li>' for c, t, d in lista) + '</ul></section>'

def monta(aqui, saida, no_ar, org):
    """Escreve tudo em saida/ e devolve [(caminho, data)] para o mapa do site."""
    posts = {p['arquivo']: p for p in map(le, sorted((aqui / 'blog').glob('*.md')))}
    pags = {p['arquivo']: p for p in map(le, sorted((aqui / 'paginas').glob('*.md')))}
    ordem = ['site-para-empresas', 'atendente-de-ia-no-whatsapp', 'ligacao-perdida', 'avaliacoes-no-google', 'reativacao-de-clientes']
    servicos = {pags[k]['endereco']: pags[k] for k in ordem}; ramos = [pags['ar-condicionado'], pags['assistencia-tecnica']]
    ja = [('clinicas', 'Clínicas', 'Consultas marcadas pelo WhatsApp.'), ('restaurantes', 'Restaurantes', 'WhatsApp com IA e pedidos com Pix.'), ('imobiliarias', 'Imobiliárias', 'Carteira em dia e visita marcada com o corretor.'), ('outros', 'Pousadas e serviços', 'Atendimento e retomada de quem pediu orçamento.')]
    capa = lambda c: f'capas/{c.replace("/", "-")}.jpg' if (aqui / 'capas' / f'{c.replace("/", "-")}.jpg').exists() else None
    mapa = []; ano = no_ar[:4]
    def grava(caminho, conteudo):
        f = saida / f'{caminho}.html'; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(conteudo)
    dono = {'@id': SITE + '/#org'}
    for slug, p in posts.items():
        c = f'blog/{slug}'; url = f'{SITE}/{c}'; nome_tema, serv = TEMAS[p['tema']]; data = p.get('data', no_ar)
        palavras = len(p['corpo'].split()); minutos = max(1, round(palavras / 200)); quando = f'{data}T09:00:00-03:00'
        for v in p['veja']:
            if v not in posts: sys.exit(f'{slug}: "veja" aponta para um texto que não existe: {v}')
        fontes = '<section class="fontes"><h2>De onde vem</h2><ul>' + ''.join(f'<li><a href="{e(u)}" target="_blank" rel="noopener">{e(n)}</a></li>' for n, u in p['fontes']) + '</ul></section>' if p['fontes'] else ''
        miolo = f'''<article>
{migalhas(('Blog', 'blog'), (nome_tema, f'blog#{p["tema"]}'))}
<h1>{e(p['titulo'])}</h1>
<p class="data">Por Growlift · <time datetime="{data}">{por_extenso(data)}</time> · {minutos} min de leitura</p>
<div class="papel artigo">
<p class="resumo"><b>Em resumo:</b> {linha(p['resumo'])}</p>
{corpo_html(p['corpo'])}
{fontes}</div>
</article>
{chamada(servicos[serv])}
{cartoes([(f'blog/{v}', posts[v]['titulo'], posts[v]['descricao']) for v in p['veja']], 'Leia também')}'''
        img = f'{SITE}/img/{capa(c)}' if capa(c) else f'{SITE}/img/og.jpg'
        ficha = [org, {'@type': 'BlogPosting', '@id': url + '#texto', 'headline': p['titulo'], 'description': p['descricao'], 'url': url, 'mainEntityOfPage': url, 'inLanguage': 'pt-BR', 'datePublished': quando, 'dateModified': f'{p.get("mudou", data)}T09:00:00-03:00', 'author': {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'Growlift', 'url': SITE + '/sobre'}, 'publisher': dono, 'image': img, 'articleSection': nome_tema, 'isPartOf': {'@type': 'Blog', '@id': SITE + '/blog#blog', 'name': 'Blog da Growlift', 'url': SITE + '/blog'}}, trilha(url, ('Início', ''), ('Blog', 'blog'), (p['titulo'], c))]
        grava(c, moldura(c, p['google'], p['descricao'], miolo, ficha, capa(c), tipo='article', extra=ano)); mapa.append((c, p.get('mudou', data)))
    # página que lista o blog
    grupos = ''.join(cartoes([(f'blog/{s}', p['titulo'], p['descricao']) for s, p in posts.items() if p['tema'] == t], n).replace('<section class="grupo"', f'<section class="grupo" id="{t}"') for t, (n, _) in TEMAS.items())
    d = 'Textos curtos e modelos prontos para empresas de serviço: aparecer no Google, responder no WhatsApp, organizar a agenda e pedir avaliação.'
    grava('blog', moldura('blog', 'Blog da Growlift: Google, WhatsApp e atendimento', d, f'<h1>Blog</h1>\n<p class="abre-doc">Textos curtos e modelos prontos para quem tem empresa de serviço e pouco tempo. Prefere só preencher e copiar? Use as <a href="/ferramentas">ferramentas grátis</a>.</p>\n{grupos}\n{chamada()}', [org, {'@type': 'Blog', '@id': SITE + '/blog#blog', 'name': 'Blog da Growlift', 'url': SITE + '/blog', 'inLanguage': 'pt-BR', 'description': d, 'publisher': dono}, trilha(SITE + '/blog', ('Início', ''), ('Blog', 'blog'))], capa('blog'), extra=ano)); mapa.append(('blog', no_ar))
    # serviços, ramos, sobre e glossário
    caixa = [pags[f'ferramenta-{x}'] for x in ('mensagens', 'orcamento', 'qr', 'conta', 'perfil')]
    for k, p in pags.items():
        c = p['endereco']; url = f'{SITE}/{c}'; tipo = p['tipo']; ficha = [org]; depois = ''
        if tipo == 'indice':
            corpo = cartoes([(s['endereco'], s['nome'], s['frase']) for s in servicos.values()], 'Os cinco serviços') + cartoes([(r['endereco'], r['nome'], r['frase']) for r in ramos] + ja, 'Para o seu ramo') + chamada()
            miolo = f'<h1>{e(p["titulo"])}</h1>\n<p class="abre-doc">{linha(p["resumo"])}</p>\n{corpo}'
            ficha += [{'@type': 'ItemList', '@id': url + '#lista', 'name': p['titulo'], 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': s['nome'], 'url': f'{SITE}/{s["endereco"]}'} for i, s in enumerate(servicos.values())]}, trilha(url, ('Início', ''), ('Serviços', c))]
        elif tipo == 'caixa':
            miolo = f'<h1>{e(p["titulo"])}</h1>\n<p class="abre-doc">{linha(p["resumo"])}</p>\n' + cartoes([(x['endereco'], x['nome'], x['frase']) for x in caixa], 'Escolha uma') + chamada()
            ficha += [{'@type': 'ItemList', '@id': url + '#lista', 'name': p['titulo'], 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': x['nome'], 'url': f'{SITE}/{x["endereco"]}'} for i, x in enumerate(caixa)]}, trilha(url, ('Início', ''), ('Ferramentas', c))]
        else:
            topo = {'ferramenta': migalhas(('Ferramentas', 'ferramentas')), 'servico': migalhas(('Serviços', 'servicos')), 'ramo': migalhas(('Serviços', 'servicos'))}.get(tipo, '')
            if p['blog']: depois = cartoes([(f'blog/{v}', posts[v]['titulo'], posts[v]['descricao']) for v in p['blog']], 'Do blog')
            miolo = f'''<article>
{topo}
<h1>{e(p['titulo'])}</h1>
<p class="abre-doc">{linha(p['resumo'])}</p>
{ferramentas.APPS[p['app']]() if tipo == 'ferramenta' else ''}
<div class="papel artigo">
{corpo_html(p['corpo'])}
</div>
</article>
{chamada()}
{depois}'''
            if tipo == 'ferramenta':
                miolo += '\n' + cartoes([(x['endereco'], x['nome'], x['frase']) for x in caixa if x is not p], 'Outras ferramentas grátis')
                ficha += [{'@type': 'WebApplication', '@id': url + '#ferramenta', 'name': p['nome'], 'description': p['descricao'], 'url': url, 'inLanguage': 'pt-BR', 'applicationCategory': 'BusinessApplication', 'operatingSystem': 'Qualquer navegador', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'BRL'}, 'provider': dono}, trilha(url, ('Início', ''), ('Ferramentas', 'ferramentas'), (p['nome'], c))]
            elif tipo == 'servico': ficha += [{'@type': 'Service', '@id': url + '#servico', 'name': p['nome'], 'serviceType': p['nome'], 'description': texto_puro(linha(p['resumo'])), 'url': url, 'provider': dono, 'areaServed': {'@type': 'Country', 'name': 'Brasil'}}, trilha(url, ('Início', ''), ('Serviços', 'servicos'), (p['nome'], c))]
            elif tipo == 'ramo': ficha += [{'@type': 'WebPage', '@id': url + '#pagina', 'name': p['titulo'], 'description': p['descricao'], 'url': url, 'inLanguage': 'pt-BR', 'isPartOf': {'@id': SITE + '/#site'}, 'about': dono}, trilha(url, ('Início', ''), ('Serviços', 'servicos'), (p['nome'], c))]
            elif tipo == 'sobre': ficha += [{'@type': 'AboutPage', '@id': url + '#pagina', 'name': p['titulo'], 'url': url, 'inLanguage': 'pt-BR', 'isPartOf': {'@id': SITE + '/#site'}, 'mainEntity': dono}]
            elif tipo == 'glossario':
                termos = re.findall(r'^### (.+?)\n\n(.+?)$', p['corpo'], re.M)
                ficha += [{'@type': 'DefinedTermSet', '@id': url + '#termos', 'name': p['titulo'], 'url': url, 'inLanguage': 'pt-BR', 'hasDefinedTerm': [{'@type': 'DefinedTerm', 'name': t, 'description': texto_puro(linha(x)), 'url': f'{url}#{ancora(t)}'} for t, x in termos]}]
        grava(c, moldura(c, p['google'], p['descricao'], miolo, ficha, capa(c), extra=ano)); mapa.append((c, no_ar))
    grava('404', moldura('404', 'Página não encontrada · Growlift', 'Esta página não existe ou mudou de lugar.', '<h1>Esta página não existe.</h1>\n<p class="abre-doc">O endereço pode ter mudado. Um destes caminhos deve servir:</p>\n' + cartoes([('', 'Página inicial', 'O que a Growlift faz pela sua empresa.'), ('servicos', 'Serviços', 'Site, atendente de IA, ligação perdida, avaliação e reativação.'), ('blog', 'Blog', 'Modelos prontos e textos curtos.')], 'Para onde ir'), [], indexa=False, extra=ano))
    # novidades do blog em RSS
    from email.utils import format_datetime; from datetime import datetime, timezone, timedelta
    rfc = lambda x: format_datetime(datetime.fromisoformat(x + 'T09:00:00').replace(tzinfo=timezone(timedelta(hours=-3))))
    itens = ''.join(f'<item><title>{e(p["titulo"])}</title><link>{SITE}/blog/{s}</link><guid>{SITE}/blog/{s}</guid><pubDate>{rfc(p.get("data", no_ar))}</pubDate><description>{e(p["descricao"])}</description></item>\n' for s, p in posts.items())
    (saida / 'blog').mkdir(exist_ok=True)
    (saida / 'blog/feed.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Blog da Growlift</title><link>{SITE}/blog</link><atom:link href="{SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/><description>{e(d)}</description><language>pt-BR</language>\n{itens}</channel></rss>\n')
    return mapa, list(servicos.values()), posts, pags
