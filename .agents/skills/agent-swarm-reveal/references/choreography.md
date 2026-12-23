# Choreography reference

Use one score from 0 to 6. Multiply these cue times by 2.4/6 for automatic playback and 5.2/6 for Replay. Both modes start blank and use identical materialization masks. Navigation draws location and availability guides at 3.01 and inserts their text at 3.32. Only the mast and intro participate.

The first mark is a four-column matrix at the top-left intersection. Each column contains four points and leads the previous one by 100 ms. Keep it visible through the architect’s approach. The first snap replaces it at cue 0.42. Use the same easing on both sides of a handoff. Never tie these cues to network progress.
All timings are tunable after visual review. Actions overlap where dependencies permit. Use real responsive geometry, not hardcoded screen coordinates.

| Time (s) | Agent | Action and visible result |
|---|---|---|
| Before paint | Document | Arm one fresh run in the head. Preserve server layout. Hide only the unbuilt guides. |
| 0.00–0.22 | Document | Registration scan. Keep the page usable. |
| 0.22–0.94 | Architect | Approach the origin, register it and draw the top edge with the cursor from 0.42 to 0.88. |
| 0.34–1.31 | Grid | Drop the left rail from the same origin. Turn at 0.78 and traverse the lower edge. |
| 0.94–1.42 | Anchor | At the registered upper right, descend to the lower right. Resolve the last crosshair at 1.34. |
| 0.94–1.65 | Layout | After Architect, drag the heading bounds and register their dimensions. |
| 1.32–3.44 | Copy | After Grid, set the actual introduction bounds, trace each wrapped line and write from 2.52. |
| 1.65–3.65 | Typography | After Layout, cross the lower edge, draw baselines, then reverse direction to insert the headline from 2.13. |
| 2.90–3.86 | Layout | Register the measured masthead targets. Release header brackets from 3.22. |
| 3.25–4.18 | Interaction | Traverse the résumé, email and work row, then the corner control. Register each before its text. |
| 4.18–4.82 | Verifier | Once text, links and navigation are complete, inspect the last measured headline baseline. |
| 4.82–5.78 | Layout | Prepare the next boundary. Any brief-specific interruption stays on this rail and cannot delay settlement. |
| 5.78–6.00 | Settlement | Retract construction marks and restore the live DOM. |

## Precision and timing

Use normalized smoothstep progress for a drag. Its tip and frame corner must be driven by the same scalar. Bound the directional trail using distance, duration and the derivative of smoothstep. It vanishes at rest. Draw width and height in unscaled CSS pixels above the frame only when there is room. Use one 160 ms intersection snap at each edge arrival.

For type, collect live text fragments before the first stroke. Delay consecutive lines by 40 ms. Grow each measured skeleton with a dashed baseline in 280 ms. Never render outlined glyphs on the empty canvas. Keep focus treatment local and stop filtering after insertion. Test a two-line wide heading and three-line compact heading. Inspect word spacing and line endings at the final mask edge.

For navigation, compute target offsets from the header’s actual leading edge. Short brackets precede each link. Keep the hero controls keyboard-operable, even when an interruption settles the intro early.

For optional effects, transfer the measured snapshot only from the normal completion callback. Inspect the first, maximum and released geometries and verify that no draft remains after cancellation. Do not put narrative-specific assets in this shared skill.

## Hero boundary

Close the bottom hero seam. Keep subsequent sections in natural flow throughout. Never register section observers for this effect. Preserve native section interactions and scroll.

## Lifecycle acceptance

No persistent completion flags or returning-visit shortcut. Each eligible document starts with an empty canvas and constructs once. Skip construction on restored scroll and direct section visits. Internal navigation and Strict Mode effect replay must not duplicate the timeline. A deliberate replay resets it. User interruption, reduced motion, failed initialization and stalled animation must resolve to the usable final state. Bound startup and active recovery separately.

Record before navigation. For each build capture a direct visit, five consecutive normal reloads and five consecutive hard reloads using browser cache bypass. Include cold and warm caches. Inspect each captured frame against the table. Distinguish the outgoing document from first paint using navigation timestamps. Record the new time origin, phase order and start/end counts. Reject flashes of any unowned content, even a single frame.

## Motion primitives

- Stroke growth: 250–500ms, anchored directional reveal; no center scaling unless symmetric by design.
- Cursor transit: 180–450ms, curved path with acceleration and deceleration; velocity-dependent directional trail, capped at a few pixels. No blur while stationary.
- Selection: drag-bound rectangle with 4–6px handles; ownership transfer is explicit and does not move the target.
- Alignment: 100–180ms pulse, localized to the guide; no repeated flashing.
- Typography: 350–650ms mask plus focus resolution; final text remains sharp and readable.
- Material: 500–900ms depth separation and perspective settlement; restrained reflection and edge glow.
- Handoff: complete the rail, then let the next owner draw directly on the measured asset. Keep any approved interruption localized to nonessential preparation.
- Settlement: 300–600ms critically damped spring or equivalent ease-out; no conspicuous bounce.

## Reference and adaptation

Study https://github.com/willdphan/willphan-skills for wireframe reveal inspiration. Adapt choreography to native DOM, SVG, CSS, Canvas or existing motion tooling. Do not assume the repository provides a drop-in React component or copy code without checking its license.

## Review questions

Can a viewer tell what each agent accomplished? Does each line originate at a meaningful anchor? Are handoffs causally visible? Does blur communicate speed, focus or depth rather than obscure content? Does the finished interface exactly match the approved static composition? Is the hero seam subtle and nonblocking?

### Generating the hero

Use the transitions UI generation skeleton phases on one 2400 ms automatic clock. After the first anchor, sweep a sparse dot field inside the measured hero. Draw the rails, then trace individual text fragments using their actual font heights and the separate rectangles of every action. Match pill radii. Never substitute a uniform bar for a heading or merge adjacent buttons. Compute the scan front in parent pixels, subtract each fragment offset and divide by its width before clipping the draft. Remove the field as the type resolves. Verify the smallest and largest fonts, multi-line copy and wrapped buttons.

Continue with product evidence, contribution history, experience, tools, a concrete engineering case and contact. Let each section respond to its own input without a second loader.
