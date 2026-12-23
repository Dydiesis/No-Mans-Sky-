#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p assets/p cache/blends
cd cache
get(){ if [ ! -s "$2" ];then curl --retry 4 -fsSL "$1" -o "$2.tmp" && mv "$2.tmp" "$2" || exit 1;fi; }
dj=d81fe4342e4d7a4a0c99619a00765d0084359a63
raw=https://raw.githubusercontent.com
nm=$raw/vectorcmdr/NMSE/6186f8c735c5d35837bec33786590c2d3da215c2
keel=$raw/mrcook1e-ai/keel-shipyard/a650b6f76a43f35574e43beee474598432fe2d6f
cf=$raw/xX-Charon-Xx/charon_forge/0e73107a7e7e6954f1e341df021a65c87e8e3a35/src/addons/charon_forge/asset_browser/assets
get "https://codeload.github.com/djmonkeyuk/nms-base-builder/zip/$dj" models.zip
unzip -qo models.zip '*/models/corvette/B_*.glb' '*/resources/snapping_info_game.json' '*/LICENSE'
base=nms-base-builder-$dj/src/addons/no_mans_sky_base_builder
cp "nms-base-builder-$dj/LICENSE" license
cp "$base/resources/snapping_info_game.json" snap
for f in "$base"/models/corvette/B_*.glb;do ln -sf "$f" "${f##*/B_}";done
get "$nm/Resources/json/Corvette.json" cv
get "$nm/Resources/json/lang/it-IT.json" it
get "$nm/LICENSE" nmlic
get "$keel/assets/corvette_snaps.json" ks
get "$keel/licenses/charon-0.2.3-GPL-3.0.txt" gpl
for k in LAN_B STR_AB_{,Y_}{N,E,S,W,NE,NE1,NE2,NE3,NW,NW1,NW2,NW3}; do
 get "$cf/B_$k.blend" "blends/B_$k.blend"
done
if [ -z "${BLENDER:-}" ];then
 get https://download.blender.org/release/Blender5.1/blender-5.1.2-linux-x64.tar.xz blender.tar.xz
 echo 'aaccb355f50183979b698bcce7467103a76261b5fa59f4972295842662a285fb  blender.tar.xz' | sha256sum -c -
 tar xf blender.tar.xz
 BLENDER=./blender-5.1.2-linux-x64/blender
fi
"$BLENDER" -b -Y -t 2 --python-exit-code 1 -P ../extra.py
g++ -std=c++17 -O3 -fPIC -shared ../raster.cpp -o raster.so
python ../generate.py
python ../credits.py
