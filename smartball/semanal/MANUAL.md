# Manual do tenis-semanal (SmartBall AI)

Este manual é a instrução completa para produzir o lote semanal de carrosséis da SmartBall AI (@smartball.ai). Quem roda é o Claude, numa sessão na nuvem, todo domingo de manhã, pela tarefa agendada "tenis-semanal". O lote do domingo é o da semana que começa no dia seguinte (segunda a domingo). Também vale para rodar à mão com o comando /tenis-semanal.

## Onde as coisas ficam

- Código e referências: repositório GitHub `SportElo0/Hamburgueria`, branch `smartball`, pasta `smartball/semanal/` (este manual, `run.py`, `tenis_semanal/`, `referencia/` e `historico/`). `referencia/playbook_indice.json` tem as 95 jogadas dos 19 capítulos do playbook (página, gatilho, passos e frase); `referencia/calendario_s51.json` tem as 35 pautas planejadas para 14 a 20/12/2026, que acabaram usadas de 8 a 13/12; `referencia/usados_s50.md` lista o que já foi ao ar ou está agendado.
- Painel de postagem: `smartball/painel/` (projeto Vercel `smartball-painel`). Ele lê `smartball/social/agenda.json` e os JPEGs de `smartball/social/posts/`. Veja `smartball/README.md`.
- Cada semana também vira um artifact próprio, "SmartBall AI · Carrosséis DD/MM/AAAA", com o índice visual, os posts editáveis e as imagens. A página central (hub, slug `05fee79e-1476-491c-9150-4db1b0f5dad8`) lista as semanas.
- Quem posta é o painel, pela API do Instagram, e só os posts que o Tony aprovar lá. Você nunca aprova, nunca posta, nunca ativa automação e nunca manda mensagem para ninguém.

## O que entregar todo domingo

35 carrosséis da semana seguinte, cinco por dia, em português do Brasil, para o tenista brasileiro de clube (iniciante a intermediário) e, em segundo plano, o fã do circuito. Cada post tem slides numerados (PNG e JPEG 1080 × 1350), editáveis em HTML, legenda pronta, texto alternativo por slide e fontes. No fim, o lote vai para o painel de postagem, onde o Tony aprova (Passo 6).

Distribuição da semana (meta, ajustável pela qualidade dos temas):
- 14 decisões táticas do playbook (`formato` `tatica`), uma jogada por post, com página;
- 7 exercícios com alvo e contagem (`treino`), sempre com a nota "proposta SmartBall, revisar com professor" na legenda;
- 7 histórias verificadas de jogadores e partidas (`historia`);
- 4 dificuldades comuns do amador (`tatica`, com `smartball.categoria` = "dificuldade");
- 3 desafios de treino com interesse pelo robô (`treino`, `smartball.categoria` = "robo").
Grade por dia: tática, história, exercício, tática e, no 5º horário, dificuldade ou robô. Horários (hipótese, pesquisa de 7/12/2026): 07:00, 12:00, 18:00, 20:00 e 21:30, na ordem dos 5 posts do dia. Conferir no Insights depois de 4 a 6 semanas.

## Passo 0: preparar o ambiente

1. Chame `add_repo` com owner `SportElo0`, repo `Hamburgueria`, access `push`. Clone (ou atualize) e entre na branch `smartball`: `git fetch origin smartball && git checkout smartball && git pull`. Se o acesso falhar, pare e diga isso na mensagem final.
2. Trabalhe em `smartball/semanal/` e rode `./setup.sh` (fontes Fredoka e Nunito, Pillow, Playwright e Chromium). Se algo falhar, diga exatamente o que faltou.

## Passo 1: abrir o lote e retomar o que já existe

