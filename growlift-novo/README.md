# Página nova da Growlift (ainda não está no ar)

O desenho aprovado tela por tela em 23/12/2026: “Fechado, mas atendendo.”, a peça azul que desce pelas cinco funções, a chave com o formulário e o calendário, Quem somos, Dúvidas e rodapé. **O site no ar continua sendo o `growlift/`.** Só publicar depois do ok do Lucas e do Antônio.

- `pagina.html`: textos e visual. `logica.js`: movimento, formulário, marcação da conversa, chat e aviso de cookies. `img/`: imagens da página.
- `publico/`: o que vai junto sem mudar (privacidade, termos, fonte Onest com a licença, imagem do link, `vercel.json` com a proteção e os redirecionamentos, `whatsapp.html` para links antigos).
- O formulário curto e o calendário ficam na mesma tela, com um botão só (pedido deles, 23/12/2026). O vídeo antes do calendário está parado a pedido deles (23/12/2026). O lugar dele está no commit 16a41c9, se voltar.
- O chat ("Tirar dúvidas") é o `chat.js` do sistema, carregado só no primeiro toque; se não abrir, aparece o WhatsApp. A contagem de visitas só carrega depois do "Pode".
- `python3 monta.py`: gera `pronto/` em demonstração (nada sai da página).
- `python3 monta.py https://growlift-sistema.vercel.app`: gera a versão de verdade (pedido, reunião e chat no sistema da Growlift; ver “Conversa pelo Google Meet” em `comercial/README.md`).

**Para publicar:** a pasta `pronto/` inteira entra no lugar da pasta `growlift/`. Os endereços antigos (`/clinicas`, `/diagnostico.html`, `/en/...`) passam a abrir a página nova; o redirecionamento é temporário, para dar para voltar atrás. Guardar antes a versão que está no ar (branch `growlift-no-ar`).

**Falta antes de publicar:** o ok do Lucas e do Antônio; a marcação de teste com convite de verdade; trocar os textos do chat no painel (`textos-do-chat.md`); e um teste em um iPhone de verdade.
