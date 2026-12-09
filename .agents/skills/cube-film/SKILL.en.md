---
name: cube-film
description: Make Rubik's-cube films from code (HyperFrames + Three.js, no AI video model) — workflow from brief, storyboard, sample frames and sample clip to full film and render; the quality bar; known HyperFrames pitfalls (multiple entries, vertical safe zones, AAC true-peak guard, local fonts). Use before making or changing any film in cube-lab.
license: CC-BY-4.0
compatibility: Needs Node.js ≥22.19, FFmpeg and network access (HyperFrames 0.10.18 runs via npx and downloads headless Chrome on first run, and GSAP loads from a CDN). Any AI coding tool that can read files and run commands can use this skill. Models that can see images can check rendered frames themselves.
metadata:
  project: cube-lab
  version: "1.0"
---

# Making a cube film

[中文](SKILL.md) | **English**

Every film in this series is computed frame by frame by code that an AI wrote; no AI video model is used. The tools are HyperFrames (renders HTML to video frame by frame; CLI pinned as `npx --yes hyperframes@0.10.18`) and Three.js. The reference project is `videos/01-gods-number/`; read its `BRIEF.en.md` before you start.

Use `cube-truth` for facts and cube-move animation, and `cube-sound` for sound. For HyperFrames itself, see `npx hyperframes docs <topic>` or https://hyperframes.heygen.com/llms.txt .

## Workflow: don't start a step until the previous one is approved

1. **Brief**: create `videos/NN-short-name/` (numbered in the order works are started) and write `BRIEF.md` first: what it's about, who it's for, one sentence, requirements and rejected directions, status. Agree on direction with a person before building.
2. **Facts**: for a film that states facts, check primary sources first and write `SOURCES.md` (see `cube-truth`).
3. **Storyboard + 3 sample frames**, at least one a close-up of the hero. Wait for approval.
4. **First 10–20 s sample clip.** Wait for approval.
5. **Full film**: finish one chapter, screenshot and check it, then the next.
6. **Add sound**; render once `check` reports no errors.

Drafts whose direction was rejected go to `work/NN-short-name/drafts/vN-short-name/`, with a note on why they were rejected. Don't delete them.

## Quality bar

- **A film, not animated slides.** Scenes, lighting, camera moves. Text is captions only: one caption, one action on screen.
- **The hero survives a close-up.** Build the 3D hero at close-up detail from the start (rounded cubies, sticker thickness and highlights, gaps). Wide-shot-only sample frames hide a crude model until the final film, when it gets rejected.
- **One hero.** The background may hold thousands of cubes; the viewer's eye follows one.
- **Every cube move must be real.** Each step on screen is computed with `cube.js`, and the sequence is verified by script first (see `cube-truth`).
- It must read with the sound off.

## Starting a new episode

- Copy `cube.js`, `film-data.json`, `film-sequence.js`, `tools/verify.mjs`, `tools/stage.sh`, `assets/vendor/three/`, `package.json`, `hyperframes.json`, `meta.json`, `AGENTS.md` and `AGENTS.en.md` from `videos/01-gods-number/`. Change the name in `package.json`, update `meta.json`, and adapt both project guides. `stage.sh` is also in this skill's `scripts/`.
- Set the new episode's sequence, move count, and timeline in `film-data.json`, and adapt `tools/verify.mjs` to the expected results of the new sequence. Update the render scripts in `package.json` and their `-o` output filenames.
- Each episode is a self-contained project; episodes never reference each other's files. When `cube.js` improves, copy it into each episode and run `npm run verify` in each.

## Known HyperFrames pitfalls (tested on 0.10.18)

- **One root composition per project.** Several HTML files with `data-composition-id` in the project root make `check` fail with `multiple_root_compositions`. Put the horizontal film in `index.html`; put vertical, English and end-card versions in `compositions/`, each as a complete HTML document, and render them with `render -c compositions/x.html -o out/x.mp4`. Paths inside those files are relative to the film folder.
- **`check` and `snapshot` only see `index.html`.** To check another entry: `bash tools/stage.sh compositions/x.html <temp dir>`, then run them in the temp dir.
- **One 3D scene, several entries.** Canvas width and height decide horizontal or vertical; the canvas's `data-shot` picks the shot list. Give the vertical cut its own shot list; don't crop the horizontal one.
- **Vertical safe zone (1080×1920)**: `check` uses the intersection of TikTok, Reels and Shorts — keep text within y 288–1248 and x 120–888, and right edge at 780 below y 840. It measures the font's content area, about 0.2em above a `line-height: 1` box.
- **Make swappable text variables.** `data-composition-variables` + `data-var-text`; override at render with `--variables-file x.json`. An empty string plus `div:empty { display: none }` hides a line.
- **AAC true-peak guard.** After encoding audio to AAC the renderer measures true peak; above −1 dBTP it limits and re-encodes, so loud passages may end up a few tenths of a dB below the master. Before delivery, measure the audio in the mp4, not just the wav.
- **Fonts.** Film 01 uses macOS system fonts for Chinese (`local()`); `check` warns `font_face_local_only`, and text changes on other systems. For consistency across systems, put a redistributable open-source font in `assets/fonts/` and load it with `@font-face`.
- **Determinism.** Each frame depends only on time: no `Date.now()`, unseeded random numbers, timers or infinitely repeating animations.

## Check and render

```bash
npm run verify                          # cube-sequence self-check
../../.venv/bin/python tools/sound.py   # writes assets/*.wav
npm run check                           # horizontal entry
bash tools/stage.sh compositions/vertical.html /tmp/x && (cd /tmp/x && npx --yes hyperframes@0.10.18 check)
npx --yes hyperframes@0.10.18 snapshot --at 2,10,30   # capture frames
npm run render:h                        # other entries: see package.json
```

## Be honest at delivery

- Passing `check` doesn't mean it looks good. Capture frames where you changed things: a model that can see images looks at them itself; one that can't hands them to a person and doesn't claim to have looked.
- Same for sound: only a model that can listen to audio may say it "listened"; otherwise say plainly that sound was checked by numbers only, and ask a person to listen.
- Renders, stills and working notes go to `work/` at the repo root (not in git).
