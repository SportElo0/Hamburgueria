"""Moldes dos slides (HTML 1080x1350). Cada slide vira um HTML editável e depois um PNG.

Tipos: capa, texto, placar, sequencia, numero, lista, esquema, citacao, pergunta.
Texto aceita **negrito** e quebra de linha com \\n. Tudo é escapado antes.
"""
import html
import re

from .estilo import ARROBA, CTA_LISTA, LIMA, MARCA, MARGEM, QUADRAS, SLOGAN, H, W, css_fontes


def fmt(t):
    if t is None:
        return ""
    s = html.escape(str(t))
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(\d+(?:\(\d+\))?[–-]\d+(?:\(\d+\))?)", r'<span style="white-space:nowrap">\1</span>', s)
    return s.replace("\n", "<br>")


def paragrafos(corpo):
    if not corpo:
        return ""
    if isinstance(corpo, str):
        corpo = [p for p in corpo.split("\n\n") if p.strip()]
    return "".join(f"<p>{fmt(p)}</p>" for p in corpo)


BOLA = (
    '<circle cx="{cx}" cy="{cy}" r="{r}" fill="' + LIMA + '"></circle>'
    '<path d="M{x1} {y1} C{c1} {cy1} {c1} {cy2} {x1} {y2} M{x2} {y1} C{c2} {cy1} {c2} {cy2} {x2} {y2}" '
    'fill="none" stroke="#F4F8DC" stroke-width="{sw}" stroke-linecap="round"></path>'
)


def bola(cx, cy, r):
    k = r * 0.68
    return BOLA.format(
        cx=cx, cy=cy, r=r, x1=cx - k, x2=cx + k, y1=cy - k, y2=cy + k,
        c1=cx - k * 0.38, c2=cx + k * 0.38, cy1=cy - k * 0.42, cy2=cy + k * 0.42, sw=max(3, r * 0.08),
    )


def faixas(q):
    rects = "".join(f'<rect x="{x}" y="0" width="135" height="{H}"></rect>' for x in range(0, W, 270))
    return f'<g fill="{q["faixa"]}">{rects}</g>'


def decor(q, tipo, tema):
    if tema == "claro":
        return f'<div style="position:absolute;left:0;top:0;width:{W}px;height:24px;background:{q["fundo"]}"></div>'
    partes = [faixas(q)]
    if tipo == "capa":
        partes.append(
            f'<g fill="none" stroke="{q["texto"]}" stroke-width="5" opacity="0.34">'
            f'<line x1="0" y1="250" x2="{W}" y2="250"></line><line x1="150" y1="0" x2="150" y2="250"></line>'
            f'<line x1="930" y1="0" x2="930" y2="250"></line><line x1="540" y1="250" x2="540" y2="560"></line>'
            f'<line x1="150" y1="560" x2="930" y2="560"></line></g>'
            f'<path d="M-60 900 C 230 700, 540 520, 820 420" fill="none" stroke="{LIMA}" stroke-width="5" '
            f'stroke-dasharray="16 20" opacity="0.8"></path>' + bola(890, 380, 110)
        )
    elif tipo == "pergunta":
        partes.append(
            f'<g fill="none" stroke="{q["texto"]}" stroke-width="5" opacity="0.32">'
            f'<line x1="0" y1="230" x2="{W}" y2="230"></line><line x1="150" y1="0" x2="150" y2="230"></line>'
            f'<line x1="930" y1="0" x2="930" y2="230"></line></g>'
            f'<path d="M1140 60 C 1040 90, 960 120, 905 150" fill="none" stroke="{LIMA}" stroke-width="5" '
            f'stroke-dasharray="16 20" opacity="0.75"></path>' + bola(860, 170, 58)
        )
    else:
        # Slides internos: linha de fundo da quadra no alto e a bola lima saindo pelo canto, para o slide não ficar "documento".
        partes.append(
            f'<g fill="none" stroke="{q["texto"]}" stroke-width="4" opacity="0.22">'
            f'<line x1="0" y1="56" x2="{W}" y2="56"></line><line x1="{W-150}" y1="0" x2="{W-150}" y2="56"></line></g>'
            f'<path d="M{W-330} 40 C {W-250} 70, {W-170} 110, {W-110} 150" fill="none" stroke="{LIMA}" stroke-width="5" '
            f'stroke-dasharray="14 18" opacity="0.7"></path>' + bola(W - 70, 170, 46)
        )
    return f'<svg aria-hidden="true" width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="position:absolute;left:0;top:0">{"".join(partes)}</svg>'


