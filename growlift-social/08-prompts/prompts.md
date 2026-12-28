# Prompts

Os prompts que geraram as imagens e o vídeo que estão no site da Growlift, no Higgsfield. Ficam aqui para refazer, variar ou usar de base em peças novas.

As peças do Instagram (stories, carrosséis, capas) **não** saíram de prompt: são montadas em código com as cores e a fonte do site (`_fonte/gerar.mjs`), por isso ficam iguais entre si e não gastam crédito.

## Fundo da capa do site (imagem)

Modelo `gpt_image_2_5`, 16:9. Virou `growlift/img/hero.webp`.

```
Ultra-minimal premium 3D render for a website hero background. Two floating translucent electric-blue glass objects (#0865FE): a long slanted parallelogram bar and a triangle with a triangular cut-out in its centre, leaning together side by side like a stylised letter A, with subtle internal refraction, soft caustics and a thin bright rim light. Seamless deep navy-to-black studio background (#06080d), soft volumetric glow behind the objects, faint reflection on an almost invisible glossy floor. The objects sit in the right third of the frame; the left two thirds are calm, empty dark space for headline text. Very clean, generous negative space, Apple keynote aesthetic, photoreal render. No text, no letters, no logos, no watermark.
```

## Vídeo da capa do site (animação em loop)

Modelo `kling4_0`, imagem para vídeo, 5 s, 1080p. A imagem acima entra como primeiro **e** último quadro, para o vídeo emendar sem corte. Virou `growlift/img/hero.webm` e `hero.mp4`.

```
Seamless looping hero background. The two blue glass objects stay perfectly still in place, same shape, same position. Only the light moves: a soft band of bright light sweeps slowly across the glass from left to right, refractions and caustics shimmer gently inside the glass, the blue glow behind breathes softly, and the reflection on the floor ripples very subtly. Locked-off static camera, no camera movement, no zoom. Calm, minimal, premium. No text, no new objects.
```

## Fotos dos modelos fictícios

Modelo `gpt_image_2_5`. Usadas nos sites conceito Brasa Burger, Varanda Bistrô, Doce Ateliê e Aurora Advocacia.

**Hamburgueria (1:1)**
```
Studio food photograph of a gourmet double smash burger with melted cheddar, crispy bacon and a glossy brioche bun, floating slightly, on a pure deep black background with warm golden rim light and a few flying sesame seeds and crumbs. Centered, dramatic, appetising, sharp detail. No text, no logos, no hands, no plate.
```

**Restaurante (3:2)**
```
Bright airy photograph of a charming small restaurant terrace at lunchtime: wooden tables set with white linen, rattan chairs, lush tropical plants, natural daylight, soft shadows, inviting atmosphere. No people, no text, no signs, no logos. Editorial lifestyle photography.
```

**Confeitaria (4:5)**
```
Elegant two-tier celebration cake with smooth cream frosting, fresh strawberries, raspberries and delicate chocolate shards on top, on a light ceramic cake stand, soft cream background, gentle natural window light. Bakery product photography, clean and refined. No text, no logos, no people.
```

**Escritório de advocacia (16:9)**
```
Interior of a modern, elegant law office at dusk: dark navy walls, tall wooden bookshelves with leather-bound books, a large window with a city view, warm brass lamps, refined and trustworthy atmosphere. No people, no text, no logos, no visible titles on books. Architectural photography, cinematic.
```

## Pedir um conteúdo novo para o Claude

Copiem, troquem o que está entre colchetes e mandem na conversa. O que eu fizer aparece aqui no painel depois da publicação.

```
Cria [um carrossel / 3 stories / um roteiro de Reel] para o Instagram da Growlift sobre [tema].
Público: [ex.: donos de restaurante em São Paulo].
Objetivo: [ex.: pedir o diagnóstico grátis].
Segue o guia visual e o tom de voz de growlift-social/01-identidade. Nada de resultado, cliente ou depoimento inventado.
Quando terminar, manda para a aba Conteúdos do painel.
```

## Regras para prompts novos

- Sempre terminar com "no text, no letters, no logos": a IA escreve errado e inventa marca.
- Nada de pessoa que pareça cliente real, nem rosto de alguém sem autorização.
- Conferir o custo antes de gerar. Imagem simples custa bem menos que imagem em alta qualidade, e vídeo custa mais que as duas.

