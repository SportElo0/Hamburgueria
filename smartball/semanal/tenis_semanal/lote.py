"""Lote semanal: pastas, estado para retomar, checagem, índice visual e histórico."""
import html
import json
import re
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from .render import ler, gravar, legenda_completa, pagina_do_post

RAIZ = Path(__file__).resolve().parent.parent
LOTES = RAIZ / "lotes"
HIST = RAIZ / "historico"
DIAS = ["1-segunda", "2-terca", "3-quarta", "4-quinta", "5-sexta", "6-sabado", "7-domingo"]
NOMES = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"]
SP = timezone(timedelta(hours=-3))  # São Paulo, sem horário de verão desde 2019


def hoje_sp():
    return datetime.now(SP).date()


def segunda_de(d=None):
    d = d or hoje_sp()
    return d - timedelta(days=d.weekday())


def pasta_lote(segunda):
    return LOTES / segunda.isoformat()


def lote_init(segunda=None, nome=None):
    segunda = segunda or segunda_de()
    lote = LOTES / nome if nome else pasta_lote(segunda)
    for d in DIAS:
        (lote / d).mkdir(parents=True, exist_ok=True)
    meta = lote / "lote.json"
    if not meta.exists():
        meta.write_text(json.dumps({"segunda": segunda.isoformat(),
                                    "criado_em": datetime.now(SP).isoformat(timespec="seconds")},
                                   ensure_ascii=False, indent=2), encoding="utf-8")
    return lote


def slugify(s):
    s = s.lower()
    for a, b in zip("áàâãéêíóôõúüç", "aaaaeeiooouuc"):
        s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:48]


def novo_post(lote, dia, ordem, slug):
    lote = Path(lote)
    segunda = date.fromisoformat(lote.name[:10]) if re.match(r"\d{4}-\d{2}-\d{2}", lote.name) else segunda_de()
    pasta = lote / DIAS[dia - 1] / f"{ordem:02d}-{slugify(slug)}"
    pasta.mkdir(parents=True, exist_ok=True)
    arq = pasta / "post.json"
    if not arq.exists():
        modelo = {
            "id": f"{DIAS[dia-1]}-{ordem:02d}-{slugify(slug)}",
            "dia": dia, "dia_nome": NOMES[dia - 1], "ordem": ordem,
            "data_post": (segunda + timedelta(days=dia - 1)).isoformat(),
            "formato": "circuito | jogada | tatica | treino | historia",
            "quadra": "grama | saibro | rapida",
            "pauta": {"fato": "", "pergunta": "", "tipo": "atualidade | arquivo", "data_do_fato": "",
                      "data_de_corte": "", "jogadores": [], "torneio": "", "angulo": ""},
            "hooks": [{"capa": "", "slide2": ""}],
            "hook_escolhido": 0,
            "slides": [{"tipo": "capa", "rotulo": "", "titulo": "", "destaque": ""}],
            "legenda": "", "hashtags": [], "alt": [], "fontes": [], "replay": {"url": "", "minuto": ""},
            "status": "pendente",
        }
        arq.write_text(json.dumps(modelo, ensure_ascii=False, indent=2), encoding="utf-8")
    return pasta


def posts_do_lote(lote):
    return sorted(Path(lote).glob("[1-7]-*/[0-9][0-9]-*/post.json"))


# ---------------------------------------------------------------- checagem

