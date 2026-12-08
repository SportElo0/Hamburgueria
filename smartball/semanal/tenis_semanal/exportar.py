"""Exporta o lote para a automação de postagem do Tony.

O Instagram só aceita imagem JPEG e busca cada arquivo num link público (o servidor da Meta faz cURL na URL).
Por isso cada slide vira um .jpg e o lote ganha três arquivos:

- publicar.json: lista de posts (horário, legenda com hashtags, imagens com URL e texto alternativo).
- publicar.csv: a mesma lista numa planilha simples.
- publicar.sql: INSERT na tabela public.instagram_posts do Supabase, com aprovado = false.

A automação só deve postar linhas com aprovado = true. Ninguém posta nada sem o Tony marcar.
"""
import csv
import json
from datetime import date, timedelta
from pathlib import Path

from PIL import Image

HORARIOS = {1: "07:00", 2: "12:00", 3: "18:00", 4: "20:00", 5: "21:30"}  # pesquisa de 7/12/2026 (Opinion Box, Buffer, Sprout); conferir no Insights depois de 4 a 6 semanas
LIMITE_LEGENDA = 2200
LIMITE_CARROSSEL = 10

TABELA_SQL = """-- Tabela que a automação lê (rode uma vez no Supabase).
create table if not exists public.instagram_posts (
  post_id      text primary key,
  semana       date not null,
  publicar_em  timestamptz not null,
  formato      text,
  capa         text,
  legenda      text not null,
  imagens      jsonb not null,            -- [{ordem, url, alt_text}]
  campanha     text,
  aprovado     boolean not null default false,
  status       text not null default 'aguardando_aprovacao',  -- aguardando_aprovacao | publicado | erro
  ig_media_id  text,
  publicado_em timestamptz,
  erro         text,
  criado_em    timestamptz not null default now()
);
alter table public.instagram_posts enable row level security;  -- sem política: só a service role (servidor) lê e escreve
"""


def _sql(v):
    if v is None:
        return "null"
    return "'" + str(v).replace("'", "''") + "'"


