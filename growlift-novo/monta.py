# Junta pagina.html + logica.js num index.html que abre em qualquer navegador (saída em growlift-novo/pronto/).
#   python3 monta.py                                        demonstração: nada sai da página
#   python3 monta.py https://growlift-sistema.vercel.app    de verdade: pedido e reunião vão para o sistema da Growlift
import html, pathlib, shutil, sys
aqui = pathlib.Path(__file__).resolve().parent
sistema = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else ''
if sistema and not sistema.startswith(('https://', 'http://localhost', 'http://127.0.0.1')): sys.exit('O endereço do sistema precisa começar com https://')
pagina = (aqui / 'pagina.html').read_text(); logica = (aqui / 'logica.js').read_text()
# motor mínimo que troca os {{ nomes }} do desenho pelos valores de renderVals()
motor = r"""<script>
class DCLogic{constructor(p){this.props=p||{}}setState(o){Object.assign(this.state,o);pinta()}}
""" + logica + r"""
const nos=[];document.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{const m=a.value.match(/^\{\{ (\w+) \}\}$/);if(m){nos.push([n,a.name,m[1]]);n.removeAttribute(a.name)}}));
const comp=new Component({});function pinta(){const v=comp.renderVals();nos.forEach(([n,a,k])=>{if(a==='ref')v[k].current=n;else if(a==='onclick')n.onclick=v[k];else n.setAttribute(a,v[k])})}
pinta();comp.componentDidMount();
</script>"""
if sistema: pagina = pagina.replace('</head>', f'<meta name="sistema" content="{html.escape(sistema)}">\n</head>', 1)
saida = aqui / 'pronto'; shutil.rmtree(saida, ignore_errors=True); saida.mkdir()
(saida / 'index.html').write_text(pagina.replace('</body>', motor + '\n</body>'))
shutil.copytree(aqui / 'img', saida / 'img')
print('Pronto:', saida / 'index.html', '·', f'ligado a {sistema}' if sistema else 'demonstração')