def cores(q, tema):
    if tema == "claro":
        return dict(bg=q["claro"], titulo=q["claro_forte"], texto=q["claro_tinta"], suave=q["claro_suave"],
                    forte=q["claro_forte"], linha=q["claro_linha"], barra=q["claro_barra"], caixa=q["fundo"],
                    caixa_texto="#FFFFFF", destaque=q["claro_forte"], pilula_borda=q["claro_forte"],
                    pilula_texto=q["claro_forte"], apagado=q["claro_barra"])
    return dict(bg=q["fundo"], titulo=q["titulo"], texto=q["texto"], suave=q["suave"], forte=LIMA,
                linha="rgba(255,255,255,0.18)", barra="rgba(255,255,255,0.16)", caixa=q["caixa"],
                caixa_texto="#FFFFFF", destaque=LIMA, pilula_borda=LIMA, pilula_texto=LIMA, apagado=q["apagado"])


CSS_BASE = """
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#111}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden;padding:88px;display:flex;flex-direction:column;
  font-family:'Nunito',system-ui,sans-serif;color:var(--texto);background:var(--bg)}
.conteudo{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.rodape{position:relative;flex:none;display:flex;justify-content:space-between;align-items:center;gap:24px;margin-top:28px;
  font-size:30px;font-weight:700;color:var(--suave)}
.rodape.linha{border-top:2px solid var(--linha);padding-top:26px}
.rotulo{position:relative;margin:0;align-self:flex-start;padding:13px 26px;border:3px solid var(--pilula-borda);border-radius:999px;
  font-size:27px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--pilula-texto)}
.titulo{margin:0;font-family:'Fredoka','Nunito',sans-serif;font-weight:600;line-height:1.04;color:var(--titulo);font-size:84px}
.corpo{margin-top:36px;font-size:42px;line-height:1.42;color:var(--texto)}
.corpo p{margin:0 0 26px}.corpo p:last-child{margin-bottom:0}
.corpo strong{font-weight:900;color:var(--forte)}
.pilula{margin:0;padding:16px 30px;border-radius:999px;font-size:30px;font-weight:800}
"""

FIT_JS = """
<script>
(function(){
  function medir(box){return box.scrollHeight<=box.clientHeight+14 && box.scrollWidth<=box.clientWidth+2;}
  function ajustar(){
    var box=document.querySelector('.conteudo');
    var els=[].slice.call(document.querySelectorAll('[data-fit]'));
    var base=els.map(function(e){return parseFloat(getComputedStyle(e).fontSize);});
    var s=1, ok=medir(box);
    while(!ok && s>0.7){s-=0.03;els.forEach(function(e,i){e.style.fontSize=(base[i]*s)+'px';});ok=medir(box);}
    var slide=document.querySelector('.slide').getBoundingClientRect();
    var fora=[].slice.call(document.querySelectorAll('.slide p,.slide h1,.slide h2,.slide span')).filter(function(e){
      var r=e.getBoundingClientRect();return r.width>0&&(r.right>slide.right-40||r.bottom>slide.bottom-40||r.left<slide.left+40);});
    window.__fit={ok:ok && fora.length===0, escala:Math.round(s*100)/100, fora:fora.length};
  }
  (document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(ajustar,30);});
})();
</script>
"""