## Marca em vidro na vertical (stories, outubro de 2026)

Higgsfield, `gpt_image_2_5`, 9:16, 2k, qualidade alta, referência `growlift/img/hero.webp`. Custo: 2,75 créditos. Arquivo: `_fonte/assets/hd/marca-vidro-vertical.png`.

```
Vertical 9:16 version of the reference: the exact same glass logo (a tall slanted parallelogram bar on the left and a hollow triangle on the right, same proportions and angles as the reference, no changes to the shape), made of luminous translucent blue glass (#0865FE) with bright cyan-white edge highlights, standing on a dark glossy water-like floor with a soft blue reflection. The logo sits in the lower half of the frame, centered, large (about 80% of the frame width). Upper half: deep near-black navy (#06080d) with a faint blue atmospheric glow, clean and calm so headline text can be placed there. Cinematic product lighting, ultra sharp, high detail, no text, no letters, no watermark, no extra objects.
```

## Surfista genérico (Reel premium, outubro de 2026)

Higgsfield, `gpt_image_2_5`, 2:3, 2k, qualidade alta. Custo: 2,75 créditos (conferido com `get_cost` antes de gerar). Arquivo: `_fonte/reel-premium/v2/assets/swellclub/foto-generica/surfista-generico.png`.

**Para que serve:** a foto do topo do site que virou o Swell Club é do dono da loja. Esta imagem, de uma pessoa que não existe, de costas e sem rosto, entra no lugar dela só na hora da captura (`anonimizar.mjs`, `swapPhotos`). O site original não muda.

```
Editorial surf action photograph, vertical 2:3. Turquoise-blue ocean on a sunny day, shot from the water with a long telephoto lens. A generic adult surfer, not a real person, seen from behind in three-quarter view with the face turned away and not identifiable, wearing a plain black wetsuit with no logos, launches off the lip of a wave on a bright yellow shortboard. The surfer and board sit right of center and slightly above the middle of the frame. A large burst of white spray and foam fills the lower 40 percent of the image. The top third is calm deep-blue open sea, clean and uncluttered. Natural colours, crisp detail, high shutter speed frozen droplets, no text, no logos, no watermark.
```


## Reel 10, narração (31/10/2026)
- Higgsfield, modelo `elevenlabs_v4`, voz preset "Andre" (`f1e8226e-2248-4d5f-b43c-0a79e9949dbf`), stability 0,35, similarity 0,8. Custo: 1,84 crédito (conferido antes).
- Texto: "Salão cheio, garçom correndo e a mesa esperando pra pedir? Agora o cliente lê o QR Code da mesa e pede pelo celular! Sem baixar aplicativo, sem cadastro, sem nada. O pedido vai direto pra cozinha. O amigo entra com o código da mesa, e tudo cai na mesma conta. O garçom confirma a mesa, atende os chamados, e depois libera a mesa. Pedido na mesa, sem aplicativo. Plano Scale: em breve!"
- 31/10, versão final: uma fala só, corrida (2,07 créditos), com "Quer isso no seu restaurante? Quer entender como funciona? Comenta MESA!" no fim, sem o "libera a mesa". As falas finais anteriores (0,46 e 0,69) foram descartadas.

## Reels 11, 12 e 13, narração (01/11/2026)
- Higgsfield, modelo `elevenlabs_v4`, voz preset "Andre" (`f1e8226e-2248-4d5f-b43c-0a79e9949dbf`), stability 0,35, similarity 0,8, como no Reel 10. Custo conferido antes: 2,07 créditos cada (6,21 no total). O Reel 11 foi refeito depois da revisão legal (texto novo, 1,84 crédito). Textos em `05-reels/roteiros.md`.
- O vídeo é feito em código (HTML + Playwright + ffmpeg, `_fonte/reels/novos/`), sem gerar imagem nem vídeo no Higgsfield. Para refazer: `cd _fonte/reels/novos && node render.mjs 11` (ou 12, 13); `node render.mjs 11 --still 3,9` gera quadros para conferir.


