---
name: cube-sound
description: Synthesize music and sound effects for cube works with numpy. Covers a shared timeline with the picture, moves on the beat, byte-for-byte output with the same numpy version, and measuring levels before delivery. Use before making or changing sound.
license: CC-BY-NC-4.0
compatibility: Needs Python 3 and numpy (requirements.txt at the repo root); FFmpeg to measure the rendered audio. Not tied to any particular AI tool or model.
metadata:
  project: cube-lab
  version: "1.0"
---

# Sound from code

[中文](SKILL.md) | **English**

The reference is `videos/01-gods-number/tools/sound.py`: no samples, no models, everything synthesized with numpy. Random numbers use a fixed seed. Byte-for-byte reproducibility applies only when using the same code and numpy version.

## Setup

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt   # repo root; numpy only
cd videos/01-gods-number && ../../.venv/bin/python tools/sound.py
```

The wav files are not in git; generate them after cloning.

## Approach

- **One timeline.** `T` and the step lengths in `sound.py` are the same numbers as `T`, `SCRAMBLE_STEP` and `SOLVE_STEP` in `film.js`. Change both together.
- **Set a tempo and put moves on the beat.** Film 01 runs at 120 BPM (0.5 s per beat): scrambling takes 0.25 s per move (half a beat), solving 0.5 s per move (one beat).
- **Two buses.** Music (`MUS`) and effects (`FX`) are summed separately and mixed at the end; `put(bus, sig, t, gain, pan)` places a signal at a given time.
- **A turn sounds in two parts** (`click(turn)`): first the rustle of plastic sliding, then a "click" as the layer lands. The stereo position sways slightly from move to move so no two turns sound identical. Impacts and booms are noise plus a physical process, not pitched synth tones.
- **The music follows the picture's sections**: while scrambling, a pluck on every move and a kick on every other move; while solving, one move per beat with a melody climbing step by step; when move 20 lands, a low "boom" and a rising run of chimes.
- **The end card gets its own wav**, starting at a level that continues from the end of the film (in 01 the film's last 4 s are rms 0.084, the end card 0.072).
- The script prints peak and RMS for each section at the end, for checking.

## Before delivery

- Leave the master peak at about −1 dBFS.
- After AAC encoding, the renderer applies a true-peak guard, so loud passages may drop another few tenths of a dB. Measure the audio in the MP4 with `ffmpeg -i out/x.mp4 -af ebur128=peak=true -f null -` and read the dBFS value under `True peak` in the summary.
- Most AI models can't hear audio. If you can't, say plainly at delivery that sound was checked by numbers only, and ask a person to listen.
