#!/usr/bin/env python3
"""tenis-semanal: linha de comando do lote de carrosséis.

  python3 run.py lote-init [--segunda AAAA-MM-DD] [--nome teste-X]  cria lotes/AAAA-MM-DD (ou lotes/NOME) com as 7 pastas
  python3 run.py novo-post LOTE DIA ORDEM SLUG          cria a pasta do post com o post.json modelo
  python3 run.py post PASTA_DO_POST                     gera editáveis + PNGs e checa (marca concluído se passar)
  python3 run.py checar PASTA_DO_POST                   só a checagem
  python3 run.py status LOTE                            o que está pronto e o que falta (para retomar)
  python3 run.py capas LOTE                             as capas lado a lado, para reescrever as parecidas
  python3 run.py indice LOTE                            gera o índice visual do lote
  python3 run.py publicar LOTE [--so-concluidos]        lista de arquivos para publicar (JSON em lotes de 200)
  python3 run.py historico LOTE [--url URL] [--slug SLUG]  grava historico/AAAA-MM-DD.json
  python3 run.py hub                                    gera hub/index.html com todas as semanas
  python3 run.py projeto                                lista de arquivos do projeto para publicar no artifact central
  python3 run.py exportar LOTE [--base-url URL]         JPEGs + publicar.json/.csv/.sql (aprovado = false)
  python3 run.py painel LOTE [--social PASTA] [--substituir-semana]
                                                       posts do lote para smartball/social (agenda.json + JPEGs) do painel
"""
import html
import json
import sys
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ))

from tenis_semanal import lote as L  # noqa: E402
from tenis_semanal.render import render_post  # noqa: E402

ARQUIVOS_PROJETO = ["MANUAL.md", "LEIA-ME.md", "run.py", "setup.sh", "tenis_semanal/__init__.py",
                    "tenis_semanal/estilo.py", "tenis_semanal/slides.py", "tenis_semanal/render.py",
                    "tenis_semanal/lote.py", "tenis_semanal/exportar.py", "exemplos/post-modelo.json",
                    "referencia/playbook_indice.json", "referencia/calendario_s51.json", "referencia/AUTOMACAO.md"]


def arg(nome, padrao=None):
    if nome in sys.argv:
        i = sys.argv.index(nome)
        return sys.argv[i + 1] if i + 1 < len(sys.argv) else padrao
    return padrao


def cmd_post(pasta):
    res = render_post(pasta)
    erros, avisos = L.checar_post(pasta)
    for r in res:
        print(f"slide {r['slide']}: {'ok' if r['ok'] else 'NÃO COUBE'} (escala {r['escala']})")
    for a in avisos:
        print("aviso:", a)
    for e in erros:
        print("ERRO:", e)
    print("CONCLUÍDO" if not erros else "PENDENTE: corrija e rode de novo")
    return 0 if not erros else 1


def cmd_hub():
    e = html.escape
    semanas = []
    for arq in sorted(L.HIST.glob("*.json"), reverse=True):
        d = json.loads(arq.read_text(encoding="utf-8"))
        prontos = sum(1 for p in d.get("posts", []) if p.get("status") == "concluido")
        link = f'<a href="{e(d["artifact_url"])}" target="_blank" rel="noopener">Abrir o lote</a>' if d.get("artifact_url") else "sem link"
        capas = "".join(f"<li>{e(p.get('dia') or '')} {p.get('ordem')}: {e(p.get('capa') or '')}</li>" for p in d.get("posts", [])[:5])
        semanas.append(f'<section><h2>Semana de {date.fromisoformat(d["semana"][:10]).strftime("%d/%m/%Y")}{" (piloto)" if d.get("piloto") else ""}</h2>'
                       f'<p>{prontos} posts prontos · {link}</p><ul>{capas}</ul></section>')
    pagina = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>SmartBall AI · Carrosséis de tênis</title>
