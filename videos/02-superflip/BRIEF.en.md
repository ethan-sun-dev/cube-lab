# 02 Superflip

[中文](BRIEF.md) | **English**

**Status: in development.** The storyboard for the main film runs 115 seconds. Planned versions are Chinese landscape, Chinese portrait, and English portrait. Each version has separate eight-second end credits outside the running time of the main film.

## In one sentence

Superflip turns all twelve edges over in place, and the same sequence both creates the position and solves it.

## What the film covers

Open with a question. “Every piece is in its home slot. Can you spot what changed?” An exploded view separates the 26 visible pieces of a 3×3 cube and identifies eight corners, twelve edges, and six centers. Comparing the solved cube with superflip reveals that only the twelve edges are flipped and the corners still face the same way. Each center is still on its own face, and its solid-color sticker makes any spin in place invisible.

Use three quick right-face turns to explain the symbols and what counts as a move, then show the scramble and solve. The same twenty-move sequence stays on screen, and the highlight returns to the first symbol for the second pass. The first pass flips each edge, and the second pass flips each edge back to restore the cube.

Finally, explain why the minimum is twenty moves. Dik T. Winter’s solution shows that twenty suffices. In January 1995, Michael Reid proved that nineteen moves or fewer could not solve it. From the same camera angle, show another position that requires twenty moves and mention that over a hundred million such positions have been found. Cut back to superflip, the first position proven to require twenty moves, and end with “How did anyone find those twenty moves?”

## Audience

Anyone who has seen a 3×3 cube, including viewers who have never solved one. Use the opening puzzle and quick reveal to draw in new viewers and encourage them to follow the series. The sequence, turn arrows, and subtitles give viewers who want to learn something they can pause and check. Describe distance as “the fewest moves needed to solve the cube” to distinguish optimal move count from solving speed.

## Requirements

- Use the 115-second storyboard for the main film and keep the run time under 120 seconds. Cover the same facts in all three versions and compose shots and subtitles for each aspect ratio. Use subtitles, music, and sound effects without narration. The story must also work with the sound off.
- Aim for a general audience. Explain that turning one face by 90° or 180° counts as one move before the sequence appears on screen and before twenty moves is presented as a result.
- Use `U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2` for both passes. Each 90° or 180° turn gets 0.75 seconds. Run all twenty moves continuously for exactly fifteen seconds per pass.
- At the start of each move, reveal its notation and a curved arrow on the layer being turned. Place the arrow on the part of that layer’s side band visible to the camera. Derive its direction from the same turn data in `cube.js`. The cue follows the current move and adds no time.
- Generate each move subtitle automatically from the same sequence parsed by `cube.js`, using top, bottom, left, right, front, and back throughout. Use short labels with the face, angle, and direction, such as “Bottom · 90° counterclockwise.” Half turns give just the face and 180°. Show the move symbol on the cube itself. Use the appendix to check all twenty subtitles.
- Keep the entire sequence visible for both passes. Use two rows of ten moves in landscape and four rows of five moves in portrait. Use legible gray for completed moves, a highlight for the current move, and the standard text color for upcoming moves. Hold for three seconds between passes with the sequence in exactly the same position, size, and layout. Clear the completed gray from the last move backward, reset the highlight to the first `U`, and change the label from “Pass 1” to “Pass 2.” Keep the sequence on screen throughout, and continue from superflip in the original move order and turn directions.
- Calculate and verify every actual face turn with the same state model. Label the exploded view “Diagram.” Compare two reachable full states as still images, with no shot that depicts a single edge flipping independently in its slot.
- Describe centers by position alone. After one pass, the centers on the L and R faces have each spun 180° in place, and those on the D and B faces have each spun 90°. These changes are invisible on solid-color stickers.
- The sequence demo and Winter’s record show that twenty moves suffice. Give Reid’s result its own beat to establish minimality.
- Generate the film frame by frame with HyperFrames and Three.js. Episode 02 is a standalone project with its own entry points, scene, and assets in its directory.

## Directions ruled out

