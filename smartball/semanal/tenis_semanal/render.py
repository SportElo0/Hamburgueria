"""Gera editáveis (HTML), PNGs 1080x1350, miniatura, legenda, alt, fontes e a página do post."""
import html
import json
import os
from datetime import datetime, timezone
from pathlib import Path

from .estilo import H, W
from .slides import html_do_slide

RAIZ = Path(__file__).resolve().parent.parent


def ler(post_dir):
    return json.loads((Path(post_dir) / "post.json").read_text(encoding="utf-8"))


def gravar(post_dir, post):
    (Path(post_dir) / "post.json").write_text(json.dumps(post, ensure_ascii=False, indent=2), encoding="utf-8")


def legenda_completa(post):
    partes = [post["legenda"].strip()]
    if post.get("hashtags"):
        partes.append(" ".join(h if h.startswith("#") else "#" + h for h in post["hashtags"]))
    return "\n\n".join(partes)


def render_post(post_dir, browser=None):
    post_dir = Path(post_dir).resolve()
    post = ler(post_dir)
    ed = post_dir / "editaveis"
    sl = post_dir / "slides"
    ed.mkdir(exist_ok=True)
    sl.mkdir(exist_ok=True)
    for velho in list(sl.glob("*.png")) + list(ed.glob("*.html")):
        velho.unlink()
    lote_raiz = post_dir.parent.parent
    fontes_lote = lote_raiz / "fonts"
    if not fontes_lote.exists():
        import shutil
        shutil.copytree(RAIZ / "fonts", fontes_lote)
    raiz_rel = os.path.relpath(lote_raiz, ed)

    from playwright.sync_api import sync_playwright
    resultados = []
    with sync_playwright() as p:
        b = browser or p.chromium.launch()
        pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        for i in range(1, len(post["slides"]) + 1):
            arq = ed / f"{i:02d}.html"
            arq.write_text(html_do_slide(post, i, raiz_rel), encoding="utf-8")
            pg.goto(arq.as_uri())
            pg.wait_for_function("window.__fit !== undefined", timeout=15000)
            fit = pg.evaluate("window.__fit")
            pg.screenshot(path=str(sl / f"{i:02d}.png"), clip={"x": 0, "y": 0, "width": W, "height": H})
            resultados.append({"slide": i, **fit})
        if not browser:
            b.close()

    from PIL import Image
    for png in sl.glob("*.png"):
        im = Image.open(png).convert("RGB")
        im.save(png, optimize=True)
    capa = Image.open(sl / "01.png").convert("RGB")
    capa.thumbnail((360, 450))
    capa.save(post_dir / "capa-mini.jpg", quality=84)

    (post_dir / "legenda.txt").write_text(legenda_completa(post) + "\n", encoding="utf-8")
    (post_dir / "alt.txt").write_text(
        "\n".join(f"Slide {i}: {a}" for i, a in enumerate(post.get("alt", []), 1)) + "\n", encoding="utf-8")
    fontes = ["# Fontes", ""]
    for f in post.get("fontes", []):
        linha = f"- [{f.get('titulo', f['url'])}]({f['url']})"
        if f.get("data"):
            linha += f" ({f['data']})"
        if f.get("usado_para"):
            linha += f": {f['usado_para']}"
        fontes.append(linha)
    if post.get("replay", {}).get("url"):
        r = post["replay"]
        fontes.append(f"- Replay: [{r['url']}]({r['url']})" + (f", minuto {r['minuto']}" if r.get("minuto") else ""))
    (post_dir / "fontes.md").write_text("\n".join(fontes) + "\n", encoding="utf-8")

    post["render"] = {"em": datetime.now(timezone.utc).isoformat(timespec="seconds"), "slides": resultados}
    post["status"] = "renderizado"
    gravar(post_dir, post)
    pagina_do_post(post_dir, post)
    return resultados


def pagina_do_post(post_dir, post):
    e = html.escape
    n = len(post["slides"])
    imgs = "".join(
        f'<figure><img src="slides/{i:02d}.png" alt="{e((post.get("alt") or [""] * n)[i-1] if i-1 < len(post.get("alt", [])) else "")}" loading="lazy">'
        f'<figcaption>Slide {i} · <a href="slides/{i:02d}.png" download>PNG</a> · <a href="editaveis/{i:02d}.html">editável</a></figcaption></figure>'
        for i in range(1, n + 1))
    alt = "".join(f"<li>{e(a)}</li>" for a in post.get("alt", []))
    fontes = "".join(
        f'<li><a href="{e(f["url"])}" target="_blank" rel="noopener">{e(f.get("titulo", f["url"]))}</a>'
        f'{" · " + e(f["data"]) if f.get("data") else ""}{" · " + e(f["usado_para"]) if f.get("usado_para") else ""}</li>'
        for f in post.get("fontes", []))
    leg = e(legenda_completa(post))
    capa = post["slides"][0].get("titulo", "")
    pagina = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(capa)} · SmartBall AI</title>
<style>
body{{margin:0;font:16px/1.5 system-ui,-apple-system,sans-serif;background:#F4EEDF;color:#1F2A22}}
main{{max-width:980px;margin:0 auto;padding:20px 16px 60px}}
a{{color:#1F4A2C}} h1{{font-size:24px;line-height:1.25;margin:8px 0 4px}}
.meta{{color:#55665A;font-size:14px}}
.slides{{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin:18px 0}}
figure{{margin:0}} img{{width:100%;height:auto;border-radius:10px;display:block;box-shadow:0 1px 4px rgba(0,0,0,.15)}}
figcaption{{font-size:13px;color:#55665A;margin-top:4px}}
textarea{{width:100%;min-height:220px;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #CFC3A8;font:15px/1.45 system-ui,sans-serif}}
button{{min-height:44px;padding:0 18px;border-radius:10px;border:0;background:#285D37;color:#fff;font-weight:700;font-size:15px;cursor:pointer}}
section{{background:#fff;border-radius:14px;padding:16px;margin:14px 0}}
h2{{font-size:18px;margin:0 0 8px}}
</style></head><body><main>
<p class="meta"><a href="../../index.html">← Índice da semana</a></p>
<h1>{e(capa)}</h1>
<p class="meta">{e(post.get('dia_nome', ''))} · post {post.get('ordem', '')} · {e(post.get('formato', ''))} · quadra {e(post.get('quadra', ''))} · {n} slides · status: {e(post.get('status', ''))}</p>
<div class="slides">{imgs}</div>
<section><h2>Legenda</h2><textarea id="leg" readonly>{leg}</textarea>
<p><button type="button" onclick="(function(){{var t=document.getElementById('leg');t.select();try{{navigator.clipboard.writeText(t.value).then(function(){{document.getElementById('ok').textContent='Copiada.'}},function(){{document.execCommand('copy');document.getElementById('ok').textContent='Copiada.'}})}}catch(x){{document.execCommand('copy');document.getElementById('ok').textContent='Copiada.'}}}})()">Copiar legenda</button> <span id="ok" class="meta"></span></p></section>
<section><h2>Texto alternativo</h2><ol>{alt}</ol></section>
<section><h2>Fontes</h2><ul>{fontes}</ul></section>
</main></body></html>"""
    (Path(post_dir) / "post.html").write_text(pagina, encoding="utf-8")
