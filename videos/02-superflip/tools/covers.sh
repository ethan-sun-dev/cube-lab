#!/bin/bash
# 截六张封面：三个方案各一张横版、一张竖版。封面入口是 compositions/cover-*.html，画面借正片的一帧。
# 用法（在视频目录下）： bash tools/covers.sh <输出目录>
set -euo pipefail
mkdir -p "$1"
out="$(cd "$1" && pwd)"
for n in 1 2 3; do
  for kind in "横版:" "竖版:-vertical"; do
    bash tools/stage.sh "compositions/cover-$n${kind#*:}.html" "$out/.stage" >/dev/null
    (cd "$out/.stage" && npx --yes hyperframes@0.10.18 snapshot --at 0 --no-end --keep -o "$out/.shot" >/dev/null)
    cp "$out/.shot/at-0s.png" "$out/封面-方案$n-${kind%%:*}.png"
    rm -rf "$out/.stage" "$out/.shot"
  done
done
ls "$out"