- This episode will have no game.
- Episode 01 uses this sequence to show a scramble. Episode 02 shows the same twenty moves to explain what they do to the pieces and why the same sequence serves for both scrambling and solving.
- Keep the science story moving. Viewers who want to practice can pause to check the sequence, symbols, and curved arrows. During the notation segment the three visible face labels sit directly on the cube. During the passes, cues sit on the current layer and the corner stays free of a persistent legend.
- Close with the number found to show that many positions tie superflip. Episode 01 already covered rarity, and “fewer than one in a billion” is a loose upper estimate. Pairing it with the tally of known positions could make viewers divide the two and incorrectly infer a total of about 10¹⁷ positions.
- Explain the counting rule as “turning one face 90° or 180° counts as one move.” Keep metric names and Reid’s proof techniques off screen.

## Draft storyboard

| Time | Picture | Subtitles |
| --- | --- | --- |
| 0–10 sec | Reveal superflip in the dark. Move the 26 visible pieces outward along guides from their home slots and label the view “Diagram.” Show the question by six seconds. Then label the corner, edge, and center groups with their piece and sticker counts. | Superflip / Every piece is in its home slot. Can you spot what changed? / 8 corners, 3 stickers each. 12 edges, 2 each. 6 centers, 1 each. |
| 10–20 sec | Hard-cut between exploded views of solved and superflip from the same angle. Locate the white–green edge, sweep across the other flipped edges, then pull the pieces back into the assembled cube. | Only the 12 edges are flipped. / The corners still face the same way, and the centers are still on their own faces. |
| 20–30 sec | With white on top and green in front, keep `U`, `F`, and `R` directly on the three visible faces throughout this beat. First show the six face names in a compact subtitle. Then hard-cut between real `R`, `R'`, and `R2` turns, each starting from solved and labeled “1 move.” | Top `U`, bottom `D`, left `L`, right `R`, front `F`, back `B`. / `R` turns the right face 90° clockwise. / `R'` turns it 90° counterclockwise. / `R2` turns it 180°. Each counts as one move. |
| 30–34 sec | Cut to the solved cube, glance past the white–green edge, then return to the standard white-top, green-front view. | Can face turns flip all twelve edges in place? |
| 34–49 sec | Put the full sequence on screen with the label “Pass 1.” From solved, make twenty continuous turns with a fixed camera. The active layer, move symbol, and curved arrow update with each move. | Move prompts such as “Top · 90° clockwise,” “Right · 180°,” and “Bottom · 90° counterclockwise.” |
| 49–52 sec | Hold on superflip. Keep the sequence in place, clear the completed gray backward from the last move, reset the highlight to `U`, and change the label to “Pass 2.” | Same sequence, one more time. |
| 52–67 sec | Continue from superflip with the same camera, sequence, and pace. Twenty continuous turns return the cube to solved. | Repeat the same move prompts, starting with “Top · 90° clockwise.” |
| 67–74 sec | Fade the sequence out. Briefly cut between still views of the two endpoints from the same angle, light the same white–green edge slot, and end on the solved cube. | Each edge flips again, and the cube is solved. |
| 74–80 sec | Match-cut on the white–green edge from solved back to superflip and push in as the film asks about the shortest solution. | The same sequence solves it in twenty moves. Could one fewer work? |
| 80–88 sec | Winter’s name and the year appear with the subtitles. | In 1992, Dik T. Winter gave another twenty-move solution. / Twenty moves are enough. |
| 88–100 sec | Reid’s name and the date appear over stationary superflip. Hold on “20 moves minimum.” | In January 1995, Michael Reid proved that nineteen moves or fewer couldn’t solve it. / So twenty is the minimum. |
| 100–106 sec | Hard-cut to another documented twenty-move position shown on cube20.org at the same scale and camera angle. Keep “20 moves minimum” in place as the sticker pattern changes. | Superflip isn’t the only 20-move position. / Over a hundred million such positions have been found. |
| 106–112 sec | Hard-cut back to superflip from the same angle. Keep “20 moves minimum” in place and settle on the white–green edge flipped in its slot. | Twelve edges flipped in place, twenty moves minimum to solve. / It was the first position proven to require twenty moves. |
| 112–115 sec | Hold on superflip for the final question, then fade to black. | How did anyone find those twenty moves? |