def exportar(lote, base_url=""):
    lote = Path(lote)
    base = base_url.rstrip("/")
    posts = []
    for arq in sorted(lote.glob("*/*/post.json")):
        p = json.loads(arq.read_text(encoding="utf-8"))
        if p.get("status") != "concluido":
            continue
        pasta = arq.parent
        pngs = sorted((pasta / "slides").glob("*.png"))
        if not 2 <= len(pngs) <= LIMITE_CARROSSEL:
            raise SystemExit(f"{pasta.name}: carrossel precisa de 2 a {LIMITE_CARROSSEL} imagens, tem {len(pngs)}")
        (pasta / "jpg").mkdir(exist_ok=True)
        imagens = []
        for i, png in enumerate(pngs, 1):
            jpg = pasta / "jpg" / f"{i:02d}.jpg"
            Image.open(png).convert("RGB").save(jpg, "JPEG", quality=92, optimize=True)
            if jpg.stat().st_size > 8 * 1024 * 1024:
                raise SystemExit(f"{jpg}: passou de 8 MB")
            rel = jpg.relative_to(lote).as_posix()
            imagens.append({"ordem": i, "arquivo": rel, "url": f"{base}/{rel}" if base else "",
                            "alt_text": (p.get("alt") or [""] * len(pngs))[i - 1]})
        tags = " ".join("#" + h.lstrip("#") for h in p.get("hashtags", []))
        legenda = p["legenda"].strip() + (f"\n\n{tags}" if tags else "")
        if len(legenda) > LIMITE_LEGENDA:
            raise SystemExit(f"{pasta.name}: legenda com {len(legenda)} caracteres (máx. {LIMITE_LEGENDA})")
        hora = HORARIOS.get(int(p.get("ordem", 1)), "12:00")
        capa = p["slides"][0]
        posts.append({
            "post_id": f"{lote.name}-{p['id']}",
            "semana": (date.fromisoformat(p["data_post"]) - timedelta(days=date.fromisoformat(p["data_post"]).weekday())).isoformat(), "data": p["data_post"], "hora": hora,
            "publicar_em": f"{p['data_post']}T{hora}:00-03:00", "formato": p.get("formato", ""),
            "capa": " ".join(x for x in (capa.get("titulo"), capa.get("destaque")) if x),
            "legenda": legenda, "imagens": imagens,
            "campanha": (p.get("smartball") or {}).get("campanha", f"sb-{lote.name[:10]}-{p['id']}"),
            "aprovado": False, "status": "aguardando_aprovacao",
        })
    (lote / "publicar.json").write_text(json.dumps(posts, ensure_ascii=False, indent=2), encoding="utf-8")
    with open(lote / "publicar.csv", "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh, delimiter=";")
        w.writerow(["post_id", "data", "hora", "formato", "capa", "aprovado", "imagens (urls)", "legenda"])
        for x in posts:
            w.writerow([x["post_id"], x["data"], x["hora"], x["formato"], x["capa"], "não",
                        " | ".join(i["url"] or i["arquivo"] for i in x["imagens"]), x["legenda"]])
    linhas = [TABELA_SQL, ""]
    for x in posts:
        linhas.append(
            "insert into public.instagram_posts (post_id, semana, publicar_em, formato, capa, legenda, imagens, campanha) values ("
            + ", ".join([_sql(x["post_id"]), _sql(x["semana"]), _sql(x["publicar_em"]), _sql(x["formato"]), _sql(x["capa"]),
                         _sql(x["legenda"]), _sql(json.dumps([{k: i[k] for k in ("ordem", "url", "alt_text")} for i in x["imagens"]],
                                                              ensure_ascii=False)) + "::jsonb", _sql(x["campanha"])])
            + ") on conflict (post_id) do nothing;")
    (lote / "publicar.sql").write_text("\n".join(linhas) + "\n", encoding="utf-8")
    return posts


# ---------------------------------------------------------------------------------------------------------------------
# Painel SmartBall (repositório Hamburgueria, pasta smartball/social). É o caminho atual de publicação:
# os JPEGs e a agenda entram no repositório, o painel é publicado e os posts aparecem lá como "Para aprovar".
# ---------------------------------------------------------------------------------------------------------------------
import re
import shutil
from datetime import datetime, timezone

MANTER_DIAS = 35  # semanas antigas saem da agenda (e do repositório) depois disso


def _slug(s):
    s = re.sub(r"[^a-z0-9-]+", "-", s.lower()).strip("-")
    return re.sub(r"-{2,}", "-", s)


def para_painel(lote, social_dir, substituir_semana=False):
    """Copia o lote para smartball/social: posts/<semana>/<post>/NN.jpg + agenda.json.

    Mescla pelo id do post (<data>-<pasta>): os posts do lote entram ou são trocados, os outros ficam. Assim os 5 pilotos
    já aprovados continuam na semana de 14/12 quando a rotina de domingo põe os outros 30. Com substituir_semana=True,
    a semana do lote é refeita inteira (sai o que não está no lote). Semanas com mais de MANTER_DIAS saem.
    O id não muda se o lote for refeito, então uma aprovação feita no painel continua valendo.
    Nada é aprovado aqui: aprovar é só no painel, pelo Tony.
    """
    lote = Path(lote)
    social = Path(social_dir)
    posts = exportar(lote)
    itens_novos = []
    semanas = set()
    for x in posts:
        pasta = lote / Path(x["imagens"][0]["arquivo"]).parent.parent
        p = json.loads((pasta / "post.json").read_text(encoding="utf-8"))
        semanas.add(x["semana"])
        destino = Path("posts") / x["semana"] / pasta.name
        fontes = "; ".join(f.get("titulo", "").replace("Playbook_Completo_19_Jogadores.pdf", "Playbook SmartBall")
                           for f in p.get("fontes", []) if f.get("titulo"))
        itens_novos.append({
            "id": _slug(f"{x['data']}-{pasta.name}"),
            "titulo": x["capa"],
            "tipo": "carrossel",
            "arquivos": [(destino / Path(img["arquivo"]).name).as_posix() for img in x["imagens"]],
            "alt": [img["alt_text"] for img in x["imagens"]],
            "legenda": x["legenda"],
            "quando": x["publicar_em"],
            "ia": False,
            "semana": x["semana"],
            "formato": x["formato"],
            "palavra": (p.get("smartball") or {}).get("palavra", ""),
            "fontes": fontes,
            "_origem": [img["arquivo"] for img in x["imagens"]],
        })
    for it in itens_novos:
        pasta_post = social / Path(it["arquivos"][0]).parent
        shutil.rmtree(pasta_post, ignore_errors=True)
        for orig, rel in zip(it.pop("_origem"), it["arquivos"]):
            (social / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(lote / orig, social / rel)
    agenda_path = social / "agenda.json"
    antigos = json.loads(agenda_path.read_text(encoding="utf-8")).get("itens", []) if agenda_path.exists() else []
    novos_ids = {it["id"] for it in itens_novos}
    limite = datetime.now(timezone.utc) - timedelta(days=MANTER_DIAS)
    ficam = [it for it in antigos
             if it["id"] not in novos_ids
             and not (substituir_semana and it.get("semana") in semanas)
             and datetime.fromisoformat(it["quando"]) >= limite]
    itens = sorted(ficam + itens_novos, key=lambda it: it["quando"])
    # Apaga do repositório as pastas de imagem que nenhum post da agenda usa mais.
    em_uso = {Path(a).parent.as_posix() for it in itens for a in it["arquivos"]}
    for pasta_post in (social / "posts").glob("*/*"):
        if pasta_post.is_dir() and pasta_post.relative_to(social).as_posix() not in em_uso:
            shutil.rmtree(pasta_post)
    for pasta_sem in (social / "posts").glob("*"):
        if pasta_sem.is_dir() and not any(pasta_sem.iterdir()):
            pasta_sem.rmdir()
    social.mkdir(parents=True, exist_ok=True)
    agenda_path.write_text(json.dumps({"atualizado": datetime.now(timezone.utc).isoformat(timespec="seconds"), "itens": itens},
                                      ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return itens_novos
