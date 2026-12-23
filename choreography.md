# Choreography reference

Initial target: six seconds. All timings are tunable after visual review. Actions overlap where dependencies permit. Use real responsive geometry, not hardcoded screen coordinates.

| Time (s) | Agent | Action and visible result |
|---|---|---|
| 0.00–0.20 | Architect | Cursor enters with short velocity trail, settles at first anchor; a fine focus ring resolves. |
| 0.20–0.70 | Architect | Trace top and side guides from anchor points; crosshairs grow only at actual intersections. Publish geometry. |
| 0.70–1.35 | Layout | Drag heading and supporting-copy bounds; selection corners follow the drag endpoint. Alignment guide pulses once on snap. |
| 0.80–1.60 | Renderer | Trace visual bounds in parallel; draw three layer outlines from shared anchors. |
| 1.35–2.00 | Typography | Receive heading selection from layout; replace placeholder strokes with masked glyphs. Keep line breaks stable. |
| 1.60–2.50 | Renderer | Separate layer outlines in depth, introduce translucent surfaces and restrained perspective. |
| 2.00–3.10 | Typography | Resolve glyph focus from 4–8px blur to zero; reveal supporting text with shorter mask. |
| 2.50–3.50 | Materializer | Apply final dark material and luminous edge to the hero object; settle layers without bounce. |
| 3.50–4.15 | Verifier | Inspect real corners and baseline; brief guide pulse at each confirmed alignment. |
| 4.15–4.80 | Next-section agent | Select next-section boundary, then stop mid-task; small localized quota notice appears. No essential task fails. |
| 4.80–5.40 | All | Release selections, retract temporary guides toward anchors, dissolve cursors and notice. |
| 5.40–6.00 | Materializer | Settle final composition and hand off to optional ambient motion. Keep subtle next-section construction trace only. |

## Motion primitives

- Stroke growth: 250–500ms, anchored directional reveal; no center scaling unless symmetric by design.
- Cursor transit: 180–450ms, curved path with acceleration and deceleration; velocity-dependent directional trail, capped at a few pixels. No blur while stationary.
- Selection: drag-bound rectangle with 4–6px handles; ownership transfer is explicit and does not move the target.
- Alignment: 100–180ms pulse, localized to the guide; no repeated flashing.
- Typography: 350–650ms mask plus focus resolution; final text remains sharp and readable.
- Material: 500–900ms depth separation and perspective settlement; restrained reflection and edge glow.
- Interruption: freeze cursor, reduce luminosity, briefly show quota notice, dissolve. Never show a blocking error.
- Settlement: 300–600ms critically damped spring or equivalent ease-out; no conspicuous bounce.

## Reference and adaptation

Study https://github.com/willdphan/willphan-skills for wireframe reveal inspiration. Adapt choreography to native DOM, SVG, CSS, Canvas or existing motion tooling. Do not assume the repository provides a drop-in React component or copy code without checking its license.

## Review questions

Can a viewer tell what each agent accomplished? Does each line originate at a meaningful anchor? Are handoffs causally visible? Does blur communicate speed, focus or depth rather than obscure content? Does the finished interface exactly match the approved static composition? Is the next-section trace subtle and nonblocking?