## Visual direction

- Carry over episode 01’s dark set, warm key light, and cool rim light, with a dark reflective surface under the hero cube. Use lighting changes to make edges and stickers easier to read.
- Follow one hero cube throughout. Compare states with cuts from a matched camera angle. Keep the cube in the same reference orientation as the camera moves around it to reveal hidden edges.
- Keep the camera fixed at the standard white-top, green-front view through both passes and the reset between them. Viewers can compare both passes and check their orientation when paused.
- Keep the Western color scheme. With white on top and green in front, red is on the right, orange on the left, blue on the back, and yellow on the bottom. Model rounded cubies, sticker highlights, and gaps for close-ups. Keep the cube free of brand marks.
- Use one portrait shot plan for both portrait versions and lay out subtitles separately for each language. Recompose camera shots and text for the portrait safe area.

## Planned files

| Version | Entry point | Frame size |
| --- | --- | --- |
| Chinese landscape | `index.html` | 1920×1080 |
| Chinese portrait | `compositions/vertical.html` | 1080×1920 |
| English portrait | `compositions/vertical-en.html` | 1080×1920 |
| Chinese landscape end credits | `compositions/end.html` | 1920×1080 |
| Chinese portrait end credits | `compositions/end-vertical.html` | 1080×1920 |
| English portrait end credits | `compositions/end-vertical-en.html` | 1080×1920 |

## Deliverables

This stage delivers the brief and fact-check notes in both languages. The main film and end credits entry points are planned for production after storyboard approval. Deliver three title options and three thumbnail options with the film to attract new viewers and encourage them to follow the series.

## End credits

**End credits are confirmed.** Each version has eight seconds of end credits, following the structure of episode 01 and delivered separately from the main film. First list sources for this episode, including the original posts by Reid and Winter, cube20.org, and the paper by Rokicki and colleagues. See [SOURCES.en.md](SOURCES.en.md) for the references. Then display “The visuals, music, and sound effects in this film were all generated by code written by AI,” followed by the credit “Ethan Sun.”

## Decisions for the project owner

- Confirm that the opening question is clear within the first eight seconds and that the sequence and turn cues are readable in all three versions. After approval of the brief, finalize the storyboard and prepare three sample frames, including at least one close-up of the hero cube.
- In the preview, check that the single line “Same sequence, one more time” and the reset at 49–52 seconds read at a glance. Adjust the order of the subtitle and the reset animation first, keeping the three-second beat and the pace.
- Confirm the closing question, “How did anyone find those twenty moves?” Keep it for now. Once the next episode’s topic is set, it can be replaced with a more specific preview.

## Appendix: Subtitles for all 20 moves

Both passes use the notation and subtitles below. Judge clockwise and counterclockwise while looking directly at the face being turned from outside the cube.

| Move | Notation | Subtitle |
| --- | --- | --- |
| 1 | `U` | Top · 90° clockwise |
| 2 | `R2` | Right · 180° |
| 3 | `F` | Front · 90° clockwise |
| 4 | `B` | Back · 90° clockwise |
| 5 | `R` | Right · 90° clockwise |
| 6 | `B2` | Back · 180° |
| 7 | `R` | Right · 90° clockwise |
| 8 | `U2` | Top · 180° |
| 9 | `L` | Left · 90° clockwise |
| 10 | `B2` | Back · 180° |
| 11 | `R` | Right · 90° clockwise |
| 12 | `U'` | Top · 90° counterclockwise |
| 13 | `D'` | Bottom · 90° counterclockwise |
| 14 | `R2` | Right · 180° |
| 15 | `F` | Front · 90° clockwise |
| 16 | `R'` | Right · 90° counterclockwise |
| 17 | `L` | Left · 90° clockwise |
| 18 | `B2` | Back · 180° |
| 19 | `U2` | Top · 180° |
| 20 | `F2` | Front · 180° |
