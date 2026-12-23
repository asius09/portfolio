# Beneath the Surface

The hero is a single editorial sheet. The headline and copy share a line on wide screens. Below 901 px the copy moves under the heading. At 700 px and below the heading steps down through three lines. The lower right crosshair belongs to a real button. Explore my work remains a native link to the existing project section.

## Implemented sequence

The document gate and Strict Mode-safe mount arm one opening. Architect, Grid and Anchor establish the frame. Layout measures the headline. Typography and Copy draw its line fragments and insert live type. Navigation and Interaction connect the header and hero controls. Verifier inspects the final headline baseline. At 5.22 seconds the agent preparing the project rail reaches its fictional quota. The remaining portfolio keeps working. This message is a visual cue with no dependency on any service.

The normal completion callback hands its geometry to the independent peel renderer. The automatic fold stays disabled until the full character set has decoded. The visitor may pull the corner left, click it or use Enter or Space. Scroll, resize, another input and page visibility changes cancel the effect. Reduced motion keeps the page static and makes the control expose the draft immediately. Without scripting the page retains its content and native links.

## Geometry and rendering

- `heroGeometry.ts` reads live boxes and text ranges in local CSS pixels. The opening and immediate peel share the returned snapshot. A manual pull remeasures the current layout.
- `opening.ts` owns the dependency table, six-second Motion clock and temporary styles. Its normal completion callback is separate from cleanup, so cancellation cannot accidentally start a peel.
- `peel.ts` builds a temporary Canvas 2D surface from DOM text metrics. Draft rectangles, handles and baselines come from the measured regions. The raster backing scale is capped. The lower corner turns around a diagonal cylindrical crease, with depth-dependent perspective, a shaded reverse side, contact shadow and a damped release. The DOM stays in place throughout. This is a geometric approximation of folded paper. Font rasterization inside a bend can differ from browser text.
- `Sequence.tsx` binds replay, interruption, reduced motion and disposal. The paper renderer stops after release and the character clock stops after the reaction. The existing section observers continue independently.

## Luffy artwork handoff

The active set in `src/lib/characterAssets.ts` uses eight transparent body poses and two separate hands adapted from the supplied references. The WebP frames live in `public/luffy`. Pass null to bindCharacter to disable the automatic appearance and fold. A failed or late decode skips that run. Explicit replay can use subsequently decoded frames.

Export transparent local PNG or WebP files with consistent proportions, facing the lower right grip. Use at least 3× resolution. The renderer scales 100 design units to 56 CSS pixels on desktop and 43 on narrow heroes. Set each frame’s height in design units, including transparent padding. Keep the same physical scale across crops. All anchors are fractions of the full image measured from its top left.

- Set `pivot` between the feet or at the sitting contact. Set `shoulder` at the center of the arm socket. Omit the extending arm from poses with a separate hand. Draw the other arm normally.
- Supply separate open and gripping hands. Mark `wrist` where skin meets the hand and `contact` where the fingers meet the corner. Keep wrist overlap under the hand. Match skin, outline, natural arm width and rest length in the manifest.
- The hand rotates about contact. The arm joins the transformed shoulder and wrist with a quadratic curve that straightens and narrows with stretch. The grip follows the last projected paper strip until release. The paper recoils independently.
- Each pose takes an ordered nonempty frame list. Replace a single source or adjust its anchors independently. Frames share the pose time evenly. Use a complete body with `hand: null` once the arm has retracted.

| Seconds after 0.94 s pause       | Pose      | Artwork                                           |
| -------------------------------- | --------- | ------------------------------------------------- |
| 0–0.31                           | reaching  | Open hand from the right                          |
| 0.31–0.55                        | grabbing  | Fingers close on crosshair                        |
| 0.55–1.07                        | launching | Grinning flight, free hand on hat                 |
| 1.07–1.23                        | landing   | Compress onto rail                                |
| 1.23–1.48                        | skidding  | Surprised slip, grip stays closed                 |
| 1.48–2.50                        | pulling   | Strain against lifted sheet                       |
| 2.50–3.18                        | releasing | Open fingers, retract for 220 ms, then whole body |
| 3.18–4.74                        | reacting  | Embarrassed grin and head scratch                 |
| 4.74 onward                      | idle      | Hold final frame                                  |
| First downward scroll past 12 px | sleeping  | Sit and lower hat over face in 460 ms             |

Scroll cancels the mesh and lands the sleeping pose directly if already offscreen. Replay resets the rig. Reduced motion suppresses it. When replacing frames, recheck shoulder seams, reaction lettering and rail contact at both responsive sizes.

## Verification

Capture cold and warm reloads before navigation. Confirm that new documents start blank, an interrupted timeline never launches an automatic fold, and a full cycle restores exact resting bounds. Inspect the silhouette at the crease and at maximum pull. Test drag with a held pointer, keyboard activation, scroll while pulling, reduced motion and scripting disabled. Profile separately from screencasting. The empty viewport and delayed project reveal can move the largest contentful paint well beyond the first meaningful interaction.

### Pull mechanics

The automatic fold follows the jump. At 1.48 s the feet brace and the arm takes up slack. At 1.82 s the push-off starts a gravity-driven arc. Horizontal braking turns the body back toward the rail. At 2.50 s the fingers release and horizontal velocity stays continuous through the tumble. At 3.18 s the feet touch down and friction arrests the slide.

The jump is an authored trajectory. The sheet uses a one-dimensional spring and damper integrated at 240 Hz along the responsive crease normal. Only positive arm extension applies force. The renderer returns the projected grip after perspective correction, keeping the fingers on the paper until release. Manual dragging keeps its original crease angle. Tune the trajectory and stiffness in `src/lib/pullPhysics.ts` and check both viewport sizes for early saturation.
