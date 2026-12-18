# Choreography reference

Initial target: six seconds. All timings are tunable after visual review. Actions overlap where dependencies permit. Use real responsive geometry, not hardcoded screen coordinates.

| Time (s) | Agent | Action and visible result |
|---|---|---|
| Before paint | Document | Arm one fresh run in the head. Preserve server layout. Only the canvas background may paint. |
| 0.00–0.22 | Document | Empty viewport. Keep all components, guides and downstream content out of paint. |
| 0.22–0.94 | Architect | Approach the origin, register it and draw the top edge with the cursor from 0.42 to 0.88. |
| 0.34–1.31 | Grid | Drop the left rail from the same origin. Turn at 0.78 and traverse the lower edge. |
| 0.94–1.42 | Anchor | At the registered upper right, descend to the lower right. Resolve the last crosshair at 1.34. |
| 0.94–1.65 | Layout | After Architect, drag the heading bounds and register their dimensions. |
| 1.32–3.44 | Copy | After Grid, set the actual introduction bounds, trace each wrapped line and write from 2.52. |
| 1.65–3.65 | Typography | After Layout, cross the lower edge, draw baselines, then reverse direction to insert the headline from 2.13. |
| 2.90–3.86 | Layout | Register the measured masthead targets. Only start revealing the header at 3.22. |
| 3.25–4.18 | Interaction | Traverse the work link and corner control. Register each before its text. |
| 4.18–4.82 | Verifier | Once text, links and navigation are complete, inspect the last measured headline baseline. |
| 4.82–5.78 | Layout | Prepare the next boundary. Any brief-specific interruption stays on this rail and cannot delay settlement. |
| 5.78–6.00 | Settlement | Arm existing section observers, retract construction marks and restore the live DOM. |

## Precision and timing

Use normalized smoothstep progress for a drag. Its tip and frame corner must be driven by the same scalar. Bound the directional trail using distance, duration and the derivative of smoothstep. It vanishes at rest. Draw width and height in unscaled CSS pixels above the frame only when there is room. Use one 160 ms intersection snap at each edge arrival.

For type, collect live text fragments before the first stroke. Delay consecutive lines by 65 ms. Draw each dashed baseline in 280 ms. Never render outlined glyphs on the empty canvas. Keep focus treatment local and stop filtering after insertion. Test a two-line wide heading and three-line compact heading. Inspect word spacing and line endings at the final mask edge.

For navigation, compute target offsets from the header’s actual leading edge. Short brackets precede each link. Keep the hero controls keyboard-operable, even when an interruption settles the intro early.

For optional effects, transfer the measured snapshot only from the normal completion callback. Inspect the first, maximum and released geometries and verify that no draft remains after cancellation. Do not put narrative-specific assets in this shared skill.

## Scroll handoff

After verification, Layout closes the project boundary. At 5.00 s or on early input, arm independent first-entry observers for the remaining sections. Begin when 18% of the section intersects the viewport. If that fraction cannot fit or a control already has focus, show the section immediately. Never queue offscreen work ahead of a visible destination.

| Section | Asset owner and target | Typography target | Relationship |
|---|---|---|---|
| Featured | Renderer on the visible project mask | Title, summary and actions of that slide | Sweep right, never measure a hidden slide |
| Experience | Layout on the SVG enclosing the layers | Dates, roles and education rows | Unfold down while the native scroll transform controls layer separation |
| Engineering | Engineering on the live canvas | Heading, explanation and stack control | Mask the whole wave surface including its background |
| Contact | Verifier on the invitation | Closing heading | Draw down the contact column as the heading resolves alongside it |

### Local clock

Use one 1050 ms linear clock per section. Times below are fractions of that clock. Normalize each interval with `p = clamp((t-start)/duration,0,1)`. Use `p*p*(3-2*p)` for smooth spatial progress. A stalled clock must release everything after 2000 ms.

| Local time | Owner | Output |
|---|---|---|
| 0–0.07 | Asset | Enter at the measured origin. Keep frames and glyphs invisible. |
| 0.07–0.55 | Asset | Drag the four-handle frame and dashed midlines. Use the full eased distance on the primary axis and clamp three times that distance on the other axis. The tip and corner share coordinates. |
| 0.07–0.31 | Asset | Register the section number, supporting controls and vertical rail. |
| 0.24–0.73 | Asset | Sweep the real component behind the selection. Move the scan edge along the mask with endpoint circles and opacity sin(π × progress). Keep the dimension ruler above the frame from 0.22 to 0.72 when width permits. |
| 0.61–0.81 | Asset | Withdraw the frame and operator. Keep the underlying hit targets intact. |
| D | Typography | Enter at the copy origin. D is 0.14 for wide sections and 0.29 at widths up to 700 px. |
| D+0.06 to D+0.30 | Typography | Sweep measured fragments. Delay each by 0.09 times its relative vertical position and draw over 0.18. Omit fragments under 8 px and those beyond the text box. |
| D+0.26 to D+0.62 | Typography | Move down the measured right edge. Reveal the live copy top to bottom and withdraw the dashed baselines. |
| D+0.70 to 1 | Both | Remove temporary nodes and properties. Unobserve the section so reverse scrolling leaves the final design stable. |

### Playback review

Inspect the overlap near 0.45 and 0.65 on both sides of the 700 px breakpoint. Check that the narrow experience illustration and timeline can share a row. Scrub the hero at 0.22, 0.42, 1.34, 1.74, 2.13, 2.52, 3.22, 4.25, 5.22 and 5.78 seconds. In a separate recording scroll while only the headline guides exist. Use the actual native page and include the return journey.

Verify slow scroll, rapid jumps during the opening, reverse scroll, and keyboard focus. Each visited section finishes once. No new content or static redesign.

## Lifecycle acceptance

No persistent completion flags or returning-visit shortcut. Every new document starts empty and constructs exactly once. Internal navigation and Strict Mode effect replay must not duplicate the timeline. A deliberate replay resets it. User interruption, reduced motion, failed initialization and stalled animation must resolve to the usable final state. Bound startup and active recovery separately.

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

Can a viewer tell what each agent accomplished? Does each line originate at a meaningful anchor? Are handoffs causally visible? Does blur communicate speed, focus or depth rather than obscure content? Does the finished interface exactly match the approved static composition? Is the next-section trace subtle and nonblocking?

### Compact label check

At 360 CSS px and below, reserve separate vertical lanes for the Experience labels. Move Layout above its small illustration and Typography below its pointer. Check the overlap window at 40–70% of the local clock while scrolling. Keep both pointer tips on the original measured geometry. Verify the labels never widen the document and disappear before the section settles.
