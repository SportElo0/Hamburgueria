# O que foi feito no site novo

Tudo está na pasta `growlift-novo/`. Nada foi publicado nem enviado.

## Os 12 itens combinados

1. **Páginas que já estão no Google** (`/clinicas`, `/restaurantes`, `/imobiliarias`, `/outros`): continuam abrindo. O erro era meu: o site novo mandaria todas para a página inicial, e elas sairiam do Google.
2. **Título e descrição** novos para o Google (ver `textos.md`).
3. **Ficha da empresa para buscadores**: empresa, cinco serviços, dúvidas, textos do blog e caminho das páginas. Só diz o que está escrito na tela.
4. **Leitura sem JavaScript**: a página inicial aparece inteira, com WhatsApp e e-mail no lugar da chave.
5. **Mapa do site**: 54 endereços, com os 7 que já existiam.
6. **Velocidade**: a imagem do anel caiu de 189 KB para 80 KB sem mudar o visual, a fonte entrou na página e as imagens ficam guardadas no aparelho.
7. **Acessibilidade**: atalho de teclado para pular ao conteúdo, seções com nome e um azul um pouco mais escuro no link "Ver mais dúvidas".
8. **Testes** (abaixo).
9. a 12. **Documentos** desta pasta.

E os **30 textos do blog**.

## As 10 coisas a mais

1. Cinco páginas de serviço, uma para cada, e uma que reúne todas (`/servicos`).
2. Duas páginas do nicho: `/ar-condicionado` e `/assistencia-tecnica`.
3. Página `/sobre`, com os dados oficiais da empresa em um lugar só.
4. `/glossario`, com os termos explicados em poucas palavras.
5. Uma imagem de compartilhamento para cada página nova e cada texto (47).
6. Página de erro útil, com três caminhos, no lugar da página padrão.
7. Ícones para o celular e para o Google, e descrição nas páginas de privacidade e termos.
8. Novidades do blog em RSS e aviso automático ao Bing pronto para o dia de publicar.
9. Conferidor (`confere.py`): acha link quebrado, título repetido, página esquecida e palavra proibida antes de publicar.
10. Textos prontos para o perfil no Google e a lista do dia de publicar.

## Mais 10 coisas (segunda rodada)

1. **Mensagens prontas** (`/ferramentas/mensagens-prontas`): nove situações. A pessoa preenche e copia.
2. **Orçamento para o WhatsApp** (`/ferramentas/orcamento-pelo-whatsapp`): soma, monta o texto e avisa o que falta.
3. **Link e QR Code** (`/ferramentas/link-e-qr-code`) do WhatsApp e da avaliação, com imagem para baixar.
4. **Conta dos pedidos perdidos** (`/ferramentas/pedidos-perdidos`), só com os números de quem usa.
5. **Teste do perfil no Google** (`/ferramentas/teste-do-perfil-no-google`), em doze pontos e com a ordem do que arrumar.
6. **79 links no meio dos 30 textos.** Antes os textos só tinham links no fim. Isso ajuda o Google a entender o que se liga com o quê, e ajuda quem lê.
7. **Botão "Copiar"** em cada mensagem pronta do blog, já com o negrito do WhatsApp.
8. **Teste no motor do Safari.** Achou um defeito que o Chrome não mostrava, a data fora do lugar no orçamento. Corrigido.
9. **Estudo de quem aparece hoje** em 16 buscas (`quem-aparece-hoje.md`) e cinco títulos ajustados por causa dele.
10. **Cadastros gratuitos** com textos prontos e cinco postagens (`cadastros.md`).

As ferramentas funcionam no aparelho de quem usa. Nada do que a pessoa digita vem para a Growlift.

## Rodada do Bing e das respostas de IA (24/12/2026, com o site no ar)

O painel do Bing (AI Performance) mostra quantas vezes o Copilot e parceiros citaram o site. Começou em zero. O que mudou no site:

