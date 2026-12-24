# Junta tudo o que vai para o ar em growlift-novo/pronto/ (página inicial, serviços, blog, páginas dos ramos, privacidade, termos, mapa do site e vercel.json).
#   python3 monta.py                                        demonstração: nada sai da página
#   python3 monta.py https://growlift-sistema.vercel.app    de verdade: pedido, reunião e chat no sistema da Growlift
# Depois rode python3 confere.py, que procura erro em todas as páginas.
import html, json, pathlib, re, shutil, sys
import conteudo
NO_AR = '2026-12-24'  # dia que aparece no blog e no mapa do site: troque pelo dia em que o site for ao ar
aqui = pathlib.Path(__file__).resolve().parent
sistema = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else ''
if sistema and not sistema.startswith(('https://', 'http://localhost', 'http://127.0.0.1')): sys.exit('O endereço do sistema precisa começar com https://')
pagina = (aqui / 'pagina.html').read_text(); logica = (aqui / 'logica.js').read_text()

# Os {{ nomes }} do desenho viram data-*, e o valor de início já vai escrito: a página pode ser lida inteira sem JavaScript.
INICIO = {**{f'f{i}': 'dobra' for i in range(1, 6)}, **{f'i{i}': 'nao' for i in range(2, 6)}, 'i1': 'sim', **{f's{i}': 'vaga' for i in range(1, 6)}, **{c: 'campo-pedido' for c in ('empresa', 'ramo', 'cidade', 'zap', 'email')},
          'liga': 'liga-tela', 'marcada': 'false', 'aceite': 'aceite', 'avaliacao': 'cartao pergunta', 'formulario': 'pedido', 'recado': 'recado some', 'hora': 'da-hora'}
def liga(m):
    atributo, nome = m[1], m[2]
    if atributo in ('ref', 'onClick'): return f'data-{ {"ref": "ref", "onClick": "toque"}[atributo] }="{nome}"'
    if nome not in INICIO: sys.exit(f'Falta o valor de início de {nome} em monta.py')
    return f'{atributo}="{INICIO[nome]}" data-{ {"class": "classe", "aria-checked": "marcada"}[atributo] }="{nome}"'
pagina = re.sub(r'([\w-]+)="\{\{ (\w+) \}\}"', liga, pagina)
if '{{' in pagina: sys.exit('Sobrou {{ }} na página')
motor = r"""class DCLogic{constructor(p){this.props=p||{}}setState(o){Object.assign(this.state,o);pinta()}}
""" + logica + r"""
const nos=[];for(const[d,a]of[['classe','class'],['marcada','aria-checked'],['ref','ref'],['toque','toque']])document.querySelectorAll(`[data-${d}]`).forEach(n=>nos.push([n,a,n.dataset[d]]));
const comp=new Component({});function pinta(){const v=comp.renderVals();nos.forEach(([n,a,k])=>{if(a==='ref')v[k].current=n;else if(a==='toque')n.onclick=v[k];else if(n.getAttribute(a)!==v[k])n.setAttribute(a,v[k])})}
pinta();comp.componentDidMount();
"""

saida = aqui / 'pronto'; shutil.rmtree(saida, ignore_errors=True)
shutil.copytree(aqui / 'publico', saida)
for pasta in ('img', 'capas'):
    if (aqui / pasta).exists(): shutil.copytree(aqui / pasta, saida / ('img' if pasta == 'img' else 'img/capas'), dirs_exist_ok=True)
shutil.copytree(aqui / 'ramos', saida, dirs_exist_ok=True)

