# 01 God's Number: facts and sources

[中文](SOURCES.md) | **English**

Checked 2026-12-07. cube20.org could not be reached directly that day, so the Internet Archive snapshot of 2026-12-02 was used. The state count, the 1-in-12 figure and "1.37 trillion years" were also computed in code; the 20 moves in the film were verified with `tools/verify.mjs`.

## What the film says

| Claim | Verdict | Source |
| --- | --- | --- |
| The 3×3×3 cube has 43,252,003,274,489,856,000 states (about 43 quintillion) | True. Equals 8!·3⁷·12!·2¹¹÷2. Convention: centers fixed, whole-cube orientation not counted | cube20.org; abstract of the Rokicki et al. paper |
| However scrambled, it can be solved in at most 20 moves | True, but say what a move is: a 90° or 180° face turn each count as one. If a 180° turn counts as two, the number is 26 (proved in 2014) | cube20.org; cube20.org/qtm |
| It was worked out in 2010 | True: announced July 2010 by Rokicki, Kociemba, Davidson and Dethridge. The paper only appeared in 2013 (SIAM J. Discrete Math. 27(2)) | cube20.org; tomas.rokicki.com/rubik20.pdf |
| The 20 scrambling moves in the film produce the "superflip": every piece in place, all 12 edges flipped | True. Formula `U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2`; doing it again solves the cube | Wikipedia "Superflip"; this project's `tools/verify.mjs` |
| The superflip really needs 20 moves | True. Michael Reid proved it in January 1995; it was the first position proved to need 20 moves | cube20.org |
| Looking at one state per second would take 1.37 trillion years, about 100 times the age of the universe | True. Computed as 1.3706×10¹² years; divided by 13.8 billion years that is about 99, so say only "about 100 times" | Own calculation |
| From any state, every state is reachable within 20 moves | True. "At most 20 moves" is the distance between any two states, not only the distance to the solved state | Follows directly from the result above |
| Colors: with white on top and green in front, red is right, orange left, blue back, yellow bottom | True; this is the common Western color scheme | standards.cubing.net; WCA Regulation 4d1 |

## Things not to say

1. "20 moves" without saying what counts as a move.
2. "Computers found the shortest solution for every state." The proof only found, for every state, a solution of at most 20 moves; it did not compute each optimum.
3. "Google's supercomputers ran for 35 years." 35 CPU-years is the equivalent on one desktop machine; in reality idle Google machines finished in a few weeks, and the hardware was not disclosed.
4. "Most states need 20 moves." The vast majority need 17 or 18 (about 95%); roughly 1 in 90 billion needs 20.
5. "Exactly 490 million states need 20 moves." That is an estimate; nobody knows the exact number.
6. "The superflip is the hardest" or "the only state that needs 20 moves." Hundreds of millions of states are estimated to need 20.
7. "Expert humans also solve in 20 moves." Methods humans can memorize usually take 40+ moves; speedcubing is a race against time.
8. Never show the official Rubik's logo. The Chinese version just says "魔方" (magic cube); the English title uses RUBIK'S CUBE, a common descriptive way to name the puzzle.

## Simplifications on screen

- The 20 rings are schematic. Ring 1 holds 18 states. Each of rings 2–17 holds roughly 11–13 times as many states as the one before. Ring 18 is the largest, with about 2.4 times as many states as ring 17 and about two thirds of all states. Rings 19 and 20 are smaller again. The picture arranges the rings by circumference and can't show true proportions, so it is labeled "schematic". The outermost ring is drawn sparse on purpose, matching "very few really need 20 moves". Ratios are calculated from the [distance distribution at cube20.org](https://www.cube20.org/).
- In the captions, “n moves away” means that reaching a state takes a minimum of n moves.
- The small cubes are colored at random as stand-ins for "other states"; not every one is guaranteed to be reachable. Every move of the hero cube is real.

## Spare facts (unused in this 77-second version, re-check before using)

- The cube was invented in 1974 by Ernő Rubik in Budapest; his own first solve took about a month (secondary sources: Wikipedia, Popular Science 2020-09-25).
- Taken apart and reassembled at random, only 1 in 12 assemblies is solvable.
- Speedcubing records (as of December 2026, all set that year; re-check before using): single 2.51 s (Xuanyi Geng, October 2026, Guangzhou); average 3.51 s (Yiheng Wang, June 2026, Hefei); robot 0.081 s (Mitsubishi Electric, certified by Guinness 2026-11-26). Sources: WCA official API, Guinness World Records page.

## Source URLs

- https://web.archive.org/web/20261202192210/https://www.cube20.org/
- https://web.archive.org/web/2026/https://www.cube20.org/qtm/
- https://tomas.rokicki.com/rubik20.pdf
- https://en.wikipedia.org/wiki/Superflip
- https://en.wikipedia.org/wiki/Optimal_solutions_for_the_Rubik%27s_Cube
- https://standards.cubing.net/draft/1/fundamental-cube-terms/
- https://www.worldcubeassociation.org/api/v0/records
