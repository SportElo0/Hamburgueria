# Página nova da Growlift (ainda não está no ar)

O desenho aprovado tela por tela em 23/12/2026: “Fechado, mas atendendo.”, a peça azul que desce pelas cinco funções, a chave com o formulário e o calendário, Quem somos, Dúvidas e rodapé. **O site no ar continua sendo o `growlift/`.** Só publicar depois do ok do Lucas e do Antônio.

- `pagina.html`: textos e visual. `logica.js`: movimento, formulário e marcação da conversa. `img/`: imagens.
- O formulário curto e o calendário ficam na mesma tela, com um botão só (pedido deles, 23/12/2026). O vídeo antes do calendário está parado a pedido deles (23/12/2026). O lugar dele está no commit 16a41c9, se voltar.
- `python3 monta.py`: gera `pronto/index.html` em demonstração (nada sai da página).
- `python3 monta.py https://growlift-sistema.vercel.app`: gera a versão de verdade (pedido e reunião vão para o sistema da Growlift; ver “Conversa pelo Google Meet” em `comercial/README.md`).

**Falta antes de publicar:** ligar o Google (passo a passo no README do `comercial/`); o chat de verdade no botão “Tirar dúvidas”; as páginas de privacidade e termos (já adaptadas no artefato “Site Growlift”, falta trazer para cá; os termos ainda falam em plano e em diagnóstico pelo WhatsApp em até 2 dias úteis); a fonte Onest guardada no próprio site; contagem de visitas só depois do “Pode”; teste em um iPhone; e os revisores de segurança e legal.