1. **Quem faz, escrito na página.** Quatro das cinco páginas de serviço não diziam "Growlift" no texto. Agora as cinco e as duas de ramo dizem quem é, onde fica e quem atende.
2. **Três textos de quem está perto de contratar:** quanto custa, contratar ou montar sozinho, e como escolher para ar-condicionado. Sem o preço da Growlift. O único preço é o da Meta, com data e fonte.
3. **Seis tabelas novas:** quatro nos textos novos e duas nos que já comparavam opções.

**Para conferir a cada trimestre** (a Meta pode mudar a tabela em 1º de janeiro, abril, julho e outubro): os valores de `blog/quanto-custa-atendente-de-ia-no-whatsapp.md` e a linha de preço da tabela de `blog/whatsapp-business-ou-api-oficial.md`. Mudou? Trocar o número e pôr `mudou: AAAA-MM-DD` no começo do arquivo.

## Medidas da página inicial

Medidas neste computador de teste, com o Lighthouse. No ar os números podem mudar.

| | Antes | Agora |
| --- | --- | --- |
| Celular: desempenho | 95 | 98 a 99 |
| Celular: imagem principal aparece em | 2,8 s | 2,1 s |
| Celular: peso da página | 429 KB | 324 KB |
| Acessibilidade | 95 | 100 |
| SEO | 100 | 100 |
| Computador: desempenho | 100 | 100 |

Um texto do blog, uma página de serviço e duas ferramentas tiraram 100 em todas as notas, no celular.

## O que foi testado

- 55 páginas em 9 larguras (de 360 a 1920): nenhuma passa da tela.
- Acessibilidade automática nas 55 páginas, em celular e computador: nenhuma falha. A página inicial também foi testada com o formulário e as dúvidas abertos. Ali o testador reclamou da palavra "Ligada" na chave azul; medi à mão e o contraste é 4,88, acima do mínimo de 4,5.
- Teclado, zoom de 200% e 400%, sem JavaScript, movimento reduzido e internet lenta.
- Formulário, calendário, chat e aviso de cookies com o sistema simulado. Nenhum pedido de verdade foi mandado.
- As cinco ferramentas: 100 verificações em celular e computador (contas, datas, valores com ponto e vírgula, texto copiado). O QR Code foi lido de volta por um leitor.
- O mesmo site no motor do Safari (WebKit), em tela de celular e de computador: todas as páginas, a chave, o formulário e as ferramentas.
- A página inicial foi comparada foto a foto com a de antes: só mudaram o rodapé e o tom do link "Ver mais dúvidas". O anel tem diferenças de compressão que não se veem.
- Revisão legal automática das páginas e dos 30 textos: todos os pontos foram corrigidos, incluindo a orientação para cheiro de gás. As ferramentas, as quatro páginas antigas e a privacidade passaram por ela no mesmo dia. Ela não substitui um advogado.

## O que não foi testado

- Um iPhone de verdade. O motor do Safari foi testado no computador, que é parecido, mas não é igual.
- Leitor de tela usado por uma pessoa.
- A marcação de verdade, com convite no Google Agenda.
- Como o Google e o ChatGPT vão mostrar as páginas. Isso só dá para ver depois de publicar.

## Escolhas

- **Sem `llms.txt`.** O Google diz que ignora esse arquivo.
- **Sem página para cada cidade.** Páginas quase iguais trocando o nome da cidade vão contra as regras do Google.
- **Sem estrelas nem avaliações na ficha**, porque ainda não há avaliações de clientes para mostrar.

## Ligações da página inicial (24/12/2026)

- A página inicial não tinha link para nenhum dos cinco serviços, nem para assistência técnica, Sobre ou Ferramentas. Agora cada uma das cinco partes tem um link discreto (`.leia-mais`) e o rodapé leva às páginas dos dois ramos do foco.
- O rodapé da inicial e das quatro páginas por ramo antigas diz o que a Growlift é, com a mesma frase de `/sobre` e dos dados estruturados. Se a frase mudar, mudar nos três lugares.
- Os dados da empresa ganharam o campo `image` (`img/og.jpg`).
