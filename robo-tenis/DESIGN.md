---
name: Robô de Tênis
description: Replay do rali. Uma trajetória verde-limão atravessa saibro, grama e quadra rápida e termina na reserva.
status: aprovado pelo cliente em 01/12/2026 e conferido com a landing construída (robo-tenis/site).
colors:
  papel: "#F6F4EF"
  branco: "#FFFFFF"
  linha-quadra: "#FBFAF7"
  tinta: "#15181B"
  tinta-suave: "#50555B"
  fio: "#DEDAD2"
  fio-forte: "#C9C4BA"
  saibro: "#B9522B"
  saibro-fundo: "#8A3A1E"
  grama: "#3F6B33"
  grama-fundo: "#2C4F25"
  rapida: "#2B5AA8"
  rapida-fundo: "#1E4482"
  limao: "#D4FF3F"
  limao-pressionado: "#BCE62E"
  sobre-foto: "#FBFAF7"
  sobre-foto-suave: "#EDE8DF"
  erro: "#B3261E"
  foco: "#15181B"
typography:
  display:
    fontFamily: "Unbounded, 'Arial Black', sans-serif"
    fontSize: "clamp(2.75rem, 7.6vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Unbounded, 'Arial Black', sans-serif"
    fontSize: "clamp(2rem, 4.8vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Unbounded, 'Arial Black', sans-serif"
    fontSize: "clamp(1.25rem, 2vw, 1.625rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  numeral:
    fontFamily: "Unbounded, 'Arial Black', sans-serif"
    fontSize: "clamp(3.5rem, 11vw, 9.5rem)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.04em"
    fontFeature: "'tnum' on"
  body-lg:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.4vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.2
    fontFeature: "'tnum' on"
  button:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
rounded:
  tag: "4px"
  control: "10px"
  painel: "14px"
  bola: "999px"
spacing:
  base: "4px"
  escala: "4 8 12 16 24 32 48 64 96 128 192"
  gutter-celular: "20px"
  gutter-tablet: "32px"
  gutter-desktop: "max(5vw, 32px)"
  largura-max: "1440px"
  medida-texto: "60ch"
---

# Robô de Tênis · DESIGN.md

## Identidade

**Conceito: Replay do rali.** A rolagem é um rali. Uma trajetória verde-limão (a bola) entra no topo, quica no saibro, passa por trás dos títulos, cruza a rede, quica na grama, depois na quadra rápida, e termina no botão “Reservar horário”. A linha prova o que nenhum lançador parado faz: a bola vai e volta.

**Personalidade:** confiante, direta, esportiva sem ser infantil, tecnológica sem cara de startup. Fala como um bom professor de tênis: frases curtas, nada de “o futuro chegou”.

**Recusa:** hero com foto de produto e faixa de ícones, cartões de benefício, fundo escuro com neon, gradientes, telemetria em excesso.

**Referências (descritas, não copiadas):** replays de rastreamento de bola de transmissões, mas claros e editoriais; fotografia aérea de quadras ao entardecer; revistas esportivas com títulos enormes e muito ar.

## Cores

Estratégia **comprometida por ambiente**: cada piso pinta a tela inteira com a própria fotografia; as seções de leitura ficam em papel claro. O limão é o único destaque vivo e nunca aparece em mais de três lugares por tela.

| Papel | Token | Uso |
| --- | --- | --- |
| Chão de leitura | `papel` #F6F4EF, `branco` | Seções de texto, FAQ, academias, rodapé |
| Texto | `tinta` #15181B, `tinta-suave` #50555B | Títulos e texto no papel (7:1 ou mais) |
| Linhas | `linha-quadra` #FBFAF7, `fio` | Linhas de quadra, divisórias finas |
| Saibro | `saibro` #B9522B, `saibro-fundo` | Fotos e faixas da abertura e do problema |
| Grama | `grama` #3F6B33, `grama-fundo` | Fotos e faixas do robô |
| Quadra rápida | `rapida` #2B5AA8, `rapida-fundo` | Fotos e faixas de como funciona e reservas |
| Destaque | `limao` #D4FF3F | Trajetória, bola, botão principal, horário escolhido |
| Texto sobre foto | `sobre-foto` #FBFAF7 | Títulos e texto em cima das quadras |

Regras:
- Limão só na trajetória, na bola, no ponto de status “aqui até” e nos botões de ação. Listas, barras e ícones ficam em tinta ou branco de quadra.
- Limão **nunca** é cor de texto sobre fundo claro (contraste insuficiente). Sobre ele, texto em `tinta`.
- Texto sobre foto só nas áreas que a foto deixa calmas (sombra, piso liso). Cada foto é tratada para dar 4.5:1 nessa área; o escurecimento faz parte da própria foto, não de um gradiente em CSS.
- Estados: foco = contorno 3px `tinta` com 2px de folga (sobre foto: `sobre-foto`); erro `erro` com ícone e texto; sucesso usa `grama` + texto, nunca só cor.

## Tipografia

- **Unbounded** (títulos e números): larga e geométrica, lembra placar de transmissão, com personalidade sem ser brinquedo. Pesos 600 e 700.
- **Geist** (texto): limpa, ótima no celular, com par mono da mesma família.
- **Geist Mono** (rótulos de quique e datas do rodízio): só nos rótulos presos à trajetória (“seu saque”, “ele devolve”, “reserva”…) e nas datas da linha do rodízio; preços usam Geist com números tabulares.
- Todas hospedadas no próprio site (arquivos .woff2 via Fontsource), com `font-display: swap` e pré-carregamento só da Unbounded 700.

