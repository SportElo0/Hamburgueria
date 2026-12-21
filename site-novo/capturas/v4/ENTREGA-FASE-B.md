# Protótipo V4: entrega da fase B

Página: `/prototipo-v4` (só prévia, fora do Google; nada foi para produção).

## O que entrou

- **02 Sistema:** aparelho com os cinco estados (busca, site, WhatsApp, avaliação, retorno). No computador, a seção fica presa enquanto a rolagem troca os estados; os pontos de etapa levam direto a cada um. No celular não prende: as setas embaixo do aparelho trocam o estado. A busca do estado 01 é a mesma onde a fita da abertura termina.
- **Frase da marca:** aparece uma única vez, entre a demonstração e o diagnóstico.
- **03 Diagnóstico:** seis opções, "Ainda não sei" exclusiva e reversível, resumo "Seu foco" com aria-live, link do WhatsApp com a mensagem pronta (nada é enviado sozinho) e botão "Copiar mensagem".
- **04 Encerramento:** piscina, "Menos esforço. Mais resultado.", botão para o diagnóstico e rodapé (Growlift, Soluções, Diagnóstico, Instagram, WhatsApp).
- Menu: Soluções, Diagnóstico, Contato (sem Segmentos).

## Testes

- Navegador, fase B: 25 de 25, no servidor de desenvolvimento e no export estático. Cobrem os cinco estados por rolagem e por botão, as setas no celular, os 32 subconjuntos do diagnóstico, "Ainda não sei", copiar mensagem, links externos (nova aba, wa.me, Instagram certo), rodapé alcançável até o fim da página, alvos de toque de 44px ou mais, sem rolagem lateral, movimento reduzido sem pin, sem JavaScript e console sem erros.
- Navegador, fase A (abertura e passagem): 14 de 14, de novo, no export.
- typecheck, eslint (v4), vitest 17/17 e `next build`: ok.

## Capturas (`fase-b/`)

- `sistema-1..5`, `frase`, `diagnostico-vazio`, `diagnostico-duas`, `encerramento`, `rodape` em 1672×941 e 390×844.
- `pagina-desktop-1280x720.mp4` e `pagina-celular-390x844.mp4`: rolagem da página inteira.

## Diferenças em relação aos PNGs de referência

- Estado 01: sem o "G" do Google na busca (marca de terceiros).
- Diagnóstico: a seta de vidro é azul mais sólida, menos translúcida que a referência. Melhorar exige gerar imagem nova (Higgsfield), só com custo aprovado.
- Encerramento: usa a foto da piscina que já existia no V3 (imagem parada, sem vídeo). Nenhum crédito foi gasto.

## Pendências para decidir antes de publicar

1. **Número do WhatsApp:** usa 5511942279336, marcado no código como "confirmar com o Lucas". O botão "Copiar mensagem" funciona mesmo sem número.
2. **Logo oficial:** o topo e o rodapé usam o nome "Growlift" escrito em texto, provisório.
3. **Grafia:** o brief usa "Growlift"; o site atual usa "GrowLift". O teste de grafia do site ignora as pastas v3 e v4 por isso.
4. Não testado em Safari nem em aparelho real (só Chromium com emulação de iPhone).
