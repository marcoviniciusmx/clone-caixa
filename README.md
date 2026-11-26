<h1 align="center">Caixa — Site Cinematográfico</h1>

<p align="center">
  Site cinematográfico de cartões e conta digital da Caixa, já com a nova identidade visual de 2026. Cartões em 3D real reagem à rolagem do usuário: giram no hero, pousam nas colunas, se abrem em leque, caem brilhando ao lado da linha do tempo e voltam no CTA final. Acompanha um pipeline que grava o site quadro a quadro e monta o vídeo de divulgação para o Reels.
</p>

<p align="center">
  <a href="#-sobre-o-projeto">Sobre o projeto</a>&nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#-funcionalidades">Funcionalidades</a>&nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#-tecnologias">Tecnologias</a>&nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#-ias-utilizadas">IAs utilizadas</a>&nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#-como-executar">Como executar</a>&nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#-vídeo-de-divulgação">Vídeo</a>&nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#-decisões-técnicas">Decisões técnicas</a>&nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#-bugs-encontrados-no-caminho">Bugs encontrados</a>
</p>

<br>

<p align="center">
  <img alt="Caixa — hero do site com os cartões 3D" src="docs/preview.png" width="100%">
</p>

---

## 🏠 Sobre o projeto

Projeto autoral de portfólio: um site para a **Caixa** com foco em
cartões e conta digital, pensado para ser bonito o suficiente para
virar vídeo. A página é uma narrativa de rolagem — do hero claro,
com uma pilha de cartões girando, até a virada para o azul-marinho,
onde os cartões se abrem num leque que vai do azul ao laranja da
marca.

O site usa a **nova identidade visual da Caixa (lançada em
09/11/2026)**: logotipo em caixa-baixa, azul elétrico `#0033FF`,
laranja `#FF8916`, o "X" dividido em quatro partes e a linguagem de
triângulos diagonais. O logotipo foi vetorizado a partir de uma
imagem de referência, e toda a arte dos cartões é desenhada por
código — nenhuma imagem dos cartões é carregada.

O foco foi tratar o movimento como parte da narrativa, não como
decoração: a posição de cada cartão é uma função direta da rolagem
(nunca avança sozinha), e eles acompanham o conteúdo sempre que há
texto por perto, sem nunca "parar" em cima de um parágrafo.

<p align="center">
  <img alt="Seções: escolha do cartão, leque, jornada e CTA final" src="docs/secoes.jpg" width="100%">
</p>

---

## 🧰 Funcionalidades

**Cartões 3D guiados pela rolagem**
- Pilha de três cartões (Grafite, Azul Caixa e Navy) no hero, com
  entrada girando e leve reação ao mouse
- Na seção "Escolha o cartão", cada cartão gira e pousa exatamente na
  sua coluna, acompanhando o texto enquanto a seção está na tela
- Seção fixa (sticky) em que os cartões se abrem num leque do azul ao
  laranja, enquanto os chips "Débito, Crédito, Pix, Poupança" acendem
- Na "Jornada", o cartão azul cai ao lado da linha do tempo com um
  rastro de cartões e passa pela luz laranja — o "cartão que brilha"
- No CTA final ("Vem realizar."), o cartão sobe por baixo e pousa
  dentro da caixa azul

**Seções**
- Hero claro com título revelado palavra por palavra e triângulos da
  marca ao fundo
- Virada para o modo escuro com borda arredondada e facetas
  triangulares sutis
- Faixa de produtos em loop (Pix, Poupança, FGTS, Habitação...)
- App em mockup de celular com cards de vidro flutuando em parallax
- Linha do tempo "Do primeiro passo à casa própria", preenchida pela
  rolagem
- Números com contadores animados (apenas dados verificáveis:
  fundação em 1861, banco 100% público, Pix 24h)
- Dicas de segurança em cards de vidro
- Rodapé com créditos

**Geral**
- Totalmente responsivo (360 px até ultra-wide): no celular o cartão
  do hero sobe para o topo e as colunas viram lista
- `prefers-reduced-motion` respeitado (sem rolagem suave nem
  animações de entrada)
- Fallback sem WebGL: os cartões viram gradientes em CSS nos mesmos
  lugares
- Menu mobile acessível (`aria-expanded`, foco visível, navegação por
  teclado)
- Página 100% estática, sem backend, sem chaves e com `noindex`

**Vídeo de divulgação**
- Modo de gravação (`?capture`) que deixa a rolagem ser controlada de
  fora, quadro a quadro
- Composição vertical 1080×1920 a 60 fps com câmera, comentário,
  glitch no drop, moldura do site e tela final
- Efeitos sonoros sintetizados do zero (sem direitos autorais)

---

## 💻 Tecnologias

