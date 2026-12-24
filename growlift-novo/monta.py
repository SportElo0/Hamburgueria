# Junta tudo o que vai para o ar em growlift-novo/pronto/ (página, privacidade, termos, fontes, imagens e vercel.json).
#   python3 monta.py                                        demonstração: nada sai da página
#   python3 monta.py https://growlift-sistema.vercel.app    de verdade: pedido, reunião e chat no sistema da Growlift
import html, json, pathlib, re, shutil, sys
aqui = pathlib.Path(__file__).resolve().parent
sistema = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else ''
if sistema and not sistema.startswith(('https://', 'http://localhost', 'http://127.0.0.1')): sys.exit('O endereço do sistema precisa começar com https://')
pagina = (aqui / 'pagina.html').read_text(); logica = (aqui / 'logica.js').read_text()
# motor mínimo que troca os {{ nomes }} do desenho pelos valores de renderVals()
motor = r"""class DCLogic{constructor(p){this.props=p||{}}setState(o){Object.assign(this.state,o);pinta()}}
""" + logica + r"""
const nos=[];document.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{const m=a.value.match(/^\{\{ (\w+) \}\}$/);if(m){nos.push([n,a.name,m[1]]);n.removeAttribute(a.name)}}));
const comp=new Component({});function pinta(){const v=comp.renderVals();nos.forEach(([n,a,k])=>{if(a==='ref')v[k].current=n;else if(a==='data-toque')n.onclick=v[k];else n.setAttribute(a,v[k])})}
pinta();comp.componentDidMount();
"""
# ficha da empresa e das dúvidas para o Google; as dúvidas saem da própria página, para nunca ficarem diferentes
limpo = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t))).strip()
site = 'https://growlift.com.br/'
duvidas = re.findall(r'<details name="duvidas"><summary>(.*?)</summary><p>(.*?)</p></details>', pagina)
descricao = re.search(r'<meta name="description" content="([^"]+)"', pagina).group(1)
ficha = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Organization', '@id': site + '#org', 'name': 'Growlift', 'legalName': '69.611.450 LUCAS CORREA ENNSER', 'taxID': '69.611.450/0001-17', 'url': site, 'logo': site + 'img/logo.png', 'description': html.unescape(descricao), 'email': 'contato@growlift.com.br', 'telephone': '+55 11 94227-9336',
     'address': {'@type': 'PostalAddress', 'streetAddress': 'Rua Barão de Monte Mor, 55, Real Parque', 'addressLocality': 'São Paulo', 'addressRegion': 'SP', 'postalCode': '05687-010', 'addressCountry': 'BR'}, 'areaServed': {'@type': 'Country', 'name': 'Brasil'}, 'sameAs': ['https://www.instagram.com/growlift.ai/']},
    {'@type': 'WebSite', '@id': site + '#site', 'url': site, 'name': 'Growlift', 'inLanguage': 'pt-BR', 'publisher': {'@id': site + '#org'}},
    {'@type': 'FAQPage', '@id': site + '#duvidas', 'inLanguage': 'pt-BR', 'isPartOf': {'@id': site + '#site'}, 'mainEntity': [{'@type': 'Question', 'name': limpo(q), 'acceptedAnswer': {'@type': 'Answer', 'text': limpo(r)}} for q, r in duvidas]},
]}
cabeca = '<script type="application/ld+json">' + json.dumps(ficha, ensure_ascii=False).replace('<', '\\u003c') + '</script>\n'
if sistema: cabeca += f'<meta name="sistema" content="{html.escape(sistema)}">\n'
pagina = pagina.replace('</head>', cabeca + '</head>', 1).replace('</body>', '<script src="pagina.js"></script>\n</body>')
# onClick="{{ }}" viraria código dentro da página, que o cabeçalho de segurança bloqueia
pagina = pagina.replace('onClick="{{', 'data-toque="{{')
saida = aqui / 'pronto'; shutil.rmtree(saida, ignore_errors=True)
shutil.copytree(aqui / 'publico', saida); shutil.copytree(aqui / 'img', saida / 'img', dirs_exist_ok=True)
(saida / 'index.html').write_text(pagina); (saida / 'pagina.js').write_text(motor)
print('Pronto:', saida, '·', f'ligado a {sistema}' if sistema else 'demonstração')
