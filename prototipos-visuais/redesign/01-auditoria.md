# Fase 1: Auditoria

Data: 19/12/2026. Fontes: o site no ar (https://growlift.com.br/, capturado em 1440 e em 390 px), o código da pasta `growlift/` na branch `smartball` (lido só com `git show`, nada foi alterado) e as três referências que o Lucas indicou.

## 1. Diagnóstico em poucas linhas

O site atual é bem construído por dentro (HTML semântico, JSON-LD com FAQ, formulário acessível, `prefers-reduced-motion` respeitado). O problema está em três lugares:

1. **A oferta mudou e o site não acompanhou.** O site fala em "pedidos acompanhados até a venda" para restaurantes, imobiliárias, pousadas e cardápio 3D. A GrowLift agora vende um site inteligente com quatro peças em volta, para clínicas, assistência técnica / ar-condicionado e energia solar. Quem entra hoje não entende o que é vendido em 5 segundos.
2. **A identidade no ar não é a identidade da marca.** O site usa Inter (a marca é Hanken Grotesk), azul `#2f7dff` com brilho neon e sombra de texto (a marca é `#0865fe`, sem neon) e fundo quase preto (a marca pede fundo claro e limpo). O favicon já usa o azul certo, `#0865FE`; o resto do site não.
3. **O site não prova o que vende.** Uma agência de sites precisa mostrar sites. Hoje não há nenhum trabalho na página. As referências (SemvØ, Surflife) mostram mais capacidade do que o próprio site da GrowLift.

## 2. Site atual: o que funciona

- HTML semântico, `lang="pt-BR"`, link "Pular para o conteúdo", `:focus-visible` visível, `details/summary` no FAQ.
- JSON-LD com Organization, WebSite e FAQPage, canônico, Open Graph, sitemap e robots. Boa base de SEO e GEO.
- Formulário em 3 passos com consentimento explícito e campo isca contra robôs.
- Fonte servida localmente com `font-display: swap` e `unicode-range`.
- GSAP 3.15 e ScrollTrigger já estão no projeto (`growlift/vendor/`), servidos localmente.
- O FAQ honesto ("Ninguém pode garantir posição no Google") é um ativo de confiança e deve continuar.

## 3. Site atual: problemas visuais

| Problema | Onde | Por que importa |
| --- | --- | --- |
| Fundo escuro com azul neon e `text-shadow` brilhante | `site.css` (`em`, `.btn-p`, `.hero::before`) | É exatamente o visual "genérico de IA" que a identidade proíbe. |
| Fonte Inter | `site.css`, `fonts/` | A identidade pede Hanken Grotesk. |
| Azul `#2f7dff` e `#2468e8` | `site.css` | A cor da marca é `#0865fe`. Hoje há três azuis diferentes. |
| Uma palavra colorida em todo título (`<em>`) | todos os `h1`/`h2` | Repetido em todas as seções, vira tique de template e perde a força. |
| Cartões com ícone colorido em círculo (dores, ramos) | seções `#dor`, `#ramos` | Cada cartão tem uma cor diferente (roxo, vermelho, laranja, amarelo). Parece kit de template e dilui o azul. |
| Logo 3D girando em canvas como peça central | `#o-que-faz` | Bonito, mas não explica nada do que é vendido e custa caro (ver desempenho). |
| Tudo centralizado e do mesmo tamanho | geral | Sem hierarquia nem ritmo editorial; as seções têm todas a mesma cara. |
| No celular, o botão flutuante "Tirar dúvidas" cobre texto e botões | widget `chat.js` | Visto nas capturas de 390 px: cobre "Empresas de conserto" e o rodapé. |

## 4. Site atual: problemas estruturais e de conteúdo

- **Oferta desatualizada.** Restaurantes, imobiliárias, cardápio 3D e "ligação perdida" aparecem; os novos nichos (clínicas, assistência técnica, energia solar) aparecem só em parte. Os cinco pilares não aparecem.
- **Duas chamadas brigando no topo** ("Diagnóstico grátis, 3 perguntas" e "Falar no WhatsApp") mais uma lista de cinco ramos. O link de agenda (`calendar.app.google/...`) que a GrowLift usa hoje como chamada não está no site.
- **Sem trabalhos, sem prova.**
- **Seção "Quem somos"** é boa e honesta, mas mostra a foto do Antônio, que é menor de idade; a autorização da mãe existe por e-mail (CLAUDE.md). Manter só se continuar autorizado para o novo site.
- **Páginas por ramo** (`/clinicas`, `/restaurantes`, `/imobiliarias`, `/outros`) são a mesma página com texto trocado por JavaScript. Para SEO e GEO, cada nicho precisa de uma página de verdade.
- **Inglês (`/en/`)** com oferta e preços antigos, ainda no ar (já registrado no HANDOFF).
- **Termos e privacidade** ainda no visual antigo (`styles.css`).
- **Aviso de cookies:** o site usa Vercel Web Analytics (não usa cookies) e o widget de chat. Confirmar se o widget grava algo no navegador antes de decidir se precisa de aviso.

## 5. Desempenho e técnica

- Site estático (HTML, CSS, JS sem framework), gerado por `tools/growlift-site.py`, publicado na Vercel. Não há build.
- A seção do logo 3D carrega uma sequência de **192 quadros WebP (cerca de 1,5 MB)** além de `hero.mp4`/`hero.webm` (cerca de 270 KB e 190 KB). É o maior peso da página e serve só a um efeito decorativo.
- O widget de chat de outro domínio (`growlift-sistema.vercel.app/chat.js`) entra em todas as páginas.
- Não medi Core Web Vitals de campo (não tenho acesso ao Search Console nem ao CrUX da GrowLift). Fica pendente medir antes e depois.

## 6. As referências

### SemvØ (https://semvo-juquehy.pages.dev/pt/?loja=juquehy), a mais importante

O que a torna boa:
- **Tipografia como protagonista.** DM Sans leve em tamanho grande junto com Instrument Serif itálico na segunda linha ("Leve por / *natureza.*"). O contraste de duas vozes dá personalidade sem nenhum enfeite.
- **Paleta curta e coerente com o produto** (oliva, linho, papel `#f2eee5`, tinta `#2d3028`): a cor vem do material vendido.
- **Produto isolado, grande, com muito ar em volta.** Uma camisa por tela; o resto é texto pequeno e preciso.
- **Movimento com regra.** O `motion.js` troca o look a cada 6,2 s, tem botão Pausar, para quando a aba some e respeita `prefers-reduced-motion`. Movimento com controle, não decoração.
- **Conversão concreta e honesta.** "Reserve minha peça" leva ao WhatsApp com a peça e o tamanho já escritos; avisos como "a loja confirma disponibilidade" e "imagens ilustrativas" geram confiança.
- **Rodapé com a marca gigante.** Fecha a página com uma assinatura forte.

O que não levar: a serifa itálica (a GrowLift tem uma fonte só, Hanken Grotesk), os rótulos pequenos em caixa alta acima de cada título e a roleta de descontos (fora do tom da GrowLift).

### Surflife (https://surflife-juquehy.pages.dev/)

- **Fotografia real e cheia de energia no topo**, com título enorme em Barlow condensada pesada.
- **Contraste forte entre seções** (foto, creme, verde petróleo, amarelo): cada bloco tem um clima.
- **GSAP com scrub** e faixa de texto correndo; montagem de kit e aluguel por diária como interações úteis.
- Mostra avaliações reais do Google (nota e texto reais da loja).

O que não levar: o excesso de recursos ao mesmo tempo (selos girando, faixa correndo, cartões tortos, fita adesiva). Para a GrowLift, a lição é o contraste entre seções e a coragem do tamanho do título, não a quantidade de efeitos.

### Downtown Burger (https://downtown-burger-gilt.vercel.app/)

- **No ar:** o endereço responde `DEPLOYMENT_PAUSED` (projeto pausado desde 24/11/2026, segundo o HANDOFF). Não consegui ver o site funcionando.
- **Pelo código** (`src/` da `smartball`, Next.js): história em scroll que monta o hambúrguer camada por camada (`CinematicStory`, renders por camada em `public/renders/`), versão estática para quem não quer movimento (`StaticStory`), cardápio com pedido e carrinho. A imagem de compartilhamento (`public/og.jpg`) mostra título condensado gigante, vermelho e amarelo.
- **Lição:** o scroll conta uma história do produto, com uma versão sem animação para acessibilidade.

### O que as três têm em comum

1. Um título grande e curto manda na primeira tela.
2. Poucas cores, tiradas do próprio negócio.
3. Uma ideia por tela.
4. A chamada para ação é concreta (reservar, alugar, pedir) e quase sempre termina no WhatsApp.
5. O movimento serve ao produto (trocar o look, montar o burger), não enfeita.

## 7. Oportunidades

1. **Mostrar o que é vendido em 5 segundos:** "site inteligente" no topo, os cinco pilares numa seção só, os três nichos ditos com todas as letras.
2. **Assumir a identidade de verdade:** fundo claro, Hanken Grotesk, um azul só (`#0865fe`), logo oficial. O site fica diferente dos concorrentes que usam escuro e neon.
3. **Trabalhos como prova** logo depois do posicionamento, em tamanho grande.
4. **Uma regra de movimento tirada do logo:** a diagonal do "A" como corte de revelação (detalhes no conceito).
5. **Cortar peso:** sair a sequência de 192 quadros; entrar imagens dos trabalhos em AVIF/WebP com carregamento sob demanda.
6. **Uma chamada principal:** "Marcar uma conversa" (agenda) e WhatsApp como segunda via, a mesma em toda a página.
7. **Páginas próprias por nicho** (clínicas, assistência técnica, energia solar) para SEO e GEO, em uma fase seguinte.
8. **Celular pensado à parte:** sem pinning pesado, botão de WhatsApp fixo que não cobre conteúdo.

## 8. O que não consegui verificar

- O Downtown Burger no ar (pausado). Analisei pelo código e pela imagem `og.jpg`.
- Core Web Vitals de campo e Search Console (sem acesso).
- Se o widget de chat grava cookies ou armazenamento local.
- Se a SemvØ e a Surflife autorizaram aparecer como portfólio da GrowLift (decisão do Lucas; ver conceito e relatório).