# ficha da empresa, dos serviços e das dúvidas para o Google e as IAs; tudo sai do que está escrito nas páginas
site = conteudo.SITE + '/'
duvidas = re.findall(r'<details name="duvidas"><summary>(.*?)</summary><p>(.*?)</p></details>', pagina)
descricao = html.unescape(re.search(r'<meta name="description" content="([^"]+)"', pagina)[1]); titulo = html.unescape(re.search(r'<title>(.*?)</title>', pagina)[1])
org = {'@type': 'Organization', '@id': site + '#org', 'name': 'Growlift', 'legalName': '69.611.450 LUCAS CORREA ENNSER', 'taxID': '69.611.450/0001-17', 'url': site, 'logo': site + 'img/logo.png', 'image': site + 'img/og.jpg',
       'description': 'A Growlift é uma empresa de São Paulo que monta sites, atendentes de IA no WhatsApp e automações para empresas que atendem clientes pelo WhatsApp.', 'email': 'contato@growlift.com.br', 'telephone': '+55 11 94227-9336',
       'address': {'@type': 'PostalAddress', 'streetAddress': 'Rua Barão de Monte Mor, 55, Real Parque', 'addressLocality': 'São Paulo', 'addressRegion': 'SP', 'postalCode': '05687-010', 'addressCountry': 'BR'},
       'contactPoint': {'@type': 'ContactPoint', 'contactType': 'customer service', 'telephone': '+55 11 94227-9336', 'email': 'contato@growlift.com.br', 'availableLanguage': 'pt-BR', 'areaServed': 'BR'},
       'areaServed': {'@type': 'Country', 'name': 'Brasil'}, 'sameAs': ['https://www.instagram.com/growlift.ai/']}
mapa, servicos, posts, pags = conteudo.monta(aqui, saida, NO_AR, org)
ficha = {'@context': 'https://schema.org', '@graph': [
    {**org, 'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': 'Serviços da Growlift', 'itemListElement': [{'@type': 'Offer', 'itemOffered': {'@type': 'Service', '@id': f'{site}{s["endereco"]}#servico', 'name': s['nome'], 'url': f'{site}{s["endereco"]}'}} for s in servicos]}},
    {'@type': 'WebSite', '@id': site + '#site', 'url': site, 'name': 'Growlift', 'inLanguage': 'pt-BR', 'publisher': {'@id': site + '#org'}},
    {'@type': 'WebPage', '@id': site + '#pagina', 'url': site, 'name': titulo, 'description': descricao, 'inLanguage': 'pt-BR', 'isPartOf': {'@id': site + '#site'}, 'about': {'@id': site + '#org'}},
    {'@type': 'FAQPage', '@id': site + '#duvidas', 'inLanguage': 'pt-BR', 'isPartOf': {'@id': site + '#pagina'}, 'mainEntity': [{'@type': 'Question', 'name': conteudo.texto_puro(q), 'acceptedAnswer': {'@type': 'Answer', 'text': conteudo.texto_puro(r)}} for q, r in duvidas]},
]}
cabeca = '<script type="application/ld+json">' + json.dumps(ficha, ensure_ascii=False).replace('<', '\\u003c') + '</script>\n'
if sistema: cabeca += f'<meta name="sistema" content="{html.escape(sistema)}">\n'
pagina = pagina.replace('</head>', cabeca + '</head>', 1).replace('</body>', '<script src="pagina.js"></script>\n</body>')
pagina = pagina.replace('<link rel="stylesheet" href="fonts/onest.css">', conteudo.FONTE)  # a fonte vai dentro da página: um pedido a menos antes de aparecer
(saida / 'index.html').write_text(pagina); (saida / 'pagina.js').write_text(motor)

# mapa do site: só o que deve aparecer no Google. As quatro páginas dos ramos continuam com a data da última mudança de texto.
urls = [('', NO_AR)] + sorted(mapa, key=lambda x: (x[0].startswith('blog/'), x[0])) + [(r, '2026-12-24') for r in ('clinicas', 'restaurantes', 'imobiliarias', 'outros')] + [('termos.html', '2026-12-24'), ('privacidade.html', '2026-12-24')]
(saida / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{site}{c}</loc><lastmod>{d}</lastmod></url>\n' for c, d in urls) + '</urlset>\n')
print('Pronto:', saida, '·', f'ligado a {sistema}' if sistema else 'demonstração', '·', len(urls), 'páginas no mapa do site,', len(posts), 'textos no blog')
