# Growlift V4: fase A, prévia isolada da abertura

Rota isolada `/prototipo-v4` no projeto `site-novo/`, branch local `claude/zealous-dirac-hlixzv`, criada a partir de `origin/prototipo-v3`. Nada foi publicado, enviado por push nem alterado em produção.

## Como abrir

```bash
cd site-novo
npm ci
npm run dev                  # http://localhost:3100/prototipo-v4
# ou a build de produção:
npm run build && npm start   # http://localhost:3101/prototipo-v4.html
```

## Auditoria

- **Versão inspecionada:** `origin/prototipo-v3` (f454efa), que fica em cima de `site-novo-gsap` (e9dbaf5). Next 16.5.3, React 19, TypeScript estrito, Tailwind 4, gsap 3.15.1 com ScrollTrigger e SplitText, @gsap/react 2.1.2, npm com `package-lock.json`. Fonte Geist (OFL) já estava no projeto.
- **Referências abertas:** 01-Hero, 02-Sistema, 03-Diagnostico e 04-Encerramento (PNG), IMG_5389 (Aigocy) e IMG_5391 (Mindly) (JPEG), além da gravação da 5U (26,6 s, 512×1108), vista quadro a quadro. Nenhum arquivo falhou.
- **O que tirei do vídeo da 5U:** um arco grande e desfocado em profundidade ocupa a direita, os ícones correm por ele, e a tipografia fica parada à esquerda. Por volta de 5 s, as linhas convergem para um único ponto (o painel escuro). Entre 15 e 18 s, as demonstrações ficam legíveis porque cada cartão para quieto enquanto o texto ao lado muda. É uma montagem, então não tratei os cortes como interações.
- **Mindly:** profundidade por sobreposição, com cartões passando na frente e atrás do retrato. **Aigocy:** a curva maior que o quadro, cortada pela borda, com área livre generosa à esquerda.

### Três decisões

1. **Hierarquia:** a fita fica só na metade direita. O título de duas linhas e o CTA ocupam a área livre da esquerda, sem nada sobreposto em repouso.
2. **Movimento:** uma única linha do tempo com scrub e três trechos (`sinal`, `gira`, `busca`), todos em função do progresso. Por isso, ida e volta dão o mesmo quadro (diferença medida: 0,000% dos pixels). A borda da fita vira a borda real da barra de busca, e o sinal vira o cursor.
3. **Leitura no celular:** em retrato, a fita sobe junto com a página até a convergência e passa por trás dos textos. Assim, "Seja encontrado." nunca fica coberto. Título e CTA ficam acima da dobra, com a fita embaixo.

## O que foi verificado (Playwright/Chromium, headless)

Tudo passou no dev e na build de produção:

- **Desktop:** no fim da passagem a fita some e a borda real da busca assume.
- **Ida e volta:** o quadro em 45% é igual nos dois sentidos.
- **Rolagem rápida com a roda:** termina no estado estático e, na volta, restaura a abertura.
- **Teclado:** a ordem de foco é natural (skip link, marca, menu, CTA, "Como funciona", "Pular demonstração"), e PageDown conclui a passagem.
- **Toque simulado (iPhone 13):** arrastar conclui a passagem e arrastar de volta restaura a fita.
- **Movimento reduzido:** a fita fica estática (SVG gerado no build pela mesma geometria), sem canvas, e a busca já aparece pronta logo abaixo.
- **Sem JavaScript:** textos, CTA e busca presentes.
- **Estrutura:** um `h1` sem duplicação, `lang="pt-BR"`, `noindex` na prévia, canonical de produção, nenhum erro no console.
- **Projeto:** `typecheck` e `lint` limpos, `vitest` com 17 de 17 passando (inclui 3 testes novos da geometria), `next build` ok.

Capturas nesta pasta: `abertura-*` e `busca-*` em 1672×941, 1280×800, 768×1024 e 390×844. A sequência de ida e volta está em `sequencia-*.png`, e as gravações em `passagem-*.mp4`.

## Limitações reais

- **Dispositivos:** testei só no Chromium headless. WebKit/Safari e aparelho real não foram testados, e o toque foi simulado por eventos CDP.
- **Gravações:** os vídeos vêm do gravador do Playwright (cerca de 25 fps, com alguns quadros perdidos). Não medem a fluidez real.
- **Fita estática (sem JS ou movimento reduzido):** usa recorte `slice`, então fica um pouco maior que a versão em movimento. O HTML da rota tem cerca de 164 KB por causa dos dois SVGs da fita estática.
- **Desempenho:** nenhuma medição de LCP, CLS ou INP foi feita. Ficam como metas para a fase B.
- **Comparação visual:** o comparador `revisao/Comparar.html` vale para as cenas 02 a 04, que são da fase B. A abertura não tem referência-alvo, porque a 01 é histórica.

## Pendências e decisões em aberto

- **CTA "Diagnóstico gratuito" e menu "Diagnóstico":** apontam para `#diagnostico`, que só existe na fase B. Hoje o clique não leva a lugar nenhum. Não criei formulário falso.
- **Menu "Contato":** aponta para `#contato`, sem destino. Falta decidir o destino (rodapé, WhatsApp ou Instagram).
- **WhatsApp:** `src/lib/v3/config.ts` tem um número marcado como "confirmar com o Lucas antes de publicar". Não usei esse número na prévia.
- **Logo:** uso uma marca tipográfica provisória, "Growlift" em Geist. No projeto só existe o símbolo (`public/favicon.svg` e `public/img/logo.png`), sem a palavra. Falta o arquivo vetorial oficial do logotipo.
- **Grafia "Growlift" × "GrowLift":** o teste `site.test.ts` exige "GrowLift", e o brief V4 usa "Growlift". Estendi a exceção que já existia para v3 às pastas v4, sem mudar a regra para o resto do site. Falta confirmar a grafia oficial.
- **Higgsfield:** nada foi gerado e nenhum crédito foi gasto. A fita é feita inteiramente em código.