1. A semana é a segunda-feira seguinte ao domingo de hoje, no fuso de São Paulo: `python3 run.py lote-init --segunda AAAA-MM-DD` (a data de amanhã).
2. Veja `historico/AAAA-MM-DD.json` dessa semana. Se já tiver `artifact_slug`, retome: baixe os `*/post.json` desse artifact, coloque nos mesmos caminhos e rode `python3 run.py post PASTA` em cada um. Só produza o que faltar. Nunca crie um segundo artifact para a mesma semana nem duplique post.
3. Semana de 14 a 20/12/2026: as pautas de `referencia/calendario_s51.json` já foram usadas, na semana de 8 a 13/12 (lote `2026-12-07-smartball`, lista em `referencia/usados_s50.md`). Os 5 pilotos aprovados (T01, E1, D1, H2 e R1) já estão na agenda do painel (`smartball/social/agenda.json`, nas vagas segunda 1, 3 e 5 e terça 2 e 5): não refaça esses cinco. Crie pautas novas para as outras 30 vagas, sem repetir jogada, história ou exercício de `referencia/usados_s50.md` nem dos pilotos. Jogadas do playbook ainda não usadas estão em `referencia/playbook_indice.json`.

## Passo 2: pesquisar antes de escolher as pautas

1. Táticas, exercícios e dificuldades saem do playbook (`referencia/playbook_indice.json`): cite jogador, número da jogada e página. Não invente estatística, citação ou resultado. Número que o playbook atribui a uma fonte (ATP, US Open, Roland-Garros) só entra depois de você abrir a fonte e conferir.
2. Histórias: abra a reportagem ou a página oficial antes de escrever. Placar, sequência e declaração só com fonte. Ponto real desenhado leva o rótulo "reconstituição" ou "esquema didático".
3. Leia todos os arquivos de `historico/` antes: não repita assunto sem fato ou ângulo novo. Varie jogadores, pisos e problemas.
4. Grave a grade em `lotes/AAAA-MM-DD/pauta.json`.

## Passo 3: a capa (a regra mais importante)

O Tony reprovou capas que só fazem sentido para quem já conhece a história ("O match point antes do coração") e capas que são título ("Treino de 10 minutos para a devolução"). A capa aprovada tem quatro coisas:

1. A vida real do leitor: o jogo do clube, o cara da academia que saca forte, o 2 sets a 0 contra, o backhand que só funciona no aquecimento. A pessoa precisa se ver.
2. O assunto dito de forma clara: quem lê entende do que se trata sem saber a história antes.
3. Uma promessa: o que a pessoa ganha deslizando (a tática, o teste, como virar).
4. A resposta fica para o slide 2: a capa abre a pergunta, o slide 2 já começa a entregar, sem "veja por quê".

Até umas 10 palavras. `titulo` com a situação e `destaque` (lima) com a promessa. Escreva 10 capas por pauta, corte para 5 (`hooks`, cada uma com o slide 2) e escolha 1 (`hook_escolhido`).

Capas aprovadas pelo Tony (modelo):
- "Perdendo de 2 sets a 0 no clube? O Guga já esteve aí."
- "Aquele cara do clube que só bate forte? Use a tática do Federer."
- "O cara da sua academia saca forte demais? Teste isso na devolução."
- "Táticas do Federer que dá pra copiar até no jogo do seu clube."
- "Seu backhand só funciona no aquecimento? Faça o teste das 50 bolas."

Proibido: "segredo que a ATP esconde", "você joga tênis errado", número sem contexto, promessa que o carrossel não cumpre, dizer que IA analisou algo.

## Passo 4: produzir cada carrossel

