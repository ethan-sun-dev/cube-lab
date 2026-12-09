# 02 Superflip

[中文](BRIEF.md) | **English**

**Status: in development.** The storyboard for the main film runs 170 seconds. Planned versions are Chinese landscape, Chinese portrait, and English portrait. Each version has separate eight-second end credits outside the running time of the main film.

## In one sentence

Superflip turns all twelve edges over in place, and the same sequence both creates the position and solves it.

## What the film covers

An exploded view separates the 26 visible pieces of a 3×3 cube. Viewers identify eight corners, twelve edges, and six centers by their sticker counts. Comparing the solved cube with superflip shows that every piece is in its home slot. All twelve edges are flipped and the corners still face the same way. Each center is still on its own face, and its solid-color sticker makes any spin in place invisible.

Teach viewers to identify the six faces, read move notation, and tell clockwise from counterclockwise before showing the scramble and solve. The same twenty-move sequence stays on screen, and the highlight starts at the first symbol again on the second pass. Viewers can see that the sequence is unchanged. The first pass flips each edge, and the second pass flips each edge back to restore the cube.

Finally, explain why the minimum is twenty moves. Dik T. Winter’s solution shows that twenty suffices. In January 1995, Michael Reid proved that nineteen moves or fewer could not solve it. Use the final ten seconds to show another position known to require twenty moves and establish that over a hundred million such positions have been found.

## Audience

Anyone who has seen a 3×3 cube, including viewers who have never solved one and beginners who want to turn along with the film. The exploded view, sticker counts, and colors explain piece types, positions, and orientations. The film describes distance as “the fewest moves needed to solve the cube,” helping experienced cubers distinguish optimal move count from solving speed.

## Requirements

- Use the 170-second storyboard for the main film. Cover the same facts in all three versions and compose shots and subtitles for each aspect ratio. Use subtitles, music, and sound effects without narration. The story must also work with the sound off.
- Aim for a general audience. Explain that turning one face by 90° or 180° counts as one move before the sequence appears on screen and before twenty moves is presented as a result.
- Use `U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2` for both passes. Each move takes 1.5 seconds, with 0.9 seconds of motion and a 0.6-second hold for both 90° and 180° turns. Add one second after moves 5, 10, and 15, for a total of 33 seconds per pass.
- About 0.3 seconds before each turn, reveal its notation and a curved arrow on the layer about to move. Place the arrow on the part of that layer’s side band visible to the camera. Derive the arrow direction from the very same turn data in `cube.js`. Place the cue within the previous move’s hold, or within the hold before the first move of each pass.
- Generate each move subtitle automatically from the same sequence parsed by `cube.js`, using top, bottom, left, right, front, and back throughout. Use short labels with the face, angle, and direction, such as “Bottom · 90° counterclockwise.” Half turns give just the face and 180°. Show the move symbol on the cube itself. Use the appendix to check all twenty subtitles.
- Keep the entire sequence visible for both passes. Use two rows of ten moves in landscape and four rows of five moves in portrait. Use legible gray for completed moves, a highlight for the current move, and the standard text color for upcoming moves. Hold for three seconds between passes with the sequence in exactly the same position, size, and layout. Clear the completed gray from the last move backward, reset the highlight to the first `U`, and change the label from “Pass 1” to “Pass 2.” Keep the sequence on screen throughout, and continue from superflip in the original move order and turn directions.
- Calculate and verify every actual face turn with the same state model. Label the exploded view “Diagram.” Compare two reachable full states as still images, with no shot that depicts a single edge flipping independently in its slot.
- Describe centers by position alone. After one pass, the centers on the L and R faces have each spun 180° in place, and those on the D and B faces have each spun 90°. These changes are invisible on solid-color stickers.
- The sequence demo and Winter’s record show that twenty moves suffice. Give Reid’s result its own beat to establish minimality.
- Generate the film frame by frame with HyperFrames and Three.js. Episode 02 is a standalone project with its own entry points, scene, and assets in its directory.

## Directions ruled out

- This episode will have no game.
- Episode 01 uses this sequence to show a scramble. Episode 02 shows the same twenty moves to explain what they do to the pieces and why the same sequence serves for both scrambling and solving.
- Present the sequence as a guide beginners can follow. Put each move symbol on the layer being turned. Remove the legend after the explanation so there is no persistent legend in the corner.
- Close with the number found to show that many positions tie superflip. Episode 01 already covered rarity, and “fewer than one in a billion” is a loose upper estimate. Pairing it with the tally of known positions could make viewers divide the two and incorrectly infer a total of about 10¹⁷ positions.
- Explain the counting rule as “turning one face 90° or 180° counts as one move.” Keep metric names and Reid’s proof techniques off screen.

## Draft storyboard

