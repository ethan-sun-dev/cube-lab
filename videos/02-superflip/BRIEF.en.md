# 02 Superflip

[中文](BRIEF.md) | **English**

**Status: in development.** The main film will run 90–120 seconds. The draft storyboard runs 108 seconds. Planned versions are Chinese landscape, Chinese portrait, and English portrait. End credits are pending approval.

## In one sentence

An orderly-looking 3×3 cube has all twelve edges flipped in place and takes at least twenty moves to solve.

## What the film covers

A close-up of the white–green edge introduces the difference between position and orientation. The camera then follows the remaining edges around the hero cube. Seeing two stickers trade sides while the piece stays in the same slot shows why repeating the same sequence restores the cube. Two short face-turn shots define a move before the film explains what makes twenty the minimum. A twenty-move solution exists, and solutions of nineteen moves or fewer have been ruled out. A second documented twenty-move position closes the comparison and shows what made superflip historically significant. It was the first position proven to require twenty moves.

The counting rule comes before Reid’s result so viewers know what that number measures. Edge close-ups and comparisons between states explain self-inversion, leaving room for both parts of the twenty-move result and the other position. The overall maximum of twenty-six under a different counting rule stays in the fact-check notes.

## Audience

Anyone who has seen a 3×3 cube, including viewers who have never solved one. Sticker colors and adjacent centers explain position and orientation without requiring move notation. The film describes distance as “the fewest moves needed to solve the cube,” helping experienced cubers distinguish optimal move count from solving speed.

## Requirements

- Run 90–120 seconds. Cover the same facts in all three versions and compose shots and subtitles for each aspect ratio. The proposed audio uses music and effects with no narration. The story must also work with the sound off.
- Aim for a general audience. Explain that turning one face by 90° or 180° counts as one move before presenting twenty moves as a result.
- Base every actual face turn on the same state model used for verification. Label illustrations of position and orientation “Diagram” and use reachable sticker patterns for comparisons of full cube states.
- Generate the film frame by frame with HyperFrames and Three.js. Episode 02 is a standalone project with its own entry points, scene, and assets in its directory.

## Directions ruled out

- This episode will have no game.
- Skip the “scramble in twenty turns → superflip → solve in twenty turns” sequence and the step-by-step solve count used in episode 01. Open on superflip itself and keep the full sequence in the fact-check notes.
- Omit technical details of HTM and QTM and the search and proof techniques Reid used. Explain the counting rule and what it means to have a twenty-move solution while ruling out shorter ones.

## Draft storyboard

| Time | Picture | Subtitles |
| --- | --- | --- |
| 0–10 sec | The cube is already in superflip. In the dark, the camera slowly moves around it and pushes toward the white–green edge, revealing the mismatched colors. | Superflip / Every piece is in its usual slot. Can you see what changed? |
| 10–29 sec | Cut between the solved cube and superflip from the same angle. Use the adjacent centers to locate the white–green edge. Move around the cube to reveal all twelve edges, then let the light settle on the corners and centers. | The white–green edge is still between the white and green faces. / Its stickers have traded sides. / All twelve edges do this. The corners and centers are still in place, and the corners still face the right way. |
| 29–47 sec | In close-up, cut twice between still views of the solved cube and superflip. Highlight stickers and use arrows to illustrate the effect of applying the same sequence. Keep the edge slot aligned and label the view “Diagram.” | The first pass flips every edge. / Repeat the same sequence and each edge flips again, putting it back the right way. |
| 47–61 sec | Show a quarter turn and a half turn of the same face in separate shots, each starting from the solved state. Each ends with the label “1 move.” | What counts as a move? / Turn one face 90°. That’s one move. / Turn it 180°. That’s one move too. |
| 61–82 sec | Return to a stationary superflip cube. Push slowly along an edge as Reid’s name and the date appear, then hold on “20 moves minimum.” | A twenty-move solution was already known. / In January 1995, Michael Reid proved that nineteen moves or fewer couldn’t solve it. / It was the first position proven to need twenty moves. |
| 82–101 sec | Cut directly to another documented twenty-move position shown on cube20.org. Hold on its sticker pattern in the same spot. | This position also needs twenty moves. / These positions are estimated to make up less than one in a billion. / Over a hundred million have already been found. |
| 101–108 sec | Cut back to superflip and pass over the white–green edge again. End on a close-up with a center, an edge, and a corner in view. | Superflip. Twelve edges flipped in place. Twenty moves minimum to solve. |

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

- Approve the opening on the white–green edge and the use of state comparisons to explain self-inversion. After approval of the brief, finalize the storyboard and prepare three sample frames, including at least one close-up of the hero cube.
- Confirm the 108-second pacing, the proposed audio without narration, and whether the closing should include both the estimated share and the number of positions already found.
- Decide whether to include end credits. If included, decide their length and content and whether to append them to the main film or deliver them separately.
