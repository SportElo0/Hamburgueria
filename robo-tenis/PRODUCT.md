# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Sistema existente: React 18 + Vite 5 em JavaScript (JSX), Supabase (`robo-tenis`, ref `ceuowpzxwaqscupbibcx`, região sa-east-1), Stripe, Vercel (`prj_h4ca2CwXMaepHZjHKE46LYxV54JC`, robo-tenis-reservas.vercel.app). Rotas por hash (`#/entrar`, `#/cadastro`, `#/pagar`, `#/reservas`, `#/painel`, `#/termos`); a rota `/` hoje é a escolha de bloco, dia e horário.
Decisão do cliente (01/12/2026): o código passa a morar nesta pasta (`robo-tenis/`) do repositório SportElo0/Hamburgueria; a landing nova é escrita em TypeScript e o resto do sistema fica em JavaScript, sem mudanças.

## Publicação

Landing no ar em https://robo-de-tenis.vercel.app (Vercel `prj_AKP1pZDBZG6AFbfe1VG88mKZRU98`, pasta `robo-tenis/site`, publicada em 02/12/2026 com autorização do cliente). Botões de reserva levam ao sistema em robo-tenis-reservas.vercel.app.

## Users

- **Principal:** jogadores amadores e intermediários de tênis em São Paulo que querem treinar com regularidade e esbarram em parceiro do mesmo nível, cancelamento em cima da hora e agenda difícil de combinar. Chegam quase sempre pelo celular.
- **Secundário:** donos de academias de tênis de São Paulo interessados em receber o robô.

## Product Purpose

Alugar por hora um robô de tênis com IA (Acemate S10 Pro) dentro de academias parceiras, para o jogador treinar sem depender de outra pessoa. Sucesso: preencher os horários disponíveis dos blocos de fevereiro, março e abril de 2027.

## Positioning

Não é um lançador de bolas parado: o robô anda pela quadra, acompanha a bola e devolve, sustentando ralis como um adversário. Mensagem central do cliente: “O adversário que nunca cancela.”

## Operating Context

- Rodízio: o robô fica duas semanas em cada academia. Blocos planejados para 2027 começando em 15/02, 01/03, 15/03, 29/03, 12/04 e 26/04. No banco hoje há 1 academia e 1 bloco cadastrados; disponibilidade real vem só do Supabase (a única exceção é o calendário planejado de 2027, descrito abaixo, sempre marcado como "a confirmar").
- Reserva de 1 hora = 50 min de jogo + 10 min para recolher bolas, guardar o robô e ligar no carregador.
- R$ 80 por hora (valor vem de `blocos.preco_centavos`). A quadra é paga à parte, direto à academia.
- O robô fica num armário com fechadura digital; a senha chega pelo aplicativo no dia da reserva.
- Cartão salvo. Tolerância de 10 min; depois, R$ 20 a cada 15 min até o robô voltar ao carregador.
- Cancelamento com devolução integral até 2 horas antes.
- Login por código no e-mail; cadastro com CPF e WhatsApp; SMS no futuro.
- Regras confirmadas pelo cliente em 01/12/2026: com previsão de chuva para o horário, o robô não é alugado; o jogador não pode reservar dois horários seguidos. Com chuva, o valor pago vira crédito para outro horário (decisão de 02/12/2026; o sistema ainda não tem crédito automático, então isso é feito pela equipe). O bloqueio de horários seguidos está na função `reservar` do Supabase desde 02/12/2026 (fonte em `supabase/functions/reservar`).
- Para academias (texto do briefing do cliente): sem custo para a academia; equipamento sob responsabilidade da Robô de Tênis; manutenção e atendimento por conta da Robô de Tênis; duas semanas em cada academia. Contato: WhatsApp (11) 99446-3234, informado pelo cliente.
- Calendário planejado de 2027 (briefing do cliente): blocos a partir de 15/02, 01/03, 15/03, 29/03, 12/04 e 26/04. A landing mostra esses períodos como "Academia a confirmar · período planejado" enquanto não houver academia cadastrada no Supabase para a data; disponibilidade real só vem do Supabase.

## Capabilities and Constraints

Fatos do robô aceitos para o conceito (validar com o distribuidor antes de publicar): até 120 km/h de bola; duas câmeras 4K que acompanham a bola; rodas omnidirecionais; IA que ajusta velocidade, efeito e ângulo ao nível do jogador; funciona em saibro, grama e quadra dura.

Não fazer: refazer backend, mexer em pagamento, quebrar rotas existentes. Não inventar especificação (bateria, precisão, sensores), disponibilidade de academia, número de WhatsApp ou política de chuva.

Decisões abertas: política em caso de chuva; número de WhatsApp para academias; autorização de fotos oficiais do robô (distribuidor exclusivo tennisplayer.com.br); validação técnica dos dados com o distribuidor.

## Brand Commitments

- Nome “Robô de Tênis” (provisório; não alterar sem aprovação).
- Estética clara (não escura), editorial, premium, esportiva sem ser infantil; os três pisos (saibro, grama, quadra rápida) como ambientes da página; verde-limão da bolinha como único destaque vivo.
- Português do Brasil, texto direto e concreto, sem promessas exageradas.
- Fontes hospedadas localmente; nada de rastreador sem avaliação (LGPD).

## Evidence on Hand

- Vídeo oficial do fabricante: https://www.youtube.com/watch?v=-1z8RuD4nNA (referência; uso no site depende de autorização).
- Nenhuma foto oficial autorizada do robô ainda. Nenhum depoimento, número de clientes ou resultado. Não fabricar.

## Product Principles

1. Disponibilidade é a promessa: tudo leva a reservar um horário real.
2. Mostrar o robô jogando, não descrever tecnologia.
3. Transparência de preço e regras (quadra à parte, tempo extra, cancelamento) antes do pagamento.
4. Dados reais ou estado vazio honesto, nunca disponibilidade inventada.

## Accessibility & Inclusion

Mobile-first; contraste 4.5:1; alvos de 44px; teclado e foco visíveis; `prefers-reduced-motion` respeitado em todas as animações de rolagem.
