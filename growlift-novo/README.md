# Página nova da Growlift (ainda não está no ar)

O desenho aprovado tela por tela em 23/12/2026: “Fechado, mas atendendo.”, a peça azul que desce pelas cinco funções, a chave com o formulário e o calendário, Quem somos, Dúvidas e rodapé. **O site no ar continua sendo o `growlift/`.** Só publicar depois do ok do Lucas e do Antônio.

- `pagina.html`: textos e visual. `logica.js`: movimento, formulário, marcação da conversa, chat e aviso de cookies. `img/`: imagens da página.
- `publico/`: o que vai junto sem mudar (privacidade, termos, fonte Onest com a licença, imagem do link, `vercel.json` com a proteção e os redirecionamentos, `whatsapp.html` para links antigos).
- O formulário curto e o calendário ficam na mesma tela, com um botão só (pedido deles, 23/12/2026). O vídeo antes do calendário está parado a pedido deles (23/12/2026). O lugar dele está no commit 16a41c9, se voltar.
- O chat ("Tirar dúvidas") é o `chat.js` do sistema, carregado só no primeiro toque; se não abrir, aparece o WhatsApp. A contagem de visitas só carrega depois do "Pode".
- `blog/*.md` e `paginas/*.md`: textos do blog, dos serviços, dos dois ramos, das ferramentas, sobre e glossário. As primeiras linhas têm título, título do Google (até 60 letras), descrição (até 160) e resumo; depois de `---` vem o texto. `conteudo.py` transforma em página. Texto novo no blog é só criar outro arquivo; o mapa do site, a lista e o RSS se atualizam sozinhos. Para uma data própria, use `data: 2027-01-15` (e `mudou:` quando revisar).
- **Ferramentas grátis** (`/ferramentas`): textos em `paginas/ferramenta-*.md`, telas em `ferramentas.py`, contas em `publico/ferramentas.js`, mensagens e pontos do teste em `apps/*.json`. Tudo funciona no aparelho da pessoa; nada é enviado nem guardado. `publico/qr.js` é a biblioteca qrcode-generator (licença MIT). `publico/copiar.js` é o botão "Copiar" dos modelos do blog.
- `ramos/`: as quatro páginas que já estão no Google, com o texto de novembro (ainda falam em plano; a troca sugerida está em `entrega/paginas-antigas.md`).
- `capas/`: imagens de compartilhamento. Mudou um título? `NODE_PATH=$(npm root -g) node capas.cjs`.
- `NO_AR`, no começo do `monta.py`, é a data do blog e do mapa do site: trocar pelo dia da publicação.
- `python3 confere.py`: depois de montar, procura link quebrado, título repetido, página fora do mapa do site e palavra proibida.
- `entrega/`: documentos para o Lucas e o Antônio. Comece por `ABRIR-PRIMEIRO.md`. Mudou um texto? `python3 leitura.py entrega/para-ler-no-celular.html` refaz o arquivo de leitura. `avisa-buscadores.py` só roda depois de publicar.
- `python3 monta.py`: gera `pronto/` em demonstração (nada sai da página).
- `python3 monta.py https://growlift-sistema.vercel.app`: gera a versão de verdade (pedido, reunião e chat no sistema da Growlift; ver “Conversa pelo Google Meet” em `comercial/README.md`).

**Para publicar:** a pasta `pronto/` inteira entra no lugar da pasta `growlift/`; o passo a passo está em `entrega/dia-de-publicar.md`. `/clinicas`, `/restaurantes`, `/imobiliarias` e `/outros` continuam existindo. `/diagnostico.html` e `/en/...` abrem a página nova com redirecionamento temporário, para dar para voltar atrás. Guardar antes a versão que está no ar (branch `growlift-no-ar`).

**Falta antes de publicar:** o ok do Lucas e do Antônio, também para os textos novos; a marcação de teste com convite de verdade; trocar os textos do chat no painel (`textos-do-chat.md`); um teste em um iPhone de verdade; e a revisão legal e de segurança das cinco ferramentas.
