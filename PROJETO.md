# CAIXA — site cinematográfico

## Rodar
- `npm run dev` → http://127.0.0.1:5173
- `npm run build` → pasta `dist/`
- Screenshots: `node tools/shot.mjs 1440 900 pasta 0 0.1 0.2` (Edge + playwright-core)

## Estrutura
- `index.html`: todas as seções; os `.slot` marcam onde os cartões 3D pousam
- `src/scene.js`: cena Three.js (9 cartões, luz, interpolação por rolagem)
- `src/cards.js`: texturas dos cartões desenhadas em canvas (Grafite, Azul, Navy, rastro azul→laranja)
- `src/layout.js`: coreografia (âncoras de rolagem → pose de cada cartão), lida a partir dos slots no DOM
- `src/main.js`: Lenis, GSAP/ScrollTrigger, reveals, contadores, menu

## Jornada
Hero claro (pilha de 3 cartões) → cartões giram e pousam nas 3 colunas → virada navy, seção fixa com leque azul→laranja → ticker → app no celular → jornada (timeline) → números (1861 / 100% / 24h) → segurança → CTA com o cartão voltando → rodapé com crédito @marcoviniciusmx.

## Identidade
Marca Caixa 2026 (lançada em 09/11/2026): logotipo minúsculo vetorizado de `references/pictures/nova-identidade-2026/destaque-times.webp`
(`tools/logo_trace.py` → `public/brand/caixa-logo.svg` → `tools/inject_logo.mjs` injeta no HTML e em `src/brand.js`).
Azul #0033FF, laranja #FF8916, navy #040B3A, X em 4 partes, triângulos diagonais.

## Vídeo (Reels)
- `tools/capture.mjs`: grava o site quadro a quadro (relógio virtual, 60 fps, 1.5x). Use `--url http://127.0.0.1:4173/` com `npx vite preview` para não sofrer recarregamentos do dev server.
- `video/comp/`: composição 1080x1920 (câmera + comentário, glitch no drop em 9,75 s, moldura do site, tela final).
- `tools/sfx.sh`: efeitos sonoros sintetizados; `tools/make_reel.sh`: render + mix + MP4.
- Drop (corte para o site) em **9,75 s**: alinhe a batida da música no Instagram nesse ponto.

## Pendências
- Links "Conhecer" e CTAs apontam para caixa.gov.br (genérico)
- Sem WhatsApp/formulário (não há número/backend)
- Bundle JS ~200 KB gzip (Three.js); dá para separar a cena em import dinâmico se precisar
- Visual verificado em 390, 768 e 1440 px via screenshots headless; falta teste em aparelho real
