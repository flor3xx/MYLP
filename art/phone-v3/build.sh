#!/usr/bin/env bash
# Rebuilds public/models/phone.glb from scratch: textures, geometry, AO bake, compression.
# Needs chromium, node and Blender 5.3 (BLENDER=/path/to/blender). Fonts: Inter installed locally.
set -euo pipefail
cd "$(dirname "$0")"
BLENDER=${BLENDER:-$HOME/blender-5.3.1/blender}
mkdir -p tex
prof=$(mktemp -d)
for t in "pcb_c 1400,1000" "pcb_n 1400,1000" "chips 1024,512" "battery 1024,1088" "brushed_n 512,512" "brushed_r 512,512" "grain 256,256" "flex 512,256"; do
  read -r name size <<<"$t"
  chromium --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --force-color-profile=srgb \
    --user-data-dir="$prof" --window-size="$size" --virtual-time-budget=3000 \
    --screenshot="$PWD/tex/$name.png" "file://$PWD/textures.html?t=$name" >/dev/null 2>&1
done
"$BLENDER" -b --factory-startup -P build.py
npx -y @gltf-transform/cli@4.5.1 optimize raw.glb ../../public/models/phone.glb \
  --compress meshopt --texture-compress webp --texture-size 1200 --simplify false --join false --flatten false --instance false --palette false
