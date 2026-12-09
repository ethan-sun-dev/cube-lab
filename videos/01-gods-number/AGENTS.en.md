# 01 God's Number

[中文](AGENTS.md) | **English**

This 77-second film uses HyperFrames and Three.js for the visuals and numpy for synthesized sound. See the project brief and entry points in [BRIEF.en.md](BRIEF.en.md) and the claims and sources in [SOURCES.en.md](SOURCES.en.md).

## Before starting

- For making or editing the film, read [cube-film](../../.agents/skills/cube-film/SKILL.en.md).
- For facts, captions, or cube-move animation, read [cube-truth](../../.agents/skills/cube-truth/SKILL.en.md).
- For making or editing sound, read [cube-sound](../../.agents/skills/cube-sound/SKILL.en.md).

## Entry points

`index.html` is the horizontal film and the default entry checked by `npm run check`. The five HTML files in `compositions/` are independent root entries. The corresponding scripts below select an entry with `render -c`. See [cube-film](../../.agents/skills/cube-film/SKILL.en.md) for how to check other entries.

| Entry | Render command |
| --- | --- |
| `index.html` | `npm run render:h` |
| `compositions/vertical.html` | `npm run render:v` |
| `compositions/vertical-en.html` | `npm run render:v-en` |
| `compositions/end.html` | `npm run render:end-h` |
| `compositions/end-vertical.html` | `npm run render:end-v` |
| `compositions/end-vertical-en.html` | `npm run render:end-v-en` |

## Local checks

Follow the [repository README](../../README.en.md) to create `.venv` at the repository root and install numpy, then run these commands from this directory. In a native Windows terminal, replace `.venv/bin/` with `.venv\Scripts\`.

```bash
npm ci
../../.venv/bin/python tools/sound.py   # Generate assets/sound.wav and assets/end.wav
npm run verify                          # Verify the 20-move superflip and its inverse
npm run check                           # Check the horizontal entry
npm run dev                             # Preview in a browser. Press Ctrl+C if running in the foreground.
```

Renders go to `out/`. Keep finished videos, sample frames, and working notes in `work/01-gods-number/` at the repository root.
