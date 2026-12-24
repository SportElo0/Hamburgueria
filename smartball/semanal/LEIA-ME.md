# tenis-semanal

Produção semanal de carrosséis da SmartBall AI (@smartball.ai).

- Todo domingo de manhã, a tarefa agendada "tenis-semanal" produz os 35 carrosséis da semana seguinte (5 por dia, de segunda a domingo) e publica a semana num artifact próprio, com índice visual, PNGs e JPEGs 1080 × 1350, editáveis, legenda, texto alternativo e fontes.
- Os posts vão para `smartball/social/` e aparecem no painel de postagem (`smartball/painel`) como "Para aprovar". O painel só publica no Instagram o que o Tony aprovar (veja `smartball/README.md`).
- A página central "SmartBall AI · Carrosséis de tênis" lista todas as semanas.
- O passo a passo completo está em `MANUAL.md`.

Comandos principais (veja `python3 run.py` para todos):

```
./setup.sh                                          # fontes, Playwright e Pillow
python3 run.py lote-init --segunda AAAA-MM-DD       # cria lotes/AAAA-MM-DD
python3 run.py novo-post LOTE DIA ORDEM SLUG        # pasta do post com post.json modelo
python3 run.py post PASTA                           # editáveis + PNGs + checagem
python3 run.py status LOTE                          # o que falta, para retomar
python3 run.py capas LOTE                           # as 35 capas lado a lado
python3 run.py indice LOTE                          # índice visual
python3 run.py publicar LOTE                        # lista de arquivos para publicar
python3 run.py painel LOTE                          # JPEGs + agenda do painel (../social)
```