**Site**
- **Vite** — dev server e build
- **Three.js** — cena 3D dos cartões (`MeshPhysicalMaterial` com
  clearcoat, `RoomEnvironment` para os reflexos, luzes de recorte
  laranja e azul na zona escura)
- **GSAP** + **ScrollTrigger** — reveals, contadores, linha do tempo,
  parallax e troca de tema do menu
- **Lenis** — rolagem suave
- **Outfit** (via Fontsource) — tipografia geométrica
- HTML, CSS (variáveis, grid, `sticky`, `backdrop-filter`) e
  JavaScript com ES modules

**Ferramentas**
- **Playwright** (`playwright-core` + Microsoft Edge) — screenshots de
  validação em várias larguras e gravação quadro a quadro com relógio
  virtual
- **ffmpeg** — codificação do vídeo, análise de áudio e síntese dos
  efeitos sonoros
- **Python** (Pillow, NumPy, potrace) — extração das cores da marca e
  vetorização do logotipo

---

## 🤖 IAs utilizadas

- **Claude Code**: usado como par de desenvolvimento durante todo o
  projeto. Analisou o vídeo de referência (cortes, áudio e as seções
  do site mostrado), propôs a direção criativa, implementou o site
  (cena Three.js, texturas dos cartões em canvas, coreografia de
  rolagem, migração para a identidade 2026 e vetorização do logo) e
  montou todo o pipeline do vídeo: a gravação quadro a quadro, a
  composição, o glitch e os efeitos sonoros — incluindo medir por FFT
  o som de notificação da referência para reproduzi-lo. A validação
  visual foi feita com screenshots headless a cada mudança.
- Eu conduzi a direção: escolhi as referências, gravei o vídeo da
  reação, apontei bugs a partir de prints do site e pedi os ajustes
  finos (trazer de volta a queda brilhante na jornada, tirar os zooms
  do vídeo, trocar o som da notificação, posicionar o comentário
  acima da cabeça).

---

## 👷 Estrutura do projeto

```
index.html          # todas as seções; os .slot marcam onde os cartões 3D pousam
public/brand/       # logotipo 2026 vetorizado (SVG)
src/
  main.js           # Lenis, GSAP/ScrollTrigger, reveals, contadores, menu e modo de gravação
  scene.js          # cena Three.js: 9 cartões, luzes e interpolação pela rolagem
  cards.js          # texturas dos cartões desenhadas em canvas (Grafite, Azul, Navy e rastro)
  layout.js         # coreografia: âncoras de rolagem → pose de cada cartão, lidas do DOM
  brand.js          # paths do logotipo (gerado por tools/inject_logo.mjs)
  style.css         # tokens de design, seções e responsividade
tools/
  logo_trace.py     # vetoriza o logotipo a partir da imagem de referência (potrace)
  inject_logo.mjs   # injeta o logotipo no index.html e em src/brand.js
  shot.mjs, at.mjs  # screenshots em várias larguras/posições (validação visual)
  debug.mjs         # imprime as âncoras da coreografia
  render_html.mjs   # renderiza um HTML avulso (ex.: teste do logo)
  capture.mjs       # grava o site quadro a quadro (relógio virtual, 60 fps)
  render_comp.mjs   # renderiza a composição do Reels quadro a quadro
  sfx.sh            # efeitos sonoros sintetizados e mixagem
  make_reel.sh      # render + áudio + MP4 final
video/comp/         # composição do Reels (1080x1920): câmera, comentário, glitch, moldura
references/         # identidade 2026, referências e prints de validação
docs/               # imagens deste README
PROJETO.md          # notas do projeto e pendências
```

---

## 🔰 Como executar

### Pré-requisitos
- Node.js 20+

### Clonar o repositório
```bash
git clone https://github.com/marcoviniciusmx/clone-caixa.git
cd clone-caixa
```

### Instalar e rodar
```bash
npm install
npm run dev
```
Aplicação disponível em `http://localhost:5173`.

### Build de produção
```bash
npm run build
npm run preview
```

---

## 🎬 Vídeo de divulgação

O Reels segue o formato "a marca comentou pedindo um site novo":

| Tempo | Cena |
|---|---|
| 0 – 9,75 s | Câmera com o comentário acima da cabeça e o "ting" de notificação |
| 9,75 s | **Drop**: o cartão cobre a lente, o azul vira o fundo e entra o glitch |
| 9,75 – 29,25 s | Moldura do navegador sobre o azul Caixa com o site rolando |
| 29,25 – 32,65 s | Tela final com nome, função e @ |

Para gerar de novo é preciso ter também **ffmpeg** e o **Microsoft
Edge** instalados. O vídeo da câmera não é versionado — coloque o seu
em `references/videos/video-caixa.mp4`.

