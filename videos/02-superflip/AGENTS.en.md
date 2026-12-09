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

All three entries share the cuts, action cues and algorithms in `film-data.json`. `film-sequence.js` parses the moves with `cube.js`. `film.js` computes poses and turn arrows from the same move object that `film-copy.js` uses for sequence highlights and move prompts. The temporary letters on the faces appear during the notation lesson.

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
npx --yes hyperframes@0.10.18 snapshot --at 8.1,36.55,78.8 --no-end --keep -o ../../work/02-superflip/samples
```

All three entries use the generated `assets/sound.wav`. Keep sample frames under `work/02-superflip/` at the repository root. CSS loads the local Songti and PingFang fonts through `local()`. GSAP loads from a CDN.
