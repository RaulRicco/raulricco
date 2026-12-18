# Retrato "herói" do hero — prompt Nano Banana

Referência de estilo: retrato do hero de jorgewebpro.com (centralizado, rim light, fundo escuro).
Paleta PRUMO: base #0F1A2B · apoio #E4E9F0 · acento #2FBF7A (o acento fica só nos botões, NUNCA na foto).

## Entradas (Higgsfield → Nano Banana Pro, 16:9, 2k)
Referências de rosto (mídias já no Higgsfield):
- 29182848-cf9a-4c7d-9b3c-f71b004d68bf (camiseta branca, fundo escuro): principal
- 6ce66309-07fb-4913-952e-adaac4193994 (camiseta amarela): segunda referência de rosto

## Prompt
Cinematic heroic portrait of the man in the reference photos. Keep his face, beard,
hairstyle and skin tone exactly the same; do not idealize or change his identity.
Centered, symmetrical framing from mid-chest up, facing the camera, chin slightly raised,
calm and confident expression, mouth closed, subtle determination: a modern hero, not a superhero.
Wearing a black high-collar technical jacket, minimalist, no logos.
Background: solid deep navy blue #0F1A2B, perfectly flat and clean at the edges.
Lighting: strong cool ice-blue rim light from behind outlining hair and shoulders, a soft
pale blue glow haloing behind his head and shoulders that fades into the navy, low-key
key light on the face, dramatic and high contrast, slight haze. Shot on 85mm, f/2,
sharp focus on the eyes, photorealistic, editorial, cinematic color grade in navy and ice tones.
No green, no orange, no warm colors, no text, no props, no sunglasses.
Leave generous empty navy space left and right of the subject for headline text.

## Depois de gerar
1. Salvar como `img/raul-heroi.jpg` (e se possível exportar uma versão .webp).
2. Em `index.html`, tirar a classe `is-temp` da `<img class="hero-portrait is-temp">` e ajustar
   `width`/`height` para as dimensões reais.
3. Se a imagem vier em 16:9, trocar em `css/home.css` `.hero-portrait` para
   `width: 100%; height: 100%; aspect-ratio: auto; object-fit: cover; object-position: 50% 30%`.
