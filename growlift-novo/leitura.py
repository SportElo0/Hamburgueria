# Junta os textos novos em um arquivo só, para ler no celular: python3 leitura.py <arquivo.html>
import base64, pathlib, sys
import conteudo as c
aqui = pathlib.Path(__file__).resolve().parent; e = c.e
fonte = base64.b64encode((aqui / 'publico/fonts/onest-latin-wght-normal.woff2').read_bytes()).decode()
css = (aqui / 'publico/doc.css').read_text() + (aqui / 'publico/blog.css').read_text()
import re
def ficha(p):
    t = re.sub(r'<a href="(/[^"]*)"[^>]*>(.*?)</a>', r'<u>\2</u>', c.corpo_html(p['corpo'])); t = re.sub(r' id="[^"]*"', '', t)
    f = '<p class="de">De onde vem: ' + ' · '.join(f'<a href="{e(u)}" target="_blank" rel="noopener">{e(n)}</a>' for n, u in p['fontes']) + '</p>' if p['fontes'] else ''
    return f'<details><summary>{e(p["titulo"])}</summary><div class="papel artigo"><p class="resumo"><b>Em resumo:</b> {c.linha(p["resumo"])}</p>{t}{f}</div></details>'
pags = [c.le(aqui / f'paginas/{n}.md') for n in ('site-para-empresas', 'atendente-de-ia-no-whatsapp', 'ligacao-perdida', 'avaliacoes-no-google', 'reativacao-de-clientes', 'ar-condicionado', 'assistencia-tecnica', 'sobre', 'glossario')]
posts = [c.le(f) for f in sorted((aqui / 'blog').glob('*.md'))]
grupos = '<h2 class="g">Páginas novas do site</h2>' + ''.join(map(ficha, pags)) + ''.join(f'<h2 class="g">Blog: {n}</h2>' + ''.join(ficha(p) for p in posts if p['tema'] == k) for k, (n, _) in c.TEMAS.items())
pathlib.Path(sys.argv[1]).write_text(f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Textos novos do site da Growlift, para ler e aprovar</title>
<style>@font-face{{font-family:"Onest";font-weight:100 900;src:url(data:font/woff2;base64,{fonte}) format("woff2")}}
{css}
.g{{margin:52px 0 14px;font-size:24px;line-height:1.2;font-weight:600;letter-spacing:-.03em}} details{{margin:0 0 10px;border-radius:28px;background:#fff;overflow:hidden}} summary{{padding:18px 22px;font-size:17px;line-height:1.35;font-weight:500;cursor:pointer}} summary:focus-visible{{outline:3px solid #0865fe;outline-offset:-3px;border-radius:28px}} details[open] summary{{border-bottom:1px solid #e2e6ee}} details .papel{{margin:0;border-radius:0}} .de{{font-size:15px!important;margin-top:28px!important}}</style></head>
<body><div class="pagina"><div class="doc"><main><h1>Textos novos para ler e aprovar</h1><p class="abre-doc">São {len(pags)} páginas do site e {len(posts)} textos do blog. Nada foi publicado. Toque em um título para abrir. Se quiser mudar algum, me diga o título e o que trocar.</p>{grupos}</main></div></div></body></html>''')
print(len(pags), 'páginas e', len(posts), 'textos')