## Reels 17 a 20, série Casa Cheia, narração (05/11/2026)
- Higgsfield, modelo `elevenlabs_v4`, voz preset "Andre" (`f1e8226e-2248-4d5f-b43c-0a79e9949dbf`), stability 0,35, similarity 0,8. Custo conferido antes: 2,07 créditos cada (8,28 no total). Textos em `_fonte/reels/novos/falas.json` e `05-reels/casa-cheia.md`.
- Personagens desenhados em código (`_fonte/reels/novos/elenco.mjs`); nenhuma imagem gerada por IA.
- 05/11: Reel 20 refeito (fechamento completo, com aluguel, salários e contas), nova narração de 2,07 créditos (custo conferido antes). Total da série: 10,35 créditos.

## Reels 21 e 22, narração (09/11/2026)
- Higgsfield, modelo `elevenlabs_v4`, voz preset "Andre" (`f1e8226e-2248-4d5f-b43c-0a79e9949dbf`), stability 0,35, similarity 0,8. Custo conferido antes: 2,07 créditos cada (4,14 no total). Textos em `05-reels/roteiros.md`.
- Vídeo feito em código: Reel 21 com a maquete em Three.js (`_fonte/reels/novos/diorama21.js`), Reel 22 com os renders 3D da Growlift (`public/renders`). Nenhuma imagem ou vídeo gerado no Higgsfield.

## Capa do site: fotos dos 4 ramos (12/11/2026)
- Higgsfield, `gpt_image_2_6`, 4:5, 0,25 crédito cada (1 crédito no total, conferido antes). Viraram `growlift/img/ramo-*.webp` (640×800).
- Estilo comum: foto editorial, noite, luz azul-marinho com um toque quente, sem pessoas, sem texto, sem marcas.
- Clínica: "Cinematic editorial photograph of a modern, clean dental clinic treatment room at night: a white dental chair with its overhead lamp softly lit, glossy surfaces, a monitor glowing, deep navy-blue ambient light with a soft cool-white highlight, shallow depth of field, calm and premium mood. No people, no text, no logos, no brand names."
- Restaurante: "Cinematic editorial food photograph of a juicy gourmet cheeseburger with fries on a dark wooden table in a cozy restaurant at night, warm amber accent light on the food, deep navy-blue shadows in the background with soft bokeh lights, shallow depth of field, premium mood. No people, no text, no logos, no brand names."
- Imobiliária: "Cinematic editorial photograph of a set of house keys with a small house-shaped keychain resting on a wooden table in front of a bright, modern empty apartment living room with large windows at dusk, deep navy-blue evening light outside and a soft warm interior glow, shallow depth of field, premium mood. No people, no text, no logos, no brand names."
- Outro negócio: "Cinematic editorial photograph of a small local business storefront at blue hour: a charming street-level shop with a glowing window display and an open door, neutral generic shop with plants and a simple wooden sign without any lettering, deep navy-blue sky, warm light from inside, shallow depth of field, premium mood. No people, no text, no logos, no brand names."

## Reel 23, narração (14/11/2026)
- Higgsfield, modelo `elevenlabs_v4` (agora com o campo `dialogue`), voz preset "Andre" (`f1e8226e-2248-4d5f-b43c-0a79e9949dbf`), stability 0,35, similarity 0,8. Custo conferido antes: 2,53 créditos (aprovado pelo Antônio). Texto em `05-reels/roteiros.md` e `_fonte/reels/novos/falas.json`.
- Vídeo feito em código (`_fonte/reels/novos/reel23.mjs`), sem imagem ou vídeo gerado no Higgsfield.

## Fotos do carrossel "Teste de 5 minutos" (26/12/2026)

Modelo `nano_banana_3`, 4:5, 2k, 0,75 crédito cada. Ninguém nas fotos é real. Ficam em `_fonte/assets/fotos/25-teste/`; o texto entra por cima em código (`_fonte/carrossel-25.mjs`). Base para repetir o estilo, trocando a cena:

