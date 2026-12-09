# 02 Superflip

[中文](AGENTS.md) | **English**

HyperFrames and Three.js draw the 115-second film. NumPy synthesizes its sound. See the [brief](BRIEF.en.md) for the specification, [sources](SOURCES.en.md) for the claims and comparison position, and the [storyboard](STORYBOARD.en.md) for shot descriptions and sample timestamps.

Before editing the corresponding material, read [cube-film](../../.agents/skills/cube-film/SKILL.en.md), [cube-truth](../../.agents/skills/cube-truth/SKILL.en.md) and [cube-sound](../../.agents/skills/cube-sound/SKILL.en.md).

## Entry points

| Format and language | HTML | Render command |
| --- | --- | --- |
| Chinese landscape | `index.html` | `npm run render:h` |
| Chinese portrait | `compositions/vertical.html` | `npm run render:v` |
| English portrait | `compositions/vertical-en.html` | `npm run render:v-en` |
| Chinese landscape end card (8 s) | `compositions/end.html` | `npm run render:end-h` |
| Chinese portrait end card (8 s) | `compositions/end-vertical.html` | `npm run render:end-v` |
| English portrait end card (8 s) | `compositions/end-vertical-en.html` | `npm run render:end-v-en` |
| Cover options 1–3, landscape and portrait | `compositions/cover-N.html`, `cover-N-vertical.html` | `npm run covers` (stills only) |

All three entries share the cuts, action cues and algorithms in `film-data.json`. `film-sequence.js` parses the moves with `cube.js`. `film.js` computes poses and turn arrows from the same move object that `film-copy.js` uses for sequence highlights and move prompts. The temporary letters on the faces appear during the notation lesson.

`film-copy.js` computes every text fade, overlap and sequence-highlight tint from the time. The durations and offsets live in `text-motion.js`, and `end.js` uses the same set for the end cards. Nothing uses CSS transitions or animations, so any frame captured alone looks the same.

The end cards and covers borrow one frame of the film as their picture. Attributes on the canvas such as `data-at` (a time in the film) make `film.js` hold that moment. The end cards read their text cues from `end` in `film-data.json` and play `assets/end.wav`. See [TITLES.en.md](TITLES.en.md) for the title and cover options.

## Local checks

Install NumPy at the repository root following the [repository instructions](../../README.en.md), then run these commands from the episode directory.

```sh
npm ci
../../.venv/bin/python tools/sound.py
npm run verify
npm run check
bash tools/stage.sh compositions/vertical.html ../../work/02-superflip/check-zh
(cd ../../work/02-superflip/check-zh && npx --yes hyperframes@0.10.18 check)
bash tools/stage.sh compositions/vertical-en.html ../../work/02-superflip/check-en
(cd ../../work/02-superflip/check-en && npx --yes hyperframes@0.10.18 check)
bash tools/stage.sh compositions/end.html ../../work/02-superflip/check-end
(cd ../../work/02-superflip/check-end && npx --yes hyperframes@0.10.18 check)
npx --yes hyperframes@0.10.18 snapshot --at 8.1,36.55,78.8 --no-end --keep -o ../../work/02-superflip/samples
npm run covers
```

Check the two portrait end cards the same way as `end.html`. `tools/sound.py` generates both sound files in one run. The three film entries share `assets/sound.wav`, and the three end cards share `assets/end.wav`. Keep sample frames under `work/02-superflip/` at the repository root. CSS loads the local Songti and PingFang fonts through `local()`. GSAP loads from a CDN.