def checar_post(post_dir):
    """Valida os arquivos finais. Marca 'concluido' só quando tudo passa."""
    post_dir = Path(post_dir)
    post = ler(post_dir)
    erros, avisos = [], []
    n = len(post.get("slides", []))
    if not 4 <= n <= 8:
        erros.append(f"{n} slides: o carrossel precisa de 4 a 8")
    if post["slides"][0]["tipo"] != "capa":
        erros.append("o slide 1 precisa ser a capa")
    if post["slides"][-1]["tipo"] != "pergunta":
        erros.append("o último slide precisa ser a pergunta")
    capa = post["slides"][0].get("titulo", "")
    palavras = len(re.findall(r"\w+", capa))
    if palavras > 10:
        avisos.append(f"capa com {palavras} palavras (alvo: até 8)")
    from PIL import Image
    for i in range(1, n + 1):
        png = post_dir / "slides" / f"{i:02d}.png"
        ed = post_dir / "editaveis" / f"{i:02d}.html"
        if not png.exists():
            erros.append(f"falta slides/{i:02d}.png")
            continue
        if Image.open(png).size != (1080, 1350):
            erros.append(f"slides/{i:02d}.png não tem 1080x1350")
        if not ed.exists():
            erros.append(f"falta editaveis/{i:02d}.html")
    extras = sorted((post_dir / "slides").glob("*.png"))
    if len(extras) != n:
        erros.append(f"{len(extras)} PNGs na pasta para {n} slides")
    for r in post.get("render", {}).get("slides", []):
        if not r.get("ok"):
            erros.append(f"slide {r['slide']}: texto não coube ou encostou na margem")
        elif r.get("escala", 1) < 0.85:
            avisos.append(f"slide {r['slide']}: texto reduzido para {int(r['escala']*100)}%")
    if not post.get("legenda", "").strip():
        erros.append("falta legenda")
    elif "?" not in post["legenda"]:
        avisos.append("a legenda não tem pergunta")
    if len(post.get("alt", [])) != n:
        erros.append(f"{len(post.get('alt', []))} textos alternativos para {n} slides")
    fontes = [f for f in post.get("fontes", []) if f.get("url", "").startswith("http") or "playbook" in f.get("titulo", "").lower() or f.get("propria")]
    if not fontes:
        erros.append("falta ao menos uma fonte com link (ou o playbook com página)")
    if not post.get("pauta", {}).get("fato"):
        erros.append("falta o fato confirmado da pauta")
    if len([h for h in post.get("hooks", []) if h.get("capa")]) < 5:
        avisos.append("menos de 5 pares de capa + slide 2 arquivados")
    texto = json.dumps(post, ensure_ascii=False)
    if "�" in texto or "Ã" in texto:
        erros.append("caractere quebrado: confira os acentos")
    for arq in ("legenda.txt", "alt.txt", "fontes.md", "post.html", "capa-mini.jpg"):
        if not (post_dir / arq).exists():
            erros.append(f"falta {arq}")
    post["checagem"] = {"em": datetime.now(SP).isoformat(timespec="seconds"), "erros": erros, "avisos": avisos}
    post["status"] = "concluido" if not erros else "com-erro"
    gravar(post_dir, post)
    pagina_do_post(post_dir, post)
    return erros, avisos


def status(lote):
    linhas, feitos = [], 0
    for arq in posts_do_lote(lote):
        p = json.loads(arq.read_text(encoding="utf-8"))
        feitos += p.get("status") == "concluido"
        linhas.append(f"{arq.parent.relative_to(lote)}  [{p.get('status')}]  {p['slides'][0].get('titulo', '')}")
    return feitos, linhas


def capas(lote):
    saida = []
    for arq in posts_do_lote(lote):
        p = json.loads(arq.read_text(encoding="utf-8"))
        s = p["slides"]
        s2 = s[1].get("titulo") or (s[1].get("corpo") if isinstance(s[1].get("corpo"), str) else "") if len(s) > 1 else ""
        saida.append(f"{p.get('dia_nome', '')[:3]} {p.get('ordem')} | {p.get('formato', '')[:9]:9} | {s[0].get('titulo', '')} {s[0].get('destaque', '') or ''} || {str(s2)[:80]}")
    return saida


# ---------------------------------------------------------------- índice

def indice(lote):
    lote = Path(lote)
    meta = json.loads((lote / "lote.json").read_text(encoding="utf-8")) if (lote / "lote.json").exists() else {}
    seg = date.fromisoformat(meta.get("segunda", lote.name[:10]))
    e = html.escape
    secoes, total, feitos = [], 0, 0
    for k, d in enumerate(DIAS):
        dia_data = seg + timedelta(days=k)
        cards = []
        for arq in sorted((lote / d).glob("[0-9][0-9]-*/post.json")):
            p = json.loads(arq.read_text(encoding="utf-8"))
            total += 1
            ok = p.get("status") == "concluido"
            feitos += ok
            rel = arq.parent.relative_to(lote).as_posix()
            titulo = p["slides"][0].get("titulo", "")
            cards.append(
                f'<a class="card" href="{rel}/post.html"><img src="{rel}/capa-mini.jpg" alt="Capa: {e(titulo)}" loading="lazy">'
                f'<span class="t">{p.get("ordem")}. {e(titulo)}</span>'
                f'<span class="s {"ok" if ok else "pend"}">{"pronto" if ok else e(p.get("status", "pendente"))} · {e(p.get("formato", ""))}</span></a>')
        vazio = '<p class="vazio">Nenhum post ainda.</p>' if not cards else ""
        secoes.append(f'<section><h2>{NOMES[k]} <span>{dia_data.strftime("%d/%m")}</span></h2><div class="grade">{"".join(cards)}</div>{vazio}</section>')
    fim = seg + timedelta(days=6)
    titulo = f"Carrosséis de {seg.strftime('%d/%m')} a {fim.strftime('%d/%m/%Y')}"
    pagina = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(titulo)} · SmartBall AI</title>
