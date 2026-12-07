# Automação de postagem

Substituído pelo painel da SmartBall (`smartball/painel`, projeto Vercel `smartball-painel`). O contrato agora é o
arquivo `smartball/social/agenda.json`, gerado por `python3 run.py painel LOTE`:

```json
{"itens": [{"id": "2026-12-14-01-federer-pancador-slice", "titulo": "capa", "tipo": "carrossel",
  "arquivos": ["posts/2026-12-14/01-federer-pancador-slice/01.jpg", "..."], "alt": ["um por imagem"],
  "legenda": "...", "quando": "2026-12-14T07:30:00-03:00", "ia": false, "semana": "2026-12-14",
  "formato": "tatica", "palavra": "TATICA", "fontes": "..."}]}
```

O painel confere as regras do Instagram na construção (JPEG, até 8 MB, 2 a 10 imagens, legenda até 2.200 caracteres,
um texto alternativo por imagem) e só publica o que for aprovado lá. A tabela antiga `public.instagram_posts` do
Supabase não é mais usada.
