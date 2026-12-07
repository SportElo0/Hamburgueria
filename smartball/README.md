# SmartBall AI · painel de postagem

Painel separado só da SmartBall (cópia enxuta da Agenda do painel da Growlift). Publica carrosséis no @smartball.ai pela API oficial do Instagram, **só depois de aprovados no painel**.

```
smartball/
  social/            o que a rotina de domingo prepara: agenda.json + posts/<semana>/<post>/NN.jpg
  painel/            o app (Next.js) que vai para a Vercel, projeto "smartball-painel"
```

## Como a semana anda

1. **Domingo**: a rotina semanal faz os 35 posts da semana seguinte, roda `python3 run.py painel LOTE --social smartball/social`, faz commit na branch `smartball` e publica o painel.
2. **Você abre o painel** (`/agenda`), confere imagens e legenda e toca em **Aprovar e agendar** (ou marca "Revisei" e **Aprovar a semana**). Dá para mudar legenda, dia e hora antes.
3. **No horário**, o publicador cria o carrossel no Instagram (com texto alternativo em cada imagem) e marca como **Postado**, com o link.

Nada sai sem aprovação. "Voltar para aprovar" desfaz o agendamento enquanto o post não começou a sair.

## Variáveis na Vercel (você coloca; nunca vão para o repositório)

| Variável | O que é |
|---|---|
| `PAINEL_SENHA` | senha para entrar no painel (8+ caracteres) |
| `SESSION_SECRET` | texto aleatório com 32+ caracteres (assina o login e os links das imagens) |
| `POSTGRES_URL` | conexão do Supabase `robo-tenis` (Connect → Transaction pooler). O painel cria sozinho o schema `smartball` |
| `PAINEL_URL` | endereço do painel em produção, ex. `https://smartball-painel.vercel.app` |
| `PUBLICADOR_SECRET` | texto aleatório com 32+ caracteres (protege o publicador; não use o nome CRON_SECRET, que a Vercel recusa com espaço no fim) |
| `INSTAGRAM_TOKEN` | token de longa duração da conta @smartball.ai (começa com IG ou EAA) |
| `INSTAGRAM_USER_ID` | opcional: número da conta, se o painel não achar sozinho |

Depois de colocar ou trocar variáveis, publique de novo (Redeploy).

## Publicador a cada 10 minutos

O painel não usa o cron da Vercel. Crie no cron-job.org (grátis) uma chamada a cada 10 minutos:

- URL: `https://<seu-painel>/api/instagram/tick`
- Cabeçalho: `Authorization: Bearer <o mesmo PUBLICADOR_SECRET>`

Chamar mais vezes não posta em dobro: cada post é reservado antes de sair. Abrir o painel também empurra o publicador.

## Rodar no computador

```
cd smartball/painel
npm install
npm run build      # copia ../social para conteudo/ e confere as regras do Instagram
npm start
```

Sem `POSTGRES_URL`, o estado fica em `.data/` (só para teste).
