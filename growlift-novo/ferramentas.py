# As cinco ferramentas grátis. Aqui fica o HTML de cada uma; o que elas fazem está em publico/ferramentas.js e os textos em apps/ e paginas/ferramenta-*.md.
import html, json, pathlib, re
A = pathlib.Path(__file__).resolve().parent / 'apps'
e = lambda t: html.escape(t, quote=True)
def campo(nome, rotulo, exemplo='', extra='', some=False, ajuda=''):
    dica = f'<small id="d-{nome}">{ajuda}</small>' if ajuda else ''
    return f'<div class="linha" data-campo="{nome}"{" hidden" if some else ""}><label for="c-{nome}">{e(rotulo)}</label><input id="c-{nome}" name="{nome}" autocomplete="off" placeholder="{e(exemplo)}"{f" aria-describedby=d-{nome}" if ajuda else ""} {extra or "type=text maxlength=120"}>{dica}</div>'
def fichas(grupo, lista): return ''.join(f'<label class="ficha"><input type="radio" name="{grupo}" id="{i}" value="{i}"{" checked" if k == 0 else ""}><span>{e(n)}</span></label>' for k, (i, n) in enumerate(lista))
def saida(titulo, miolo, botoes): return f'<div class="saida"><h2>{titulo}</h2>{miolo}<div class="botoes">{botoes}</div></div>'
COPIAR = '<button class="botao" type="button" data-copia="#texto">Copiar</button>'
ZAP = '<a class="botao claro" id="zap" href="https://wa.me/?text=" target="_blank" rel="noopener">Abrir no WhatsApp</a>'
SEM = '<noscript><p class="falta">Esta ferramenta precisa do JavaScript ligado. O texto abaixo funciona sem ele.</p></noscript>'

def mensagens():
    d = json.loads((A / 'mensagens.json').read_text()); s = d['situacoes']; usa = lambda t: re.findall(r'\{(\w+)\}', t)
    campos = ''.join(campo(k, r, x, 'type="url" inputmode="url" maxlength="300"' if k == 'link' else 'type="text" inputmode="numeric" maxlength="3"' if k == 'minutos' else '', k not in usa(s[0]['texto'])) for k, (r, x, _) in d['campos'].items())
    previa = re.sub(r'\{(\w+)\}', lambda m: f'<mark>[{d["campos"][m[1]][2]}]</mark>', e(s[0]['texto']))
    modelos = ''.join(f'<p><b>{e(x["nome"])}:</b> {e(re.sub(r"{(\w+)}", lambda m: "[" + d["campos"][m[1]][2] + "]", x["texto"]))}</p>' for x in s)
    return f'''<form class="oficina" data-app="mensagens" aria-label="Montar a mensagem">
<div class="pede"><fieldset><legend>Qual é a situação?</legend><div class="fichas">{fichas("situacao", [(x["id"], x["nome"]) for x in s])}</div></fieldset>
<fieldset><legend>Preencha</legend><div class="linhas">{campos}</div></fieldset></div>
{saida("A sua mensagem", f'<div class="balao" id="texto">{previa}</div><p class="dica" id="dica">{e(s[0]["dica"])}</p>', COPIAR + ZAP)}
<noscript><div class="papel artigo">{modelos}</div></noscript>
<script type="application/json" id="dados">{json.dumps(d, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script></form>'''

def orcamento():
    peca = lambda i, some: f'<div class="peca"{" hidden" if some else ""}><div class="linha"><label for="p{i}">Peça ou material {i}</label><input id="p{i}" type="text" maxlength="80" autocomplete="off" placeholder="Ex.: suporte e tubulação"></div><div class="linha"><label for="v{i}">Valor <span class="fora-da-vista">da peça {i}</span></label><input id="v{i}" type="text" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="Ex.: 180"></div></div>'
    return f'''<form class="oficina" data-app="orcamento" aria-label="Montar o orçamento">
<div class="pede"><fieldset><legend>O serviço</legend><div class="linhas">{campo("cliente", "Nome do cliente", "Ex.: Maria")}{campo("mao", "Mão de obra", "Ex.: 350", 'type="text" inputmode="decimal" maxlength="12"')}<div class="toda">{campo("servico", "O que vai ser feito", "Ex.: instalação de um split no quarto", 'type="text" maxlength="160"')}</div></div></fieldset>
<fieldset><legend>Peças e materiais que vai usar</legend><p class="dica dica-topo">Já está no preço da mão de obra? Coloque 0 no valor.</p>{"".join(peca(i, i > 1) for i in range(1, 7))}<button class="mais" type="button" id="mais">Colocar outra peça</button></fieldset>
<fieldset><legend>O combinado</legend><div class="linhas"><div class="toda">{campo("pagamento", "Forma de pagamento", "Ex.: Pix ou cartão, depois do teste", 'type="text" maxlength="120"')}</div>{campo("inicio", "Começa em", "", 'type="date"')}{campo("fim", "Termina em", "", 'type="date"')}{campo("garantia", "Garantia do serviço", "Ex.: 90 dias")}{campo("validade", "Vale até", "", 'type="date"')}<div class="toda">{campo("fora", "O que não está incluído (opcional)", "Ex.: pintura e ponto elétrico", 'type="text" maxlength="160"')}</div></div></fieldset></div>
{saida("O seu orçamento", '<div class="balao" id="texto"><b>Orçamento para <mark>[nome do cliente]</mark></b></div><p class="falta" id="falta">Falta: serviço, mão de obra, pagamento, início e término.</p>', COPIAR + ZAP)}
{SEM}</form>'''