1. `python3 run.py novo-post LOTE DIA ORDEM SLUG` cria a pasta e o `post.json` modelo. O formato completo está nos pilotos e em `exemplos/post-modelo.json`.
2. Preencha: `formato`, `quadra` (grama, saibro ou rapida pelo piso do assunto; sem piso, alterne grama e saibro; robô em rapida), `pauta` (fato, pergunta, tipo, datas, jogadores, torneio, ângulo), `smartball` (`pauta`, `palavra` VOLEIO/SAQUE/TATICA/DEVOLUCAO/ROBO, `campanha` "sb-AAAA-MM-DD-ID", `categoria`).
3. `slides`: 4 a 8 (o Instagram aceita até 10 pela API), o primeiro `capa` e o último `pergunta`. Uma ideia por slide e algo que valha salvar.
4. Tipos de slide: `capa` (`rotulo`, `titulo`, `destaque`); `texto` (`rotulo`, `titulo`, `corpo`, `grande` + `grande_rotulo` + `grande_tamanho`; slide de texto curto sempre com `grande`, para não ficar vazio); `placar`; `sequencia`; `numero`; `lista` (`itens`, `inicio` para continuar a numeração); `esquema` (quadra de cima, coordenadas 0 a 1, `escala` 0.72 padrão, `legenda` "Esquema didático, não é um ponto real."); `citacao` (até 15 palavras); `pergunta` (`pergunta`, `apoio`, `cta_marca`).
5. CTA, um por post: história pede envio; exercício pede salvar; tática pede salvar ou comentar; robô pede comentar ROBO. Enquanto o ManyChat não estiver ligado, nunca prometa mensagem automática ("comente e receba"). Robô: sempre "estamos montando um piloto", "ainda não está em quadra", sem local, data ou preço.
6. Legenda: começa com a frase da capa, termina com a pergunta ou o CTA e "Fontes: …". `hashtags` 5 a 8, incluindo `smartballai`. `alt`: um texto por slide.
7. Imagens: só esquemas e ilustrações próprios. Nada de foto de jogador, frame de transmissão, logo de torneio ou marca de atleta.

## Passo 5: gerar, olhar e checar

1. `python3 run.py post PASTA` gera tudo e checa. Só aparece CONCLUÍDO quando passa.
2. Abra com a ferramenta Read a capa e o slide 2 de cada post. Pergunte: alguém que não conhece a história entende a capa? A pessoa se vê nela? O slide 2 entrega? Se não, reescreva.
3. Publique cada post assim que ficar CONCLUÍDO (Passo 6, item 1).
4. Depois dos 35: `python3 run.py capas LOTE` e reescreva as capas parecidas.

## Passo 6: publicar a semana e mandar para o painel

1. Artifact da semana: `python3 run.py indice LOTE`, `python3 run.py publicar LOTE` e `publish_files` sem slug, `title` "SmartBall AI · Carrosséis DD/MM/AAAA" (data da segunda), `icon` "image". Depois `python3 run.py historico LOTE --url URL --slug SLUG`. Posts seguintes em modo patch.
2. Painel: `python3 run.py painel LOTE` gera os JPEGs e põe os posts em `../social/` (agenda.json + posts/AAAA-MM-DD/). Mescla pelo post: o que já estava (os pilotos, outra semana) fica. Todos entram como "Para aprovar".
3. `git add smartball/social smartball/semanal/historico`, commit "SmartBall: semana AAAA-MM-DD" e `git push origin smartball`.
4. Produção do painel: no Vercel, `create_deployment` do projeto `smartball-painel` (time sportelo) com `gitSource` `{type: github, ref: smartball}` e alvo produção. Espere ficar READY. Se a construção falhar, leia o log: o passo de conteúdo diz qual post quebra qual regra do Instagram. Corrija, faça novo commit e publique de novo.
5. Nunca aprove post no painel e nunca toque em "Publicar agora": isso é do Tony.

## Passo 7: atualizar o hub e o histórico

`python3 run.py historico LOTE` e `python3 run.py hub`. Publique no hub, em modo patch, o `index.html` (de `hub/index.html`). O histórico vai junto no commit do Passo 6.

## Passo 8: fechar

Mensagem curta: link da semana, quantos posts ficaram prontos, as 35 capas por dia, se o painel foi publicado, e o lembrete "aprove no painel o que pode ir ao ar". Se algum acesso faltou, diga qual e o que ficou pronto mesmo assim.

## Testar um único post

`/tenis-semanal teste [assunto]`: `python3 run.py lote-init --nome teste-AAAA-MM-DD-HHMM`, `novo-post` e um post completo. Mostre capa, slide 2 e legenda. Não publique nada, a não ser que peçam.

## Identidade visual (provisória até a checagem de marca no INPI)

- Marca SmartBall AI, @smartball.ai, frase "Entenda a jogada. Pratique a decisão."
- Cores por piso: grama #285D37, saibro #B8501F, rápida #0E2A4D; papel claro de cada piso nos slides internos; bola lima #D4EF3F com trajetória tracejada.
- Letras: Fredoka (títulos) e Nunito (texto).
