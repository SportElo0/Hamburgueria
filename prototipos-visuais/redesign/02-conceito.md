# Fase 2: Conceito criativo

## 1. O conceito: "O corte"

A tese comercial da GrowLift é **quem responde primeiro leva o cliente**. O site precisa parecer rápido, preciso e decidido, como uma resposta que chega na hora.

A forma disso já existe na marca: **a diagonal do logo**. A barra do "A" sobe num ângulo de cerca de 61 graus (no SVG oficial, de 280,48 a 55,450). Esse corte vira a única linguagem gráfica do site:

- toda imagem e toda seção de contraste **entra cortada nessa diagonal**, como se o logo abrisse a tela;
- nada de ícones decorativos, gradientes, brilhos, cartões flutuantes. A diagonal é o único "enfeite", e ela vem do logo, não de um kit.

O resultado: um site claro e editorial, com tipografia enorme, e um gesto de movimento que só a GrowLift pode ter.

**Por que funciona para o negócio:** o dono de clínica ou de assistência técnica não compra "IA". Compra cliente que chega e é atendido. Por isso o topo fala da tese (responder primeiro), a seção de soluções mostra as telas concretas (o site, o Google, o WhatsApp) e os trabalhos provam a execução.

## 2. Paleta

| Nome | Hex | Uso | Por quê |
| --- | --- | --- | --- |
| Azul GrowLift | `#0865fe` | Botões, seção final em campo cheio, a linha do processo, o cursor | É a cor da marca. Usada como **superfície** (um campo azul inteiro no fim), não como brilho. Branco sobre ela: contraste 4,9:1 (passa AA). Azul sobre o papel dá 4,47:1, um fio abaixo do AA para texto pequeno: por isso texto azul pequeno usa o tom `#0053d6`. |
| Azul-noite | `#0a1633` | Seções de contraste (posicionamento e processo) | Escuro tirado do próprio azul, não um preto genérico. Dá o contraste claro/escuro que o briefing pede sem sair da família da marca. |
| Papel | `#f4f5f7` | Fundo principal | Branco frio e limpo, como pede a identidade. Evita o creme quente que virou clichê. |
| Branco | `#ffffff` | Molduras dos trabalhos, telas de celular | Separa as telas do fundo sem sombra. |
| Grafite | `#4b5468` | Texto secundário | 7,0:1 sobre o papel (passa AA com folga). |
| Linha | `#d9dee7` | Filetes e divisórias | Estrutura discreta. |
| Azul claro sobre escuro | `#8db4ff` | Números do processo sobre o azul-noite | O `#0865fe` sobre o azul-noite não passa contraste para texto pequeno (3,6:1); este tom passa com 8,6:1. |

**Conflito briefing x identidade e como resolvi:** o briefing pede contraste entre seções escuras e claras; a identidade pede fundo claro e azul como destaque. A base do site é clara (identidade), e o contraste vem de **duas seções em azul-noite e uma em azul cheio**. O escuro é derivado do azul da marca e não tem neon, nem brilho, nem gradiente. Assim o azul `#0865fe` e a Hanken Grotesk continuam mandando em todas as telas.

## 3. Tipografia

Uma família só: **Hanken Grotesk** (Google Fonts, licença OFL). Na versão final, servida localmente em WOFF2 com `unicode-range`, como já é feito hoje com a Inter.

| Papel | Tamanho | Peso | Espaçamento | Por quê |
| --- | --- | --- | --- | --- |
| Título do topo | `clamp(56px, 10.5vw, 168px)`, entrelinha 0,9 | 600 | -0,055em | O título é a imagem principal. Peso médio (não preto) e tracking apertado deixam o tamanho elegante, não gritado. |
| Títulos de seção | `clamp(40px, 6vw, 96px)`, entrelinha 0,95 | 600 | -0,045em | Mesma voz do topo, um degrau abaixo. |
| Frase de posicionamento | `clamp(32px, 4.6vw, 72px)`, entrelinha 1,05 | 500 | -0,035em | Lida palavra por palavra; precisa respirar. |
| Nome dos pilares | `clamp(28px, 3.4vw, 52px)` | 500 | -0,03em | Lista editorial, como um índice de revista. |
| Texto corrido | 18px (celular 17px), entrelinha 1,55 | 400 | 0 | Leitura confortável, linhas de até 60 caracteres. |
| Legendas e rótulos | 14px | 500 | 0 | Em caixa normal. Sem rótulos em caixa alta acima de cada título (tique de template). |

Hierarquia pelo **tamanho e pelo peso**, nunca por cor. Nenhuma palavra sozinha pintada de azul nos títulos (o site atual faz isso em todo título; aqui sai).

## 4. Espaçamento e grade