Escala: display 44–96px · headline 32–68px · title 20–26px · numeral 56–152px · body-lg 18–21px · body 17px · label 13px. Títulos com no máximo 3 linhas no celular; texto com no máximo 60 caracteres por linha. Ênfase por peso, nunca por itálico colorido.

## Espaço e grade

- Base 4px; escala 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 192.
- Margens laterais: 20px (celular), 32px (tablet), max(5vw, 32px) (computador). Largura máxima 1440px; texto corrido em até 60ch.
- Grade: 4 colunas no celular, 8 no tablet, 12 no computador; espaço entre colunas 16/24/24px.
- Ritmo vertical: 96px entre blocos no celular, 160px no computador; mais espaço acima de um título do que abaixo.
- Breakpoints: base 390px, 768px, 1024px, 1440px.

## Componentes

- **Botão principal:** fundo `limao`, texto `tinta`, 56px de altura (largura total no celular), cantos 10px. Hover: uma pequena bola desliza para a ponta direita do botão; pressionado: escala 0.98 e `limao-pressionado`. Foco visível.
- **Botão secundário:** contorno 1.5px (`sobre-foto` em cima de foto, `tinta` no papel), mesma altura.
- **Navegação:** transparente sobre a abertura, vira barra de papel com fio fino depois dela. Links: O robô, Como funciona, Onde está, Para academias; “Reservar” sempre visível. No celular, menu em tela cheia no papel com links grandes em Unbounded.
- **Trajetória:** caminho SVG em `limao`, 3px (2.5px no celular), pontas arredondadas, com a bola (16px no computador, 12px no celular) na frente.
- **Marca de quique:** pequena oval afundada no piso, com rótulo em papel (Geist Mono 13px) e linha fina até a marca. No máximo dois rótulos por tela.
- **Números:** Unbounded numeral com unidade pequena ao lado (“120 km/h”, “4K”, “3 pisos”), contam uma vez ao aparecer.
- **Linha do rodízio (Onde está):** linha horizontal com cada bloco do Supabase como um quique: academia, bairro, datas e botão “Ver horários”. Estado vazio: “Próxima academia ainda não confirmada.” Sem dados inventados.
- **Perguntas frequentes:** lista com fios finos, abre e fecha com o teclado. A de chuva fica marcada como pendente até a regra ser definida.
- **Rodapé:** papel, nome, links das rotas existentes (Entrar, Minhas reservas, Termos), contato.

## Movimento

- **Ferramentas:** GSAP + ScrollTrigger; Lenis para rolagem suave só em computador com mouse (desligado no toque e com movimento reduzido).
- **Curvas:** saída `cubic-bezier(.22,1,.36,1)`; entra-e-sai `cubic-bezier(.65,0,.35,1)`; a bola segue uma curva de queda (parábola) e não um easing.
- **Durações:** micro 160ms · interface 280ms · revelação 700ms · palavra a palavra 60ms entre palavras.
- **Trajetória:** desenhada conforme a rolagem (scrub 0.6). Passa por trás dos títulos (camadas), nunca cobre texto de leitura.
- **Transição entre pisos:** no ponto do quique, a marca na quadra se abre como um círculo que revela a foto do próximo piso; as linhas brancas continuam no lugar durante a troca. Uma por troca, cerca de 900ms de rolagem.
- **Trechos fixos:** só dois. 1) Grama (pin do GSAP): a quadra fica parada enquanto a bola vai e volta e os fatos do robô entram um por vez (a partir de 1024px de largura e 640px de altura; no celular vira sequência normal). 2) Como funciona (CSS sticky): a quadra azul fica parada atrás dos quatro passos e cada quique acende com o passo (reserva, senha, jogo, carregador).
- **Caminho da linha:** passa por trás dos títulos grandes e pelas margens, nunca por cima de texto corrido. Termina no centro do botão “Reservar meu horário”.
- **Textos:** linhas sobem 0.4em com opacidade, uma vez. O texto já existe no HTML desde o início (nada escondido para quem não rola).
- **Movimento reduzido:** sem Lenis, sem pin, sem scrub; a trajetória aparece inteira e parada; trocas de piso viram corte simples; números já aparecem no valor final.
- **Desempenho:** animar só transform e opacity; nada de filtros animados; desenhar a linha com `stroke-dashoffset`.

## Fotografia

- **Estilo:** fotos realistas de quadras vazias, vistas exatamente de cima ou em perspectiva alta, luz de fim de tarde (entre 17h e 18h), sombras longas de árvores entrando por um lado só, textura visível do piso.
- **Proibido:** pessoas, marcas, textos na imagem, robô gerado por IA. Foto do robô só oficial e autorizada.
- **Enquadramento:** cada foto reserva uma área calma para o título (canto superior esquerdo no computador, terço superior no celular). Versões próprias para computador (16:9) e celular (9:16), não recortes automáticos.
- **Tratamento:** cor quente sem saturar demais; saibro alaranjado, grama verde natural com listras de corte, quadra rápida azul com contorno verde ou azul escuro.
- **Entrega:** AVIF + WebP em 640, 1024, 1600 e 2400px de largura; carregamento preguiçoso fora da primeira tela; a primeira foto pré-carregada.

## Responsividade

- **Computador:** título no canto da foto, trajetória atravessando a tela na horizontal, os dois trechos fixos ativos.
- **Tablet:** mesma composição com margens de 32px; o trecho fixo da grama vira sequência se a altura for menor que 700px.
- **Celular:** composições próprias. A trajetória desce a tela na vertical; título em até 3 linhas; botão principal de largura total dentro da primeira tela; sem pin no robô; menu em tela cheia; alvos de toque de 44px no mínimo.