<style>
body{{margin:0;font:16px/1.5 system-ui,-apple-system,sans-serif;background:#F4EEDF;color:#1F2A22}}
header{{background:#285D37;color:#F4EEDF;padding:22px 16px}}
header div,main{{max-width:1100px;margin:0 auto}}
header h1{{margin:0;font-size:24px;line-height:1.25}} header p{{margin:4px 0 0;color:#D8E3D2}}
main{{padding:8px 16px 60px}} section{{margin-top:22px}}
h2{{font-size:19px;margin:0 0 10px}} h2 span{{color:#55665A;font-weight:500}}
.grade{{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}}
.card{{display:flex;flex-direction:column;gap:4px;text-decoration:none;color:#1F2A22;background:#fff;border-radius:12px;padding:8px}}
.card img{{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:8px}}
.t{{font-size:14px;font-weight:700;line-height:1.3}} .s{{font-size:12px;color:#55665A}} .s.ok{{color:#1F7A45}} .s.pend{{color:#B3261E}}
.vazio{{color:#55665A;font-size:14px}}
</style></head><body>
<header><div><h1>{e(titulo)}</h1><p>{feitos} de {total} prontos · 5 por dia · toque numa capa para ver os slides, a legenda e as fontes</p></div></header>
<main>{"".join(secoes)}</main></body></html>"""
    (lote / "index.html").write_text(pagina, encoding="utf-8")
    return feitos, total


def arquivos_para_publicar(lote, so_concluidos=False):
    """Lista {as, path} para publish_files, a partir da pasta do lote."""
    lote = Path(lote).resolve()
    itens = []
    for nome in ("index.html", "lote.json", "pauta.json", "alternativas.md", "publicar.json", "publicar.csv"):
        if (lote / nome).exists():
            itens.append({"as": nome, "path": str(lote / nome)})
    for f in sorted((lote / "fonts").glob("*.woff2")):
        itens.append({"as": f"fonts/{f.name}", "path": str(f)})
    for arq in posts_do_lote(lote):
        p = json.loads(arq.read_text(encoding="utf-8"))
        if so_concluidos and p.get("status") != "concluido":
            continue
        pasta = arq.parent
        for f in sorted(pasta.rglob("*")):
            if f.is_file():
                itens.append({"as": f.relative_to(lote).as_posix(), "path": str(f)})
    return itens


def registrar_historico(lote, url="", slug=""):
    lote = Path(lote)
    posts = []
    for arq in posts_do_lote(lote):
        p = json.loads(arq.read_text(encoding="utf-8"))
        pa = p.get("pauta", {})
        posts.append({"dia": p.get("dia_nome"), "ordem": p.get("ordem"), "formato": p.get("formato"),
                      "capa": p["slides"][0].get("titulo"), "fato": pa.get("fato"), "jogadores": pa.get("jogadores"),
                      "torneio": pa.get("torneio"), "angulo": pa.get("angulo"), "status": p.get("status"),
                      "fontes": [f.get("url") for f in p.get("fontes", [])]})
    HIST.mkdir(exist_ok=True)
    arq = HIST / f"{lote.name}.json"
    antigo = json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else {}
    meta = json.loads((lote / "lote.json").read_text(encoding="utf-8")) if (lote / "lote.json").exists() else {}
    dados = {"semana": lote.name, "artifact_url": url or antigo.get("artifact_url", ""),
             "artifact_slug": slug or antigo.get("artifact_slug", ""), "piloto": bool(meta.get("piloto")),
             "posts": posts}
    arq.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    return arq