def qr():
    return f'''<form class="oficina" data-app="qr" aria-label="Criar o link e o código">
<div class="pede"><fieldset><legend>Para onde o código leva?</legend><div class="fichas">{fichas("destino", [("whatsapp", "Conversa no WhatsApp"), ("avaliacao", "Avaliação no Google")])}</div></fieldset>
<fieldset><legend>Preencha</legend><div class="linhas uma">{campo("numero", "WhatsApp da empresa, com DDD", "Ex.: (11) 90000-0000", 'type="tel" inputmode="tel" maxlength="20"')}{campo("mensagem", "Mensagem que já vai escrita (opcional)", "Ex.: Oi! Quero marcar uma limpeza.", 'type="text" maxlength="200"')}{campo("avaliar", "Link de avaliação do Google", "Ex.: https://g.page/r/...", 'type="url" inputmode="url" maxlength="300"', True)}{campo("frase", "Frase embaixo do código", "", 'type="text" maxlength="40" value="Chame no WhatsApp"')}</div></fieldset></div>
{saida("O seu código", '<canvas class="codigo" id="codigo" width="1200" height="1200" role="img" aria-label="QR Code ainda vazio"></canvas><p class="endereco" id="texto"></p><p class="falta" id="falta">Escreva o número com o DDD.</p>', '<button class="botao" type="button" id="baixar" disabled>Baixar imagem</button><button class="botao claro" type="button" data-copia="#texto" id="copiar" disabled>Copiar link</button>')}
{SEM}</form>'''

def conta():
    n = 'type="text" inputmode="decimal" maxlength="9"'
    return f'''<form class="oficina" data-app="conta" aria-label="Fazer a conta">
<div class="pede"><fieldset><legend>Os números da sua empresa</legend><div class="linhas uma">{campo("perdidos", "Pedidos que ficam sem resposta por semana", "Ex.: 6", n, ajuda="Conte mensagem, ligação perdida e direct.")}{campo("fecham", "De cada 10 que você responde, quantos fecham?", "Ex.: 3", 'type="text" inputmode="decimal" maxlength="4"', ajuda="De 0 a 10.")}{campo("valor", "Valor médio de um serviço", "Ex.: 250", n, ajuda="Em reais. Use o serviço que você mais faz.")}</div></fieldset></div>
{saida("Por mês, está em jogo", '<p class="numero" id="numero">?</p><p class="conta" id="texto">Preencha os três números para ver a conta.</p>', '<button class="botao" type="button" data-copia="#texto" id="copiar" disabled>Copiar a conta</button>')}
{SEM}</form>'''

def perfil():
    d = json.loads((A / 'perfil.json').read_text())
    itens = ''.join(f'<li><label class="ponto"><input type="checkbox" name="p{i}"><span>{e(x["t"])}</span></label></li>' for i, x in enumerate(d))
    lista = ''.join(f'<li data-ponto="{i}"><b>{e(x["t"])}</b> {e(x["x"])}' + (f' <a href="{x["l"]}">Ver como</a>' if x.get('l') else '') + '</li>' for i, x in enumerate(d))
    lista = re.sub(r'<a href="([^"]+)">Ver como</a></li>', lambda m: f'<a href="{m[1]}">Ver como<span class="fora-da-vista"> arrumar</span></a></li>', lista)
    return f'''<form class="oficina" data-app="perfil" aria-label="Conferir o perfil">
<div class="pede"><fieldset><legend>Marque o que já está certo</legend><ul class="pontos">{itens}</ul></fieldset></div>
{saida("O que arrumar primeiro", f'<p class="numero" id="numero">0 de 12</p><p class="conta" id="conta">Marque ao lado o que já está certo.</p><ol class="arrumar" id="texto">{lista}</ol>', '<button class="botao" type="button" data-copia="#texto" id="copiar">Copiar a lista</button>')}
</form>'''
APPS = {'mensagens': mensagens, 'orcamento': orcamento, 'qr': qr, 'conta': conta, 'perfil': perfil}
