# 02 Superflip

[中文](BRIEF.md) | **English**

**Status: in development.** The main film will run 90–120 seconds. The draft storyboard runs 108 seconds. Planned versions are Chinese landscape, Chinese portrait, and English portrait. End credits are pending approval.

## In one sentence

Superflip turns all twelve edges over in place, and the same sequence both creates the position and solves it.

## What the film covers

An exploded view separates the 26 visible pieces of a 3×3 cube. Viewers identify eight corners, twelve edges, and six centers by their sticker counts. Comparing the solved cube with superflip shows that every piece is in its home slot. All twelve edges are flipped and the corners still face the same way. Each center is still on its own face, and its solid-color sticker makes any spin in place invisible.

Define a move before showing the scramble and solve. The same twenty-move sequence stays on screen, and the highlight starts at the first symbol again on the second pass. Viewers can see that the sequence is unchanged. The first pass flips each edge, and the second pass flips each edge back to restore the cube.

Finally, explain why the minimum is twenty moves. Dik T. Winter’s solution shows that twenty suffices. In January 1995, Michael Reid proved that nineteen moves or fewer could not solve it. Use about ten seconds to show another position that is also known to require twenty moves.

## Audience

Anyone who has seen a 3×3 cube, including viewers who have never solved one. The exploded view, sticker counts, and colors explain piece types, positions, and orientations. The film describes distance as “the fewest moves needed to solve the cube,” helping experienced cubers distinguish optimal move count from solving speed.

## Requirements

- Run 90–120 seconds. Cover the same facts in all three versions and compose shots and subtitles for each aspect ratio. The proposed audio uses music and effects with no narration. The story must also work with the sound off.
- Aim for a general audience. Explain that turning one face by 90° or 180° counts as one move before the sequence appears on screen and before twenty moves is presented as a result.
- Use `U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2` for both passes, at half a second per move and ten seconds per pass. Start the second pass from superflip. Keep the reference orientation, sequence layout, move order, and turn directions the same, and restart the highlight from the first move.
- Calculate and verify every actual face turn with the same state model. Label the exploded view “Diagram.” Compare two reachable full states as still images, with no shot that depicts a single edge flipping independently in its slot.
- Describe centers by position alone. After one pass, the centers on the L and R faces have each spun 180° in place, and those on the D and B faces have each spun 90°. These changes are invisible on solid-color stickers.
- The sequence demo and Winter’s record show that twenty moves suffice. Give Reid’s result its own beat to establish minimality.
- Generate the film frame by frame with HyperFrames and Three.js. Episode 02 is a standalone project with its own entry points, scene, and assets in its directory.

## Directions ruled out

- This episode will have no game.
- Episode 01 uses this sequence to show a scramble. Episode 02 shows the same twenty moves to explain what they do to the pieces and why the same sequence serves for both scrambling and solving.
- Use the sequence on screen as a progress indicator. Highlight the current move and let viewers follow the cube’s motion without having to read the face letters, `2`, or `'`.
- Explain the counting rule as “turning one face 90° or 180° counts as one move.” Keep metric names and Reid’s proof techniques off screen.

## Draft storyboard

| Time | Picture | Subtitles |
| --- | --- | --- |
| 0–16 sec | Reveal superflip in the dark. Move the 26 visible pieces outward from their slots and label the view “Diagram.” Light the corners, edges, and centers in turn, framing each group so the stickers are easy to count. | Superflip / 8 corners, 3 stickers each. / 12 edges, 2 each. / 6 centers, 1 each. |
| 16–30 sec | Hard-cut between still exploded views of solved and superflip from the same angle. Use the white–green edge and the adjacent centers to establish the slot, reveal the other edges, then pull the pieces back into the assembled superflip state. | Every piece is in its home slot. / Only the 12 edges are flipped. / The corners face the same way, and the centers are still on their own faces. |
| 30–40 sec | Use two shots starting from solved to show the same face turning 90° and 180°. Label each “1 move” when it stops. | Turn one face 90°. That’s one move. / Turn it 180°. That’s one move too. |
| 40–50 sec | Start from solved and display the full sequence. Make each actual turn in order at half a second per move, with the current symbol highlighted in sync. | Start with a solved cube. / Follow the highlighted move. |
| 50–56 sec | The ten-second scramble ends. Keep the sequence in place, hold on superflip, and move in toward the white–green edge. | Twenty moves make superflip. |
| 56–66 sec | Continue from the superflip state just reached. Keep the sequence in the same place with the same layout and symbols. Restart the highlight from the first move and continue at half a second per move until the cube is solved. | Same sequence. / Start again from the first move. |
| 66–76 sec | Fade the sequence out. Briefly cut between still views of the two endpoints of the passes from the same camera angle. Return to solved and light the same white–green edge slot. | Each edge flips again, and its stickers face the original way. / The cube is solved. |
| 76–85 sec | Hold on the assembled cube as Winter’s name and the year appear with the subtitles. | In 1992, Dik T. Winter gave another twenty-move solution. / Twenty moves are enough. |
| 85–98 sec | Cut back to stationary superflip and push slowly toward it. Reid’s name and the date appear with the subtitles. Hold on “20 moves minimum.” | In January 1995, Michael Reid proved that nineteen moves or fewer couldn’t solve it. / It was the first position proven to need twenty moves. |
| 98–108 sec | Hard-cut to another documented twenty-move position shown on cube20.org. Hold on its sticker pattern in the same spot. | This one also needs twenty moves. / Fewer than one in a billion, by estimate. / Over a hundred million found. |

## Visual direction

- Carry over episode 01’s dark set, warm key light, and cool rim light, with a dark reflective surface under the hero cube. Use lighting changes to make edges and stickers easier to read.
- Follow one hero cube throughout. Compare states with cuts from a matched camera angle. Keep the cube in the same reference orientation as the camera moves around it to reveal hidden edges.
- Keep the Western color scheme. With white on top and green in front, red is on the right, orange on the left, blue on the back, and yellow on the bottom. Model rounded cubies, sticker highlights, and gaps for close-ups. Keep the cube free of brand marks.
- Use one portrait shot plan for both portrait versions and lay out subtitles separately for each language. Recompose camera shots and text for the portrait safe area.

## Planned files

| Version | Entry point | Frame size |
| --- | --- | --- |
| Chinese landscape | `index.html` | 1920×1080 |
| Chinese portrait | `compositions/vertical.html` | 1080×1920 |
| English portrait | `compositions/vertical-en.html` | 1080×1920 |

This stage delivers the brief and fact-check notes in both languages. The three entry points are planned for production after storyboard approval.

## Decisions for the project owner

- Confirm the piece comparison in the exploded view and the sequence highlight. After approval of the brief, finalize the storyboard and prepare three sample frames, including at least one close-up of the hero cube.
- Confirm the 108-second pacing, the proposed audio without narration, and whether the closing should include both the estimated share and the number of positions already found.
- Decide whether to include end credits. If included, decide their length and content and whether to append them to the main film or deliver them separately.
