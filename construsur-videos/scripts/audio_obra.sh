#!/usr/bin/env bash
# Extrae la voz del clip de obra (hasta el corte), la nivela y deja silencio para el cierre.
# Uso: bash scripts/audio_obra.sh  → public/voz/obra-josue-san-ramon.wav, luego musica.py la mezcla
set -euo pipefail
cd "$(dirname "$0")/.."
FIN=44.6; TOTAL=48.2
ffmpeg -v error -y -t $FIN -i public/clips/img-6434.mp4 -vn \
  -af "highpass=f=90,afftdn=nf=-25,afade=t=in:d=0.05,afade=t=out:st=$(echo "$FIN-0.35"|bc):d=0.35,loudnorm=I=-16:TP=-2:LRA=11,apad=whole_dur=$TOTAL" \
  -ar 48000 -ac 1 public/voz/obra-josue-san-ramon.wav
