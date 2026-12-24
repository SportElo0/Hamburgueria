# O que foi feito no site novo

Tudo está na pasta `growlift-novo/`. Nada foi publicado nem enviado.

## Os 12 itens combinados

1. **Páginas que já estão no Google** (`/clinicas`, `/restaurantes`, `/imobiliarias`, `/outros`): continuam abrindo. O erro era meu: o site novo mandaria todas para a página inicial, e elas sairiam do Google.
2. **Título e descrição** novos para o Google (ver `textos.md`).
3. **Ficha da empresa para buscadores**: empresa, cinco serviços, dúvidas, textos do blog e caminho das páginas. Só diz o que está escrito na tela.
4. **Leitura sem JavaScript**: a página inicial aparece inteira, com WhatsApp e e-mail no lugar da chave.
5. **Mapa do site**: 48 endereços, com os 7 que já existiam.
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
5. Uma imagem de compartilhamento para cada página nova e cada texto (41).
6. Página de erro útil, com três caminhos, no lugar da página padrão.
7. Ícones para o celular e para o Google, e descrição nas páginas de privacidade e termos.
8. Novidades do blog em RSS e aviso automático ao Bing pronto para o dia de publicar.
9. Conferidor (`confere.py`): acha link quebrado, título repetido, página esquecida e palavra proibida antes de publicar.
10. Textos prontos para o perfil no Google e a lista do dia de publicar.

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

Um texto do blog e uma página de serviço tiraram 100 nas quatro notas, no celular.

## O que foi testado

- 49 páginas em 9 larguras (de 360 a 1920): nenhuma passa da tela.
- Acessibilidade automática nas 49 páginas, em celular e computador: nenhuma falha. A página inicial também foi testada com o formulário e as dúvidas abertos. Ali o testador reclamou da palavra "Ligada" na chave azul; medi à mão e o contraste é 4,88, acima do mínimo de 4,5.
- Teclado, zoom de 200% e 400%, sem JavaScript, movimento reduzido e internet lenta.
- Formulário, calendário, chat e aviso de cookies com o sistema simulado. Nenhum pedido de verdade foi mandado.
- A página inicial foi comparada foto a foto com a de antes: só mudaram o rodapé e o tom do link "Ver mais dúvidas". O anel tem diferenças de compressão que não se veem.
- Revisão legal automática dos textos novos: todos os pontos foram corrigidos, incluindo a orientação para cheiro de gás. Ela não substitui um advogado.

## O que não foi testado

- iPhone de verdade e o navegador Safari.
- Leitor de tela usado por uma pessoa.
- A marcação de verdade, com convite no Google Agenda.
- Como o Google e o ChatGPT vão mostrar as páginas. Isso só dá para ver depois de publicar.

## Escolhas

- **Sem `llms.txt`.** O Google diz que ignora esse arquivo.
- **Sem página para cada cidade.** Páginas quase iguais trocando o nome da cidade vão contra as regras do Google.
- **Sem estrelas nem avaliações na ficha**, porque ainda não há avaliações de clientes para mostrar.
