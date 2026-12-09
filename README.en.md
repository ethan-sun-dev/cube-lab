# cube-lab

[中文](README.md) | **English**

**A series of works about the Rubik's Cube — films, games and visualizations — made entirely by AI writing code.**

No AI video model is used. Every frame and every sound is computed by code that an AI wrote; every cube move on screen is real and checked by a script.

> Open-source code and openly licensed original content. Commercial use is permitted for both. See [License](#license).

## Works

| No. | Work | Type | Status |
| --- | --- | --- | --- |
| 01 | [God's Number: any cube in 20 moves](videos/01-gods-number/) | 3D short film, 77 s; horizontal, vertical, English vertical, plus 8 s end cards | Done |
| — | Cube mini-game | Game | Planned |

### 01 God's Number

A cube has 43,252,003,274,489,856,000 possible states, yet however scrambled it is, it can be solved in at most 20 moves. The film lets you count those 20 moves yourself: the cube is twisted 20 times into the "superflip", then solved step by step with the very same 20 moves.

Why can scrambling and solving use the same sequence? Because this superflip formula is its own inverse. `npm run verify` checks that in code. Claims and sources are in [SOURCES.en.md](videos/01-gods-number/SOURCES.en.md).

## Render it yourself

Rendered films are not in the repository. Clone the code and render them yourself.

**You need:**

- Node.js 22.19 or newer (HyperFrames 0.10.18 requires ≥22.19.0)
- FFmpeg
- Python 3 (only numpy is used)
- Network access while rendering (`npx` downloads HyperFrames 0.10.18 from npm, HyperFrames downloads headless Chrome on first run, and the GSAP animation library loads from a CDN)
- The Chinese text uses macOS system fonts (Songti, PingFang). Windows and Linux can render too, but Chinese text falls back to other system fonts.

**Steps:**

```bash
git clone https://github.com/ethan-sun-dev/cube-lab.git
cd cube-lab

# 1. Sound: synthesized with numpy, writes assets/sound.wav and assets/end.wav
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cd videos/01-gods-number
../../.venv/bin/python tools/sound.py
```

In a native Windows terminal, replace `.venv/bin/` with `.venv\Scripts\`. Run the sound script with the Python interpreter in `.venv`. The `npm run sound` command resolves `python3` through `PATH`.

```bash
# 2. Install dependencies and run checks
npm ci
npm run verify
npm run check     # Lint and layout checks for the horizontal entry. See .agents/skills/cube-film for other entries.

# 3. Preview (scrub the timeline in the browser). It occupies the terminal. Press Ctrl+C or open another terminal to render.
npm run dev

# 4. Render to out/
npm run render:h          # horizontal film 1920×1080 (Chinese)
npm run render:v          # vertical film 1080×1920 (Chinese)
npm run render:v-en       # vertical film, English
npm run render:end-h      # horizontal end card (also render:end-v, render:end-v-en)
```

Render time depends on your machine; the 77-second film is 2,310 frames computed one by one.

## Working with AI: skills that work with any model

The series itself is made together with AI coding tools. What we learned along the way is packaged as three skills in [`.agents/skills/`](.agents/skills/).

They follow the open [Agent Skills format](https://agentskills.io): each skill is a folder with a `SKILL.md` (a few header lines with the name and purpose, then plain Markdown), some with bundled scripts. Nothing is tied to a particular model or tool; the rules are the same for every model. Each skill has a Chinese `SKILL.md` and an English `SKILL.en.md` with the same content.

| Skill | What it covers | Bundled |
| --- | --- | --- |
| [cube-film](.agents/skills/cube-film/SKILL.en.md) | How to make a film (brief → sample frames → sample clip → full film → render), the quality bar, known HyperFrames pitfalls | `stage.sh` |
| [cube-truth](.agents/skills/cube-truth/SKILL.en.md) | The cube state model, how to verify a move sequence, fact-checking, common false claims | `cube.js`, `verify-superflip.mjs` |
| [cube-sound](.agents/skills/cube-sound/SKILL.en.md) | Synthesizing music and sound effects with numpy, with every move on the beat | — |

**How to use them:**

- **Tools that support Agent Skills**: open the repository and they discover the skills in `.agents/skills/`. Claude Code reads `.claude/skills/`, which in this repo is a link to the same folder.
- **Tools that read `AGENTS.md`**: [AGENTS.md](AGENTS.md) (English: [AGENTS.en.md](AGENTS.en.md)) has a table telling the AI which skill to read before which task.
- **Any other model (including web chat)**: paste the relevant `SKILL.en.md` into the conversation, or ask the model to read that file first.
- **Just want the cube model**: copy `.agents/skills/cube-truth/scripts/cube.js`, install `three`, and use it in your own film, game or visualization.

> On Windows without git symlink support, `.claude/skills` is checked out as a small text file. Other tools are unaffected; for Claude Code, copy `.agents/skills` to `.claude/skills`.

## Layout

```
.agents/skills/      the skills (open format, with scripts)
videos/
  01-gods-number/    God's Number
    BRIEF.md         what the film is and how it was made (English: BRIEF.en.md)
    SOURCES.md       sources for every claim, things not to say (English: SOURCES.en.md)
    index.html       horizontal entry; compositions/ holds vertical, English and end cards
    film.js          3D scene, lighting, camera
    cube.js          cube model: move notation → position and orientation of every piece
    tools/           sound.py (sound), verify.mjs (self-check), stage.sh (check other entries)
```

Code comments are in Chinese.

## Tools used

- [HyperFrames](https://hyperframes.heygen.com): renders HTML to video frame by frame (pinned at 0.10.18)
- [three.js](https://threejs.org): 3D (r170, MIT license, bundled in the repo)
- [GSAP](https://gsap.com): caption and layout animation
- numpy: sound synthesis

## License

- **Original code** uses the [MIT License](https://opensource.org/license/mit), which allows commercial use, modification, and redistribution. Include the copyright and license notices when distributing copies or substantial portions of the code.
- **Original content** (documentation, storyboards, narration, captions, skill documents, images, and video and audio produced from this repository) uses [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), which allows commercial use, adaptation, and sharing. When sharing, credit “cube-lab by Ethan Sun,” link to the project and the license, and indicate any changes you made.
- **Third-party components** are subject to their own licenses. The bundled three.js files use the [MIT License](videos/01-gods-number/assets/vendor/three/LICENSE).

See [LICENSE](LICENSE) for the full licensing terms.

"Rubik's" is a registered trademark of its owner. This project is not affiliated with, endorsed or sponsored by the trademark owner; the word is used only to describe the puzzle.
