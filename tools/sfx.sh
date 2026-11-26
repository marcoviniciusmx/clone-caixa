#!/usr/bin/env bash
# Gera os efeitos sonoros do Reels (sintetizados, sem direitos autorais) e mixa numa trilha de 32.65 s.
# uso: bash tools/sfx.sh video/audio
set -e
OUT=${1:-video/audio}; mkdir -p "$OUT"; cd "$OUT"
SR=48000
gen() { ffmpeg -v error -y -f lavfi -i "aevalsrc=exprs='$2':s=$SR:d=$3" ${4:+-af "$4"} -ac 2 "$1.wav"; }

# notificação do comentário: "ting" de sino medido no vídeo de referência
# (tom 2642 Hz que segura ~0,26 s e decai até ~1,2 s; parcial metálica 6869 Hz curta; clique de ataque)
gen ding "0.55*sin(2*PI*2642*t)*(1-exp(-t*600))*exp(-1.4*t-4.2*max(0,t-0.26))+0.14*sin(2*PI*6869*t)*exp(-t*22)+0.05*sin(2*PI*5788*t)*exp(-t*30)+0.25*(random(0)*2-1)*exp(-t*400)" 1.5 "highpass=f=400"
# riser antes do drop
gen riser "0.35*sin(2*PI*(150*t+1400*t*t))*pow(t/0.7,2)+0.3*(random(0)*2-1)*pow(t/0.7,3)" 0.7 "highpass=f=250"
# impacto grave no drop
gen impact "0.95*sin(2*PI*(52*t-14*t*t))*exp(-t*3.2)+0.55*(random(0)*2-1)*exp(-t*16)" 1.4 "lowpass=f=1400"
# glitch digital
gen glitch "0.35*sin(2*PI*t*(300+1700*floor(mod(t*24,1)*4)/4))*gt(mod(t*31,1),0.35)+0.3*(random(0)*2-1)*gt(mod(t*17,1),0.6)" 0.42 "acrusher=bits=5:samples=6:mix=0.85"
# whoosh (zoom)
gen whoosh "(random(0)*2-1)*pow(sin(PI*t/0.8),2)*0.6" 0.8 "bandpass=f=1100:width_type=o:w=2.2,lowpass=f=5000"
# acorde final
gen chime "0.25*sin(2*PI*1046.5*t)*exp(-t*2.6)+0.22*sin(2*PI*1318.5*t)*exp(-(t-0.12)*2.6)*gt(t,0.12)+0.2*sin(2*PI*1568*t)*exp(-(t-0.24)*2.6)*gt(t,0.24)" 2.2 "aecho=0.8:0.6:70|140:0.3|0.18"

# posições (s) e volumes
# (sem whooshes de zoom: os zooms foram removidos)
ffmpeg -v error -y \
  -i ding.wav -i riser.wav -i impact.wav -i glitch.wav -i whoosh.wav -i chime.wav \
  -filter_complex "\
[0]adelay=350|350,volume=1.0[a0];\
[1]adelay=9050|9050,volume=1.0[a1];\
[2]adelay=9750|9750,volume=1.2[a2];\
[3]adelay=9750|9750,volume=0.8[a3];\
[4]adelay=29150|29150,volume=0.8[a4];\
[5]adelay=29850|29850,volume=0.9[a5];\
[a0][a1][a2][a3][a4][a5]amix=inputs=6:normalize=0,apad=whole_dur=32.65,atrim=0:32.65,alimiter=limit=0.9" \
  -ar $SR sfx-mix.wav
echo "ok: $OUT/sfx-mix.wav"