def documento(corpo_html, q, tema, tipo, titulo_doc, raiz_rel):
    c = cores(q, tema)
    vars_css = (f"--bg:{c['bg']};--titulo:{c['titulo']};--texto:{c['texto']};--suave:{c['suave']};--forte:{c['forte']};"
                f"--linha:{c['linha']};--barra:{c['barra']};--caixa:{c['caixa']};--pilula-borda:{c['pilula_borda']};"
                f"--pilula-texto:{c['pilula_texto']};--destaque:{c['destaque']};--apagado:{c['apagado']}")
    return f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>{html.escape(titulo_doc)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<style>{css_fontes(raiz_rel)}{CSS_BASE}</style></head>
<body><div class="slide" style="{vars_css}">
{decor(q, tipo, tema)}
{corpo_html}
</div>{FIT_JS}</body></html>"""


def rodape_padrao(n, total, linha=True):
    return f'<div class="rodape{" linha" if linha else ""}"><span>{ARROBA}</span><span>{n} / {total}</span></div>'


def rotulo(s):
    return f'<p class="rotulo">{fmt(s)}</p>' if s else ""


# ---------------------------------------------------------------- tipos

def s_capa(d, q, n, total):
    destaque = f'<p data-fit style="margin:28px 0 0;font-family:Fredoka,Nunito,sans-serif;font-size:92px;line-height:1.05;font-weight:600;color:{LIMA}">{fmt(d.get("destaque"))}</p>' if d.get("destaque") else ""
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="justify-content:flex-end;padding-top:120px">
<h1 data-fit class="titulo" style="font-size:{d.get('tamanho', 122)}px;line-height:1.0;color:#FFFFFF;max-width:904px">{fmt(d['titulo'])}</h1>
{destaque}
</div>
<div class="rodape" style="color:{q['texto']}"><span>{ARROBA}</span>
<span class="pilula" style="background:{q['texto']};color:{q['pilula_texto']}">Arraste →</span></div>"""


def s_texto(d, q, n, total):
    titulo = f'<h2 data-fit class="titulo">{fmt(d["titulo"])}</h2>' if d.get("titulo") else ""
    # Texto curto sem número grande: letra maior, para o slide não ficar vazio.
    corpo_txt = d.get("corpo") or ""
    curto = len(corpo_txt if isinstance(corpo_txt, str) else " ".join(corpo_txt)) < 240
    tamanho_corpo = 58 if (curto and not d.get("grande")) else 46
    grande = ""
    if d.get("grande"):
        grande = (f'<div style="margin-top:auto;padding-top:40px"><p style="margin:0;font-size:28px;font-weight:800;letter-spacing:.12em;'
                  f'text-transform:uppercase;color:var(--suave)">{fmt(d.get("grande_rotulo", "Placar"))}</p>'
                  f'<p data-fit style="margin:6px 0 0;font-family:Fredoka,Nunito,sans-serif;font-size:{d.get("grande_tamanho", 230)}px;'
                  f'line-height:1.12;font-weight:600;color:var(--destaque)">{fmt(d["grande"])}</p></div>')
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="padding-top:44px">
{titulo}
<div data-fit class="corpo" style="font-size:{d.get('tamanho_corpo', tamanho_corpo)}px">{paragrafos(d.get('corpo'))}</div>
{grande}
</div>
{rodape_padrao(n, total)}"""


def _set_html(v):
    v = str(v)
    m = re.match(r"^(\d+)\s*\((\d+)\)$", v)
    if m:
        return f'{m.group(1)}<sup style="font-size:.45em;margin-left:2px">{m.group(2)}</sup>'
    return html.escape(v)


def s_placar(d, q, n, total):
    jogadores = d["jogadores"]
    nsets = max(len(j["sets"]) for j in jogadores)
    dest = d.get("destaque_set")
    cab = "".join(f'<span style="width:108px;text-align:center">{i+1}º</span>' for i in range(nsets))
    linhas = []
    for j in jogadores:
        cel = []
        for i in range(nsets):
            v = j["sets"][i] if i < len(j["sets"]) else ""
            ativo = dest is not None and i == dest
            estilo = (f"background:{LIMA};color:#10220F;" if ativo else "")
            cel.append(f'<span style="width:108px;height:108px;display:flex;align-items:center;justify-content:center;border-radius:20px;{estilo}">{_set_html(v)}</span>')
        saque = f'<span style="width:22px;height:22px;border-radius:50%;background:{LIMA};flex:none"></span>' if j.get("saque") else '<span style="width:22px;flex:none"></span>'
        linhas.append(
            f'<div style="display:flex;align-items:center;gap:14px;padding:10px 0">'
            f'<span style="flex:1;display:flex;align-items:center;gap:16px;font-family:Nunito,sans-serif;font-size:42px;font-weight:800">{saque}{fmt(j["nome"])}</span>'
            f'<span style="display:flex;gap:10px;font-family:Fredoka,Nunito,sans-serif;font-size:64px;font-weight:600">{"".join(cel)}</span></div>')
    status = f'<p class="pilula" style="align-self:flex-start;margin-top:32px;background:{LIMA};color:#10220F">{fmt(d["status"])}</p>' if d.get("status") else ""
    titulo = f'<h2 data-fit class="titulo">{fmt(d["titulo"])}</h2>' if d.get("titulo") else ""
    nota = f'<div data-fit class="corpo" style="margin-top:32px">{paragrafos(d.get("nota"))}</div>' if d.get("nota") else ""
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="padding-top:44px">
{titulo}
<div style="margin-top:44px;background:var(--caixa);color:#FFFFFF;border-radius:32px;padding:28px 36px">
<div style="display:flex;align-items:center;gap:14px;padding-bottom:6px;font-size:26px;font-weight:800;letter-spacing:.08em;color:rgba(255,255,255,.7)">
<span style="flex:1">SETS</span><span style="display:flex;gap:10px">{cab}</span></div>
{"".join(linhas)}
</div>
{status}
{nota}
</div>
{rodape_padrao(n, total)}"""


def s_sequencia(d, q, n, total):
    itens = []
    for p in d["passos"]:
        itens.append(
            f'<div style="display:flex;gap:28px;align-items:flex-start">'
            f'<span style="flex:none;min-width:170px;padding:14px 20px;border-radius:20px;background:var(--caixa);color:#FFFFFF;'
            f'font-family:Fredoka,Nunito,sans-serif;font-size:46px;font-weight:600;text-align:center">{fmt(p["placar"])}</span>'
            f'<p data-fit style="margin:8px 0 0;font-size:38px;line-height:1.36;color:var(--texto)">{fmt(p["texto"])}</p></div>')
    titulo = f'<h2 data-fit class="titulo">{fmt(d["titulo"])}</h2>' if d.get("titulo") else ""
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="padding-top:44px">
{titulo}
<div style="margin-top:48px;display:flex;flex-direction:column;gap:30px">{"".join(itens)}</div>
</div>
{rodape_padrao(n, total)}"""


def s_numero(d, q, n, total):
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="padding-top:44px">
<p data-fit style="margin:0;font-family:Fredoka,Nunito,sans-serif;font-size:{d.get('tamanho', 230)}px;line-height:1.12;font-weight:600;color:var(--destaque)">{fmt(d['numero'])}</p>
<p data-fit style="margin:24px 0 0;font-size:46px;line-height:1.25;font-weight:800;color:var(--titulo)">{fmt(d.get('legenda'))}</p>
<div data-fit class="corpo">{paragrafos(d.get('corpo'))}</div>
</div>
{rodape_padrao(n, total)}"""


def s_lista(d, q, n, total):
    itens = []
    for i, it in enumerate(d["itens"], int(d.get("inicio", 1))):
        t = f'<strong>{fmt(it.get("titulo"))}</strong> ' if it.get("titulo") else ""
        itens.append(
            f'<div style="display:flex;gap:30px;align-items:flex-start">'
            f'<span style="flex:none;width:84px;height:84px;border-radius:50%;background:var(--caixa);color:{LIMA};display:flex;'
            f'align-items:center;justify-content:center;font-family:Fredoka,Nunito,sans-serif;font-size:48px;font-weight:600">{i}</span>'
            f'<p data-fit class="corpo" style="margin:6px 0 0;font-size:40px;line-height:1.36">{t}{fmt(it.get("texto"))}</p></div>')
    titulo = f'<h2 data-fit class="titulo">{fmt(d["titulo"])}</h2>' if d.get("titulo") else ""
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="padding-top:44px">
{titulo}
<div style="margin-top:52px;display:flex;flex-direction:column;gap:36px">{"".join(itens)}</div>
</div>
{rodape_padrao(n, total)}"""


def s_esquema(d, q, n, total):
    """Quadra vista de cima. Coordenadas de 0 a 1: x de lado a lado, y do fundo de cima (0) ao fundo de baixo (1).
    Use só quando posições e trajetórias forem verificáveis."""
    esc = float(d.get("escala", 0.72))
    cw, ch = 560 * esc, 900 * esc
    ox, oy = (W - 2 * MARGEM - cw) / 2, 20

    def p(x, y):
        return ox + x * cw, oy + y * ch

    linhas = f'<rect x="{ox}" y="{oy}" width="{cw}" height="{ch}" fill="{q["fundo"]}" stroke="#FFFFFF" stroke-width="4"></rect>'
    sx = cw * 1.37 / 10.97
    linhas += f'<line x1="{ox+sx}" y1="{oy}" x2="{ox+sx}" y2="{oy+ch}" stroke="#FFFFFF" stroke-width="3"></line>'
    linhas += f'<line x1="{ox+cw-sx}" y1="{oy}" x2="{ox+cw-sx}" y2="{oy+ch}" stroke="#FFFFFF" stroke-width="3"></line>'
    sv = ch * 5.485 / 23.77
    linhas += f'<line x1="{ox+sx}" y1="{oy+sv}" x2="{ox+cw-sx}" y2="{oy+sv}" stroke="#FFFFFF" stroke-width="3"></line>'
    linhas += f'<line x1="{ox+sx}" y1="{oy+ch-sv}" x2="{ox+cw-sx}" y2="{oy+ch-sv}" stroke="#FFFFFF" stroke-width="3"></line>'
    linhas += f'<line x1="{ox+cw/2}" y1="{oy+sv}" x2="{ox+cw/2}" y2="{oy+ch-sv}" stroke="#FFFFFF" stroke-width="3"></line>'
    linhas += f'<line x1="{ox-20}" y1="{oy+ch/2}" x2="{ox+cw+20}" y2="{oy+ch/2}" stroke="#FFFFFF" stroke-width="6"></line>'
    el = d.get("elementos", {})
    trs = ""
    for t in el.get("trajetorias", []):
        (x1, y1), (x2, y2) = p(*t["de"]), p(*t["para"])
        cx, cy = (x1 + x2) / 2 + t.get("curva", 0) * cw, (y1 + y2) / 2
        trs += (f'<path d="M{x1} {y1} Q{cx} {cy} {x2} {y2}" fill="none" stroke="{LIMA}" stroke-width="6" stroke-dasharray="14 12"></path>'
                f'<circle cx="{x2}" cy="{y2}" r="12" fill="{LIMA}"></circle>')
    jog = ""
    for j in el.get("jogadores", []):
        x, y = p(j["x"], j["y"])
        jog += (f'<circle cx="{x}" cy="{y}" r="26" fill="#FFFFFF"></circle>'
                f'<text x="{x}" y="{y+56}" text-anchor="middle" font-family="Nunito" font-size="30" font-weight="800" fill="#FFFFFF">{html.escape(j.get("rotulo",""))}</text>')
    svg = f'<svg role="img" aria-label="{html.escape(d.get("descricao", "Esquema da jogada"))}" width="{W-2*MARGEM}" height="{ch+60}" viewBox="0 0 {W-2*MARGEM} {ch+60}">{linhas}{trs}{jog}</svg>'
    titulo = f'<h2 data-fit class="titulo" style="font-size:64px">{fmt(d["titulo"])}</h2>' if d.get("titulo") else ""
    nota_txt = d.get("nota") or d.get("legenda")
    nota = f'<p data-fit style="margin:16px 0 0;font-size:32px;line-height:1.35;color:var(--suave)">{fmt(nota_txt)}</p>' if nota_txt else ""
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="padding-top:32px">{titulo}<div style="margin-top:24px">{svg}</div>{nota}</div>
{rodape_padrao(n, total)}"""


def s_citacao(d, q, n, total):
    return f"""{rotulo(d.get('rotulo'))}
<div class="conteudo" style="padding-top:44px;justify-content:center">
<p style="margin:0;font-family:Fredoka,Nunito,sans-serif;font-size:220px;line-height:.6;color:var(--destaque)">“</p>
<p data-fit style="margin:20px 0 0;font-family:Fredoka,Nunito,sans-serif;font-size:76px;line-height:1.1;font-weight:600;color:var(--titulo)">{fmt(d['texto'])}</p>
<p data-fit style="margin:36px 0 0;font-size:36px;font-weight:800;color:var(--texto)">{fmt(d.get('autor'))}</p>
<p data-fit style="margin:8px 0 0;font-size:28px;color:var(--suave)">{fmt(d.get('contexto'))}</p>
</div>
{rodape_padrao(n, total)}"""


def s_pergunta(d, q, n, total):
    apoio = f'<p data-fit style="margin:32px 0 0;font-size:40px;line-height:1.4;color:{q["suave"]}">{fmt(d.get("apoio"))}</p>' if d.get("apoio") else ""
    return f"""<div class="conteudo" style="justify-content:center;padding-top:160px">
<p style="margin:0;font-size:28px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:{LIMA}">{fmt(d.get('rotulo') or 'Sua vez')}</p>
<h2 data-fit class="titulo" style="margin-top:24px;font-size:92px;color:#FFFFFF">{fmt(d['pergunta'])}</h2>
{apoio}
</div>
<div style="position:relative;flex:none;margin-top:28px;display:flex;align-items:center;gap:34px;background:{q['caixa']};border-radius:40px;padding:36px 40px">
<div style="flex:none;width:150px;height:150px;border-radius:50%;background:#285D37;box-shadow:inset 0 0 0 4px #3B7A4E;display:flex;align-items:center;justify-content:center">
<svg width="110" height="110" viewBox="0 0 110 110" aria-hidden="true"><path d="M14 88 Q40 18 82 34" fill="none" stroke="{LIMA}" stroke-width="6" stroke-dasharray="10 9" stroke-linecap="round"></path><circle cx="84" cy="36" r="17" fill="{LIMA}"></circle></svg></div>
<div style="display:flex;flex-direction:column;gap:6px">
<span style="font-family:Fredoka,Nunito,sans-serif;font-size:48px;font-weight:600;color:#FFFFFF">{MARCA}</span>
<span style="font-size:30px;line-height:1.35;color:{q['suave']}">{fmt(d.get('cta_marca') or SLOGAN)}</span></div></div>"""


TIPOS = {
    "capa": s_capa, "texto": s_texto, "placar": s_placar, "sequencia": s_sequencia, "numero": s_numero,
    "lista": s_lista, "esquema": s_esquema, "citacao": s_citacao, "pergunta": s_pergunta,
}


def tema_do_slide(i, total, s):
    if s.get("tema") in ("claro", "escuro"):
        return s["tema"]
    # Todos os slides na cor da quadra: os slides claros ficavam fracos no feed (pedido do Tony, 7/12/2026).
    # Um slide só fica claro se o post pedir com "tema": "claro".
    return "escuro"


def html_do_slide(post, i, raiz_rel):
    """i começa em 1."""
    slides = post["slides"]
    s = slides[i - 1]
    q = QUADRAS[post.get("quadra", "grama")]
    tema = tema_do_slide(i, len(slides), s)
    corpo = TIPOS[s["tipo"]](s, q, i, len(slides))
    titulo = f"{post.get('id', 'post')} · slide {i}"
    return documento(corpo, q, tema, s["tipo"], titulo, raiz_rel)