- Grade de 12 colunas, margem lateral `clamp(20px, 5vw, 80px)`, largura máxima 1440px.
- Escala de espaço: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192. As seções usam 128 a 192 no computador e 80 a 96 no celular.
- **Assimetria com motivo:** o título do topo ocupa 8 colunas à esquerda e o celular fica nas 4 da direita; os textos de apoio alinham na coluna 7, criando uma "segunda margem" que se repete na página inteira.
- Alinhamento à esquerda em tudo (leitura em F). Centralizado só no bloco final de conversão.
- Cantos: 0 nos blocos grandes e imagens, 999px só nos botões, 28px na moldura do celular (como um aparelho real). Sem sombra pesada; no máximo um filete de 1px.

## 5. Linguagem gráfica

- **A diagonal do logo** como corte de entrada (imagens, seção azul, quadros dos trabalhos).
- **Filetes finos** (1px, cor Linha) separando itens de lista e o processo.
- **Telas reais**: um celular com WhatsApp, um resultado de busca, uma resposta de IA, um pedido de avaliação. Desenhadas em HTML (nítidas, leves, editáveis), com dados claramente de exemplo.
- **Numeração só onde há sequência real:** apenas no Processo. Os cinco pilares não são passos, então não ganham "01, 02".
- Logo oficial (`img/logo.png`, quadrado com fundo escuro) usado como selo no cabeçalho e no rodapé, sem recorte nem distorção.

## 6. Direção de imagens e vídeos

- **Trabalhos:** capturas reais dos sites, grandes, sem mockup de computador falso em volta, em moldura branca simples. Mais tarde: vídeo curto (6 a 10 s, sem som, em loop, com botão de pausa) de cada site rolando, em WebM/MP4 leve, carregado só quando aparece na tela.
- **Soluções:** telas desenhadas em HTML, nunca foto de banco de imagem.
- **Pessoas:** só fotos reais e autorizadas (Lucas e Antônio, se continuarem na página). Nada de banco de imagem, robôs, cérebros ou mãos de IA.
- Toda tela de exemplo leva o aviso "Exemplo" e usa nomes fictícios.

## 7. Movimento

Base: **GSAP + ScrollTrigger** (já existem em `growlift/vendor/`), mais **SplitText** (gratuito desde o GSAP 3.13) para dividir títulos em linhas e palavras.

Uma linguagem só, com três gestos:

| Gesto | Onde | Como | Por quê |
| --- | --- | --- | --- |
| **Subida por máscara** | Títulos | Cada linha sobe de dentro de uma máscara (`yPercent 110 → 0`), 1,1 s, curva `cubic-bezier(0.22, 1, 0.36, 1)`, intervalo de 0,08 s entre linhas | Texto aparece como se fosse "digitado em bloco": rápido e firme. |
| **Corte diagonal** | Imagens, trabalhos, seção azul final | `clip-path` em polígono com a inclinação do logo, abrindo da esquerda para a direita, 1,2 s | É o gesto da marca. Liga cada bloco ao logo. |
| **Leitura palavra por palavra** | Frase de posicionamento | Cada palavra vai de 22% para 100% de opacidade conforme a rolagem (`scrub`) | Obriga a ler a frase inteira, no ritmo de quem rola. |

Momentos especiais (um por seção, nunca mais):
- **Topo:** a conversa do WhatsApp no celular acontece sozinha uma vez ("digitando..." e as mensagens chegando). É o único movimento que não depende do usuário; toca uma vez e para.
- **Trabalhos:** no computador, rolagem horizontal fixa (pinning) pelos três projetos; no celular, lista vertical.
- **Soluções:** no computador, a seção fica fixa e o celular troca de tela conforme o pilar ativo; no celular, cada pilar mostra a sua tela logo abaixo, sem pinning.
- **Processo:** uma linha azul se desenha da esquerda para a direita conforme a rolagem e acende cada etapa.
- **Conversão:** o campo azul entra pelo corte diagonal.
- **Parallax** sutil só no celular do topo (no máximo 8% de deslocamento).
- **Cursor discreto** (só em mouse): um ponto azul de 10px que vira um círculo com "Ver" sobre os trabalhos. Some em telas de toque e com movimento reduzido.
- **Transição entre páginas** (quando houver páginas de nicho): View Transitions API com o mesmo corte diagonal, sem biblioteca extra.
- **Rive / Three.js:** não entram. Não acrescentam nada que a tipografia e o corte já não façam, e pesariam no celular.

**Movimento reduzido:** com `prefers-reduced-motion: reduce`, tudo aparece no estado final, sem pinning, sem scrub, sem cursor e sem a conversa animada (as mensagens já aparecem prontas). A prévia aceita `?estatico` para simular isso.

## 8. Arquitetura da página

Seis blocos, nenhum a mais:

```
00  Cabeçalho     selo do logo + GrowLift | Trabalhos  Soluções  Processo | [Marcar conversa]
01  Topo          papel      "Quem responde primeiro leva o cliente."  + celular com WhatsApp
02  Posição       azul-noite uma frase lida palavra por palavra
03  Trabalhos     papel      SemvØ, Surflife, Downtown (rolagem horizontal no computador)
04  Soluções      papel      o site no centro + quatro peças, celular que troca de tela
05  Processo      azul-noite conversa, plano, construção, no ar
06  Conversa      azul cheio "Vamos conversar sobre o seu site?"  WhatsApp + agenda
    Rodapé        azul cheio contato público, CNPJ, privacidade, termos
```

Ritmo de cor: claro, escuro, claro, claro, escuro, azul. O fim azul é o clímax e o lugar da decisão.

### Textos (copy)

- **Topo:** "Quem responde primeiro leva o cliente." Apoio: "A GrowLift faz sites inteligentes para clínicas, assistência técnica e energia solar. Eles aparecem no Google e nas respostas de IA e levam quem chega direto para o seu WhatsApp." Botões: "Marcar uma conversa" e "Ver trabalhos".
- **Posição:** "Seu cliente pesquisa no Google, pergunta para uma IA e decide no WhatsApp. A GrowLift cuida desse caminho inteiro."
- **Soluções (os 5 pilares):**
  - **Site inteligente** (a entrega principal): "O centro de tudo. Rápido, claro no celular e feito para virar conversa."
  - **SEO e GEO:** "Para ser encontrado no Google e lembrado quando alguém pergunta para uma IA."
  - **IA no site e no WhatsApp:** "Tira a dúvida na hora e leva a pessoa para o seu WhatsApp, onde o atendimento já está rodando."
  - **Avaliações de clientes:** "Pede a avaliação no momento certo, para quem já foi atendido."
  - **Follow-up e reativação:** "Retoma o orçamento que ficou parado e chama de volta quem sumiu. Só para quem autorizou."
- **Processo:** Conversa, Plano, Construção, No ar.
- **Conversa:** "Vamos conversar sobre o seu site?" Botões: "Chamar no WhatsApp" e "Marcar uma conversa".

Sem preço, sem número de resultado, sem depoimento, sem promessa de posição no Google. Em saúde, nenhuma promessa de resultado.

## 9. Tecnologia

**Hoje:** HTML estático gerado por `tools/growlift-site.py`, sem build, Vercel. Funciona e é rápido de servir.

**Proposta para a versão nova:** Next.js (App Router, exportação estática), TypeScript, Tailwind, GSAP com `@gsap/react` (`useGSAP`).

Por que trocar (e não só refazer o HTML):
1. **Páginas de nicho** (clínicas, assistência técnica, energia solar) com os mesmos componentes e textos próprios. Com HTML puro isso vira cópia; com componentes, um lugar só.
2. **O repositório já usa Next.js** no painel, no Comercial e no Downtown: mesma ferramenta, mesmos testes, mesma revisão.
3. **Exportação estática:** o resultado continua sendo HTML pronto servido pela Vercel, sem servidor, com o mesmo desempenho de hoje.
4. GSAP só nos componentes que animam (ilhas de cliente), carregado depois do conteúdo.

Cuidados: orçamento de JavaScript abaixo de 120 KB comprimidos na página inicial, fonte local, imagens AVIF/WebP com `srcset`, imagem de cima com `fetchpriority="high"`, nenhum quadro de animação em sequência. Manter o JSON-LD (Organization, WebSite, FAQPage) e o FAQ honesto atual. Medir LCP, INP e CLS antes e depois.

Alternativa a considerar: Astro, que manda menos JavaScript por padrão. Fico com Next.js pela preferência do briefing e por ser o padrão do repositório.

## 10. Revisão do plano contra o "visual genérico"

Antes de construir, revisei o plano procurando escolhas automáticas:
- **Fundo creme com serifa e acento terracota:** evitado (papel frio, uma família sem serifa, azul da marca).
- **Preto com um acento neon:** é o site atual; sai. O escuro aqui é azul-noite e aparece em duas seções.
- **Kit de cartões arredondados com sombra:** os pilares viram uma lista editorial com uma tela que troca, não uma grade de cartões.
- **Rótulos em caixa alta acima de cada título e numeração 01/02/03 em tudo:** removidos; numeração só no Processo.
- **Uma palavra pintada no título:** removido.
- **Seta "→" no fim de cada link:** só no link de "Ver trabalho", onde indica abrir outro site.

O que mudei depois dessa revisão: a primeira ideia de hero era um número grande ("1º") com legenda; troquei pelo título-tese com o celular, porque número grande com rótulo é o padrão de qualquer página e porque o celular mostra o produto de verdade.