| Time | Picture | Subtitles |
| --- | --- | --- |
| 0–16 sec | Reveal superflip in the dark. Move the 26 visible pieces outward from their slots and label the view “Diagram.” Light the corners, edges, and centers in turn, framing each group so the stickers are easy to count. | Superflip / 8 corners, 3 stickers each. / 12 edges, 2 each. / 6 centers, 1 each. |
| 16–30 sec | Hard-cut between still exploded views of solved and superflip from the same angle. Use the white–green edge and the adjacent centers to establish the slot, reveal the other edges, then pull the pieces back into the assembled superflip state. | Every piece is in its home slot. / Only the 12 edges are flipped. / The corners face the same way, and the centers are still on their own faces. |
| 30–38 sec | With white on top and green in front, reveal `U D L R F B` on the six faces in turn. Briefly move the camera around to reveal the bottom, left, and back faces, then return to the standard view. | White on top, green in front. / Top `U`, bottom `D`, left `L`, right `R`, front `F`, back `B`. |
| 38–47 sec | Show `R`, `R'`, and `R2` as separate actual face turns, each starting from solved. Label each “1 move” when it stops. | `R` turns the right face 90° clockwise. / `R'` turns it 90° counterclockwise. / `R2` turns it 180°. Each counts as one move. |
| 47–52 sec | Move the camera to the left and show an `L` turn from solved head-on. Once it stops, return to the standard view. | `L` turns the left face 90° clockwise. / Judge clockwise while looking straight at the face you’re turning. |
| 52–56 sec | Display the full sequence with the label “Pass 1.” Hold on the solved cube with white on top and green in front, giving viewers time to position their cubes. | Start with a solved cube. Put white on top and green in front. |
| 56–89 sec | Scramble from solved using the sequence. Highlight the active layer, notation, and curved arrow for each move. Add one second after moves 5, 10, and 15. | Move prompts such as “Top · 90° clockwise,” “Right · 180°,” and “Bottom · 90° counterclockwise.” |
| 89–92 sec | Hold on superflip. Keep the sequence in place, clear the completed gray backward from the last move, reset the highlight to `U`, and change the label to “Pass 2.” | Twenty moves make superflip. / Same sequence. Start again from the beginning. |
| 92–125 sec | Continue from the superflip state just reached and keep the sequence as it was. Use the same pace and three pauses as the first pass, ending at solved. | Repeat the same move prompts, starting with “Top · 90° clockwise.” |
| 125–128 sec | Hold the camera and solved cube still so viewers can check their own cubes. | Pause and check all six faces. |
| 128–138 sec | Fade the sequence out. Briefly cut between still views of the two endpoints of the passes from the same camera angle. Return to solved and light the same white–green edge slot. | Each edge flips again, and its stickers face the original way. / The cube is solved. |
| 138–147 sec | Hold on the assembled cube as Winter’s name and the year appear with the subtitles. | In 1992, Dik T. Winter gave another twenty-move solution. / Twenty moves are enough. |
| 147–160 sec | Cut back to stationary superflip and push slowly toward it. Reid’s name and the date appear with the subtitles. Hold on “20 moves minimum.” | In January 1995, Michael Reid proved that nineteen moves or fewer couldn’t solve it. / It was the first position proven to need twenty moves. |
| 160–170 sec | Hard-cut to another documented twenty-move position shown on cube20.org. Let the viewer see its sticker pattern first, then give the tally of known positions. | This one also needs twenty moves. / Over a hundred million such positions have been found. |

## Visual direction

- Carry over episode 01’s dark set, warm key light, and cool rim light, with a dark reflective surface under the hero cube. Use lighting changes to make edges and stickers easier to read.
- Follow one hero cube throughout. Compare states with cuts from a matched camera angle. Keep the cube in the same reference orientation as the camera moves around it to reveal hidden edges.
- Keep the camera fixed at the standard white-top, green-front view through both follow-along passes and the reset between them. Viewers can then keep the cube in their hands aligned with the one on screen.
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

This stage delivers the brief and fact-check notes in both languages. The main film and end credits entry points are planned for production after storyboard approval.

## End credits

**End credits are confirmed.** Each version has eight seconds of end credits, following the structure of episode 01 and delivered separately from the main film. First list sources for this episode, including the original posts by Reid and Winter, cube20.org, and the paper by Rokicki and colleagues. See [SOURCES.en.md](SOURCES.en.md) for the references. Then display “The visuals, music, and sound effects in this film were all generated by code written by AI,” followed by the credit “Ethan Sun.”

## Decisions for the project owner

- Confirm the piece comparison in the exploded view and the readability of the turn guide in all three versions. After approval of the brief, finalize the storyboard and prepare three sample frames, including at least one close-up of the hero cube.
- In the preview, check whether viewers can read both subtitles at 89–92 seconds while the highlight resets. If they need more time, give that beat four seconds, bringing the main film to 171 seconds.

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
