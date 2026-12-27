# Dia de publicar

Só começa depois do ok do Lucas e do Antônio.

## Antes

- [x] Textos das páginas novas e do blog aprovados (24/12/2026).
- [x] Marcação de teste de verdade: o convite chega no e-mail e na agenda (24/12).
- [ ] Textos do chat trocados no painel (`textos-do-chat.md`).
- [ ] Site testado em um iPhone de verdade.
- [ ] `NO_AR` em `monta.py` com a data do dia, e `python3 monta.py https://growlift-sistema.vercel.app` e `python3 confere.py` rodados de novo.
- [x] Revisões de segurança e legal rodadas em 24/12. O que elas pediram para corrigir antes de publicar foi corrigido.
- [ ] Depois: baixar o limite de reuniões marcadas por pessoa no sistema (`comercial/src/server/reunioes.ts`), para um robô não lotar a agenda.
- [ ] Cópia do site atual guardada (branch `growlift-no-ar`).

## Publicar

- [x] A pasta `pronto/` entra no lugar da pasta `growlift/` (com o Claude, pela skill `/publicar`).

## Logo depois (10 minutos)

- [ ] Abrir no celular: página inicial, um texto do blog, `/servicos`, `/clinicas`.
- [ ] Fazer um pedido de diagnóstico de verdade e ver se chegou.
- [ ] Mandar o link no WhatsApp para você mesmo e ver se a imagem aparece.

## Avisar os buscadores (20 minutos, quem tem a senha)

- [x] **Google Search Console** (search.google.com/search-console): em Sitemaps, enviar `sitemap.xml`.
- [ ] Ainda lá, em Inspeção de URL, pedir indexação de: `/`, `/servicos`, `/ar-condicionado`, `/assistencia-tecnica`, `/ferramentas`, `/blog`.
- [ ] **Bing Webmaster Tools** (bing.com/webmasters): enviar o mesmo `sitemap.xml`. O site foi verificado em 24/12; falta confirmar o envio do mapa.
- [x] Rodar `python3 avisa-buscadores.py --enviar`, que avisa o Bing e outros buscadores das páginas novas. O Google não participa desse aviso.

## Na semana

- [ ] Perfil no Google com os textos de `perfil-do-google.md`.
- [ ] Outros cadastros, na ordem de `cadastros.md`.
- [ ] Mandar `/ferramentas` para três conhecidos do ramo e perguntar o que faltou.
- [ ] Link do site no Instagram.
- [ ] Um texto do blog por semana no Instagram ou no perfil do Google.
- [ ] Primeira medição (`medicao.md`).

## Se der errado

O site anterior volta em poucos minutos pela Vercel (Deployments, versão anterior, Promote).