```bash
# 1. grava o site a partir do build de produção (imune a recarregamentos)
npm run build
npx vite preview --host 127.0.0.1 --port 4173
node tools/capture.mjs video/site-frames --gpu --url http://127.0.0.1:4173/

# 2. extrai os quadros da câmera a 60 fps
mkdir -p video/cam-frames
ffmpeg -i references/videos/video-caixa.mp4 -vf fps=60 -q:v 2 video/cam-frames/c_%05d.jpg

# 3. com o dev server rodando (npm run dev), renderiza e exporta o MP4
bash tools/make_reel.sh
```

O resultado sai em `video/reels-caixa-marcovinicius.mp4` (com efeitos
sonoros) e `video/reels-caixa-sem-audio.mp4`. A música em alta entra
direto no Instagram, com a batida forte alinhada ao drop em 9,75 s.

---

## 🏗️ Decisões técnicas

- **Cartões desenhados por código, não imagens nem vídeo gerado**:
  chip, aproximação, X da marca e logotipo são desenhados num
  `<canvas>` e viram textura no Three.js. Fica nítido em qualquer
  resolução, pesa pouco e não depende de serviço pago de IA.
- **O DOM guia a cena 3D**: cada lugar onde um cartão pousa é um
  `.slot` vazio no HTML. O `layout.js` lê a posição desses slots e
  converte em poses da cena; mudou o CSS (inclusive no mobile), a
  coreografia se ajusta sozinha.
- **Âncoras de rolagem com trechos "grudados"**: a coreografia é uma
  lista de âncoras (posição de rolagem → pose de cada cartão). Entre
  âncoras a interpolação é suave, mas nos trechos marcados com `lin`
  ela é linear — os cartões andam junto com o conteúdo e nunca ficam
  parados sobre um texto.
- **Troca instantânea fora da tela**: quando um cartão sai por cima e
  precisa reaparecer por baixo, ele é teletransportado enquanto está
  fora do quadro (âncora `cut` + snap quando a pose atual e a de
  destino estão ambas fora da tela), em vez de atravessar a página.
- **Canvas entre os fundos e os textos**: o canvas 3D fica fixo com
  `z-index: 1`; os fundos das seções ficam abaixo dele e o conteúdo
  (`.container`, `z-index: 2`) acima. Por isso a caixa azul do CTA
  usa um `::before` sem `z-index` como fundo.
- **Logotipo vetorizado da referência**: em vez de usar uma imagem, o
  `logo_trace.py` separa os pixels azuis e laranjas, vetoriza cada
  cor com potrace e gera um SVG recolorível (`currentColor`), usado no
  menu, no rodapé, no celular e na própria textura dos cartões.
- **Gravação com relógio virtual**: o `capture.mjs` usa o relógio
  falso do Playwright para avançar exatamente 1/60 s por quadro, e
  avança também as animações CSS pela Web Animations API. O vídeo sai
  perfeitamente liso, independente da velocidade da máquina.
- **Som de notificação medido, não copiado**: em vez de recortar o
  áudio da referência (que traria a música junto), a frequência, os
  harmônicos e o decaimento foram medidos por FFT e o "ting" foi
  sintetizado com os mesmos parâmetros.

---

## 🐛 Bugs encontrados no caminho

Documentando porque fazem parte do processo, não só o resultado final:

- **Cartões parados em cima do texto** — depois da parada na seção de
  cartões, a interpolação suave começava com velocidade zero, então os
  cartões ficavam quase imóveis enquanto o texto subia por baixo
  deles. Resolvido com trechos lineares que acompanham o conteúdo
  antes do voo até o leque.
- **Cartão do CTA invisível** — ele estava lá, mas atrás da caixa
  azul: o fundo da caixa pertencia a um elemento com `z-index: 2`,
  acima do canvas. Resolvido movendo o fundo para um `::before` sem
  `z-index`.
- **Cartões atravessando a seção do app** — a interpolação entre uma
  pose "fora da tela por cima" e outra "fora da tela por baixo"
  passava pelo meio da tela. Resolvido com teletransporte fora do
  quadro e estacionando os cartões invisíveis acima da tela.
- **Logotipo vetorizado invertido** — o potrace contornou o fundo em
  vez das letras. Resolvido invertendo a máscara antes de vetorizar.
- **Gravação interrompida no meio** — o Vite recarrega todas as
  páginas abertas quando um `.html` muda; editar a composição do vídeo
  recarregou a página que estava sendo gravada. Resolvido gravando a
  partir do build de produção (`vite preview`).
- **Rastro do leque ficando roxo** — misturar azul e laranja em RGB
  passa por roxo e rosa, fora da marca. Resolvido com uma rampa de
  cores azul → azul-claro → pêssego → laranja.
- **Tela final quebrando linha** — "DESENVOLVEDOR WEB" em 104 px não
  cabia em 1080 px. Resolvido com fonte menor e `white-space: nowrap`.