```
Cinematic documentary photograph, night in a Brazilian neighborhood street. An air conditioning technician, Brazilian man around 38, plain navy work shirt with no logo, sits on the open rear of his white work van, tools and a copper pipe coil behind him, looking down at his smartphone, face lit by the phone glow. Warm streetlight, deep blue shadows. He occupies the lower right part of the frame; the upper 45 percent is dark empty space. 35mm lens, natural skin texture, slight film grain, realistic. No text, no logos, no brand marks, no license plate.
```

## Reel 36 "Guerra do 17" (26/12/2026)

Higgsfield, vídeo `magi_2`, 1080p, 9:16, com som, 2,5 créditos por segundo (abertura de 7 s, briga de 9 s, ar quebrando de 8 s). Imagens de apoio a 0,75 crédito cada (casal, controle na mão dele e dela, celular com tela verde). Ninguém é real. Os vídeos originais estão em `_fonte/reels/reel36/`. O que manteve o casal igual em todas as cenas: usar a primeira imagem como referência e repetir a mesma descrição de roupa e de sala em cada pedido.

```
Comedy film scene, locked camera, realistic acting, calm timing. The couple sits on the feather covered floor looking up in shock at the broken air conditioner above the sofa, which sputters, lets out a small puff of smoke and goes completely dead and silent. A beat of silence. They slowly lower their eyes, look at each other, hold it for a moment, then both burst into genuine warm laughter, leaning on each other. Still laughing, the man drops the remote, picks up the smartphone from the floor beside him and starts typing with his thumb while the woman leans in to look at the screen. Nobody speaks. No music, no text on screen.
```

## Carrossel 26 e Reel 37 (27/12/2026)

Fotos do carrossel "Você instala. A IA atende.": `nano_banana_3`, 4:5, 2k, 0,75 crédito cada, mesmo estilo do carrossel 25 (`_fonte/assets/fotos/26-ia-atende/`). Reel "O que o cliente fala": quatro imagens 9:16 (a do ar e a da lavadora em `seedream_5_5`) animadas no `magi_2`, 4 s, 1080p, com som, 10 créditos cada. Ninguém é real. Exemplo:

```
Comedy film scene, locked camera, realistic. The proud man in the yellow shirt smiles at the camera and gives a confident pat on the taped refrigerator. Immediately the refrigerator door falls off with a loud crash onto the floor, a few sparks pop from the loose wires, the small fan drops. The man freezes, still smiling with his thumb up, only his eyes slowly move to the fridge. Nobody speaks. Sound: pat, metal crash, electric crackle, silence. No music, no text on screen.
```

## Carrosséis 27 e 28 (28/12/2026)

Fotos: `nano_banana_3`, 4:5, 2k. Primeiro uma foto-base de cada história; as outras usam a base como referência ("same room, same camera position, same family, same box"), e é isso que mantém a sala e as pessoas iguais. Ninguém é real. Bases:

```
Comedy film still, realistic photograph, 35mm, natural light. A very hot afternoon in a modest, lived-in Brazilian living room: mint-green painted wall, patterned ceramic tile floor, old brown fabric sofa. In the exact center, on the floor, like the main character, stands one big plain brown cardboard box with only 'this side up' arrows and a snowflake. Behind it on the sofa a family melts from the heat, staring at the box. Upper third is calm empty wall. No text, no logos.
```

```
Realistic photograph, locked frontal camera, eye level, 35mm. A simple Brazilian bedroom wall painted deep blue, with a brand-new white split air conditioner mounted high on the wall. Below it, a wooden chest of drawers with a small plant and a lamp. Beside it, an AC technician around 40 in a dark grey polo and a happy woman around 38 with curly hair feeling the cold air. No brand, no text.
```

## Stories de 28 a 31/12/2026

`nano_banana_3`, 9:16, 2k, 0,75 crédito cada. Uma cena forte por serviço, sempre com o terço de cima vazio para a frase; todo texto entra depois, em código (menos o 2026 da agenda). Exemplo (mãos ocupadas):

```
Realistic vertigo-inducing first-person photograph, 24mm wide lens, looking straight down from the top of a tall ladder outside a sunny Brazilian apartment building facade. The technician's own two hands in worn grey work gloves hold a heavy white air-conditioner outdoor unit against its wall bracket. Far below on the sunlit concrete patio, next to an open red toolbox, a smartphone lies face up with its screen brightly lit. No faces, no text, no logos.
```
