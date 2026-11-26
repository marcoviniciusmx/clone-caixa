#!/usr/bin/env bash
# Monta o Reels final: renderiza a composição (quadro a quadro), mixa os efeitos e exporta MP4.
# Pré-requisitos: dev server em 127.0.0.1:5173 (npm run dev), video/site-frames e video/cam-frames prontos.
# uso: bash tools/make_reel.sh
set -e
cd "$(dirname "$0")/.."
rm -rf video/comp-frames
node tools/render_comp.mjs video/comp-frames
[ -f video/audio/sfx-mix.wav ] || bash tools/sfx.sh video/audio
ffmpeg -v error -y -framerate 60 -i video/comp-frames/v_%05d.jpg -i video/audio/sfx-mix.wav \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high -level 4.2 \
  -c:a aac -b:a 320k -shortest -movflags +faststart video/reels-caixa-marcovinicius.mp4
# versão sem áudio (para colocar música em alta direto no Instagram)
ffmpeg -v error -y -i video/reels-caixa-marcovinicius.mp4 -c:v copy -an video/reels-caixa-sem-audio.mp4
ls -la video/reels-caixa-*.mp4
