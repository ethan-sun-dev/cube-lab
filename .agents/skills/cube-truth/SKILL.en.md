---
name: cube-truth
description: Make cube works say true things and turn the cube for real — the cube state model cube.js (in scripts/), verifying a move sequence by script, fact-checking and how to write SOURCES.md, verified cube facts and common false claims. Use before writing captions or facts, animating cube moves, or writing solving or game logic.
license: CC-BY-NC-4.0
compatibility: Code in scripts/ needs Node.js and three (npm i three). Not tied to any particular AI tool or model.
metadata:
  project: cube-lab
  version: "1.0"
---

# Say true things, turn it for real

[中文](SKILL.md) | **English**

The point of this series is that what you see is real: every move on screen leads to a real, reachable cube state, and every sentence on screen has a source. It's easy for AI output to *look* right; to *be* right it has to be checkable.

## The cube model: `scripts/cube.js`

This skill bundles `scripts/cube.js` (identical to `videos/01-gods-number/cube.js`). It depends only on three's `Vector3` and `Quaternion` and runs in the browser and in node. Films, games and visualizations can all copy it.

```js
import { Vector3 } from "three";
import { parse, statesAfter, poseAt } from "./cube.js";

const homes = [];  // starting coordinates of the 26 cubies: x, y, z ∈ {−1, 0, 1}, core excluded
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++)
  if (x || y || z) homes.push(new Vector3(x, y, z));

const seq = parse("R U R' U'");          // standard notation: U D L R F B, ' counter-clockwise, 2 half turn
const keys = statesAfter(homes, seq);    // keys[n] = {pos, quat} of the 26 cubies after n moves
const pose = poseAt(keys, seq, i, p, k); // pose of cubie k when move i is p (0..1) of the way through
```

- Coordinates are rounded back to integers after each move, so errors don't accumulate.
- A move is positive when it turns its face clockwise as seen from outside. Axes: y up (U), x right (R), z toward the front (F).
- Face turns only (U D L R F B). For slice moves (M E S), cube rotations (x y z) or wide moves (Rw), extend `MOVES` first and add verification.

## Rules

1. **Every move sequence shown on screen or judged in a game has a script that verifies its result.** Model it on `scripts/verify-superflip.mjs`: assert the move count and the position and orientation of every cubie afterward. If verification fails, don't render, don't publish.
2. **The picture and the verification use the same code.** Animation takes poses from `cube.js`; never write a separate "looks about right" rotation.
3. **Check primary sources before stating facts.** Record them in the work's `SOURCES.md`: claim | verdict | source; then list "things not to say" and "simplifications on screen". Label schematic graphics "schematic" on screen.
4. **Compute anything computable yourself** (state counts, time conversions) and mark it "own calculation" in `SOURCES.md`.
5. **Re-check facts that change** before using them, such as speedcubing records. Don't write numbers from model memory.

## Verified facts (checked 2026-12; sources in `videos/01-gods-number/SOURCES.en.md`)

- The 3×3×3 cube has 43,252,003,274,489,856,000 states = 8!·3⁷·12!·2¹¹ ÷ 2 (centers fixed, whole-cube orientation not counted).
- God's Number is 20 when a 90° or 180° face turn each count as one move (half-turn metric, HTM). Counting only 90° turns as one move (quarter-turn metric, QTM), it is 26 (proved in 2014).
- Announced July 2010 by Rokicki, Kociemba, Davidson and Dethridge; the paper appeared in 2013 in SIAM J. Discrete Math. 27(2).
- Superflip: `U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2`, its own inverse; Michael Reid proved in 1995 that it needs 20 moves.
- Standard color scheme: with white on top and green in front, red is right, orange left, blue back, yellow bottom.

## Things not to say

- "20 moves" without saying what counts as a move.
- "Computers found the shortest solution for every state": the proof found a solution of at most 20 moves for every state, not the optimum for each.
- "Most states need 20 moves": the vast majority need 17 or 18; very few need 20.
- "The superflip is the hardest / the only state needing 20 moves": hundreds of millions of states are estimated to need 20.
- "Expert humans also solve in 20 moves": human methods usually take 40+ moves.

## Trademark

"Rubik's" is a registered trademark. Don't use it in project names, file names or logos; descriptive use in text or a film title is fine. Never show the official logo.
