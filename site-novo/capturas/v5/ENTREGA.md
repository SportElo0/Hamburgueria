# Protótipo V5: "Fechado, mas atendendo."

Página: `/prototipo-v5` (só prévia, fora do Google). A V4 e o site no ar não foram alterados.

## A ideia

"Lift" é levantar. O que toda empresa de serviço levanta de manhã é a porta de aço. Aqui a porta é a página: rolar levanta a porta, e atrás dela a empresa está atendendo.

1. **Capa:** porta azul pintada, luz vazando por baixo e a hora de verdade do aparelho de quem visita. Dá para levantar rolando, pelo botão ou arrastando com o mouse.
2. **168 portinhas:** uma por hora da semana. A pessoa marca o horário da empresa dela e vê quantas horas fica sem ninguém. "Atender nas outras" levanta todas.
3. **Rua à noite (3D):** cinco lojas, um serviço em cada. A porta sobe, a câmera entra e a demonstração acontece na parede do fundo.
4. **Amanhece:** a câmera se afasta, o sol nasce atrás das lojas e aparece o que chegou durante a noite.
5. **Quatro etapas, quem faz, perguntas.**
6. **A porta desce:** "Pode fechar tranquilo." com a mensagem do WhatsApp já escrita com as horas que a pessoa marcou.

## Como foi feito

- Cena 3D desenhada em código (three.js), sem vídeo e sem crédito do Higgsfield. A calçada é feita com o símbolo da Growlift.
- Sem WebGL, sem JavaScript ou com movimento reduzido, a página vira uma versão em blocos com todo o conteúdo.
- Aparelho lento: a cena reduz a qualidade sozinha.
- Sem cookies, sem rastreadores e sem envio automático.

## Testes (na versão final exportada)

- Navegador: 44 de 44 (computador, celular 390x664, sem JavaScript, sem WebGL, movimento reduzido, teclado, links, copiar, âncoras, rolagem até o fim com o dedo).
- Encaixe dos textos medido em 13 tamanhos de tela, de 360x640 a 1920x1080: nada cortado nem sobreposto.
- vitest 24/24, typecheck, eslint e `next build`: ok.
- Barra do Safari recolhida: só simulada. **Não foi testado em iPhone, Android nem Safari de verdade.**
- Inspetor da skill de design: terminou com **4 reprovações e 6 avisos**, que ficaram assim:
  - *Texto coberto:* é a própria ideia, a porta cobre o que está atrás dela.
  - *Trecho vazio (tablet e celular):* é onde a porta 3D desce no final; o inspetor não enxerga a cena 3D.
  - *Título com mais de duas linhas (celular):* é a frase da marca, usada inteira como cartaz.
  - *Poucas fotos:* o inspetor conta zero, mas as quatro carregam (conferido no navegador).
  - Avisos: 20 tamanhos de letra, textos alinhados em 12 linhas diferentes, nenhum vídeo, textos presos na tela por muito tempo e sobre a cena, e troca de fonte em títulos.

## Fotos

- `clima.webp`: Unsplash (Singapore Stock Photos), licença de uso comercial livre.
- `solar.webp`: imagem gerada por IA que já era do conceito Lumivale.
- Lucas e Antônio: as mesmas fotos do site atual, em preto e branco.

## Pendências antes de publicar

1. Confirmar com o Lucas o número do WhatsApp (5511942279336).
2. Escolher a grafia: "Growlift" (usada aqui) ou "GrowLift" (site atual).
3. Conferir as respostas das perguntas frequentes e os textos das lojas de exemplo.
4. Abrir em iPhone e Android de verdade.
5. Rodar o revisor legal e o de segurança.