<style>body{{margin:0;font:16px/1.5 system-ui,-apple-system,sans-serif;background:#F4EEDF;color:#1F2A22}}
header{{background:#285D37;color:#F4EEDF;padding:22px 16px}} header div,main{{max-width:900px;margin:0 auto}}
header h1{{margin:0;font-size:24px}} header p{{margin:6px 0 0;color:#D8E3D2}}
main{{padding:8px 16px 60px}} section{{background:#fff;border-radius:14px;padding:16px;margin:14px 0}}
h2{{font-size:18px;margin:0 0 6px}} a{{color:#1F4A2C;font-weight:700}} ul{{margin:8px 0 0;padding-left:20px;color:#55665A;font-size:14px}}</style></head>
<body><header><div><h1>SmartBall AI · Carrosséis de tênis</h1>
<p>Toda segunda-feira sai um lote com 35 carrosséis (5 por dia). Cada semana abre num link próprio, com as capas por dia, os PNGs, a legenda pronta e as fontes.</p></div></header>
<main>{"".join(semanas) or "<p>Nenhuma semana ainda.</p>"}
<section><h2>Projeto</h2><p>O manual e o exportador ficam neste mesmo artifact, na pasta projeto/. A tarefa de segunda-feira baixa esses arquivos antes de rodar.</p></section>
</main></body></html>"""
    hub = RAIZ / "hub"
    hub.mkdir(exist_ok=True)
    (hub / "index.html").write_text(pagina, encoding="utf-8")
    print(hub / "index.html")


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 0
    c = sys.argv[1]
    if c == "lote-init":
        s = arg("--segunda")
        print(L.lote_init(date.fromisoformat(s) if s else None, arg("--nome")))
    elif c == "novo-post":
        print(L.novo_post(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]))
    elif c == "post":
        return cmd_post(sys.argv[2])
    elif c == "checar":
        erros, avisos = L.checar_post(sys.argv[2])
        print(json.dumps({"erros": erros, "avisos": avisos}, ensure_ascii=False, indent=2))
        return 0 if not erros else 1
    elif c == "status":
        feitos, linhas = L.status(sys.argv[2])
        print("\n".join(linhas))
        print(f"\n{feitos} concluídos de {len(linhas)}")
    elif c == "capas":
        print("\n".join(L.capas(sys.argv[2])))
    elif c == "indice":
        feitos, total = L.indice(sys.argv[2])
        print(f"índice gerado: {feitos}/{total} prontos")
    elif c == "publicar":
        itens = L.arquivos_para_publicar(sys.argv[2], "--so-concluidos" in sys.argv)
        blocos = [itens[i:i + 200] for i in range(0, len(itens), 200)]
        print(json.dumps(blocos, ensure_ascii=False))
    elif c == "historico":
        print(L.registrar_historico(sys.argv[2], arg("--url", ""), arg("--slug", "")))
    elif c == "hub":
        cmd_hub()
    elif c == "painel":
        from tenis_semanal.exportar import para_painel
        itens = para_painel(sys.argv[2], arg("--social", str(RAIZ.parent / "social")), "--substituir-semana" in sys.argv)
        print(f"{len(itens)} posts da semana na agenda do painel (status: para aprovar).")
    elif c == "exportar":
        from tenis_semanal.exportar import exportar
        posts = exportar(sys.argv[2], arg("--base-url", ""))
        print(f"exportados {len(posts)} posts: publicar.json, publicar.csv e publicar.sql em {sys.argv[2]}")
    elif c == "projeto":
        # .py e .sh vão como .txt (o artifact só serve tipos de texto conhecidos); ao baixar, tire o .txt do fim
        itens = [{"as": "projeto/" + a + (".txt" if a.endswith((".py", ".sh")) else ""), "path": str(RAIZ / a)}
                 for a in ARQUIVOS_PROJETO if (RAIZ / a).exists()]
        itens += [{"as": "projeto/historico/" + h.name, "path": str(h)} for h in sorted(L.HIST.glob("*.json"))]
        print(json.dumps(itens, ensure_ascii=False))
    else:
        print(__doc__)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
