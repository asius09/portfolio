---
name: agent-swarm-reveal
description: Design, implement, and verify a deterministic autonomous-agent wireframe-to-UI construction sequence for a minimal portfolio. Use for agent cursor choreography, structural line drawing, materialization, localized blur, section handoffs, and responsive opening motion.
---

# Agent Swarm Reveal

## Scope and workflow

Inspect the repository, current branch, dirty files, actual UI and motion dependencies before editing. Preserve existing content and functionality. Work only on the approved isolated branch; never merge or deploy. Establish the approved static composition first. Limit changes to the scope of the active brief. Preserve existing section behavior outside that scope. Read `references/choreography.md` before implementation.

1. Inventory real DOM targets and their responsive bounds. Capture baseline screenshots.
2. Specify a dependency graph and a time-coded storyboard, including each line, cursor, selection, handoff and material transition.
3. Implement a deterministic timeline and geometry adapters. Use existing motion libraries where practical.
4. Implement the opening, section handoffs and final settlement; keep the underlying UI usable throughout.
5. Inspect real browser playback, refine at least twice, and report actual verification evidence and limitations.

## Creative contract

The agents are autonomous task executors, not human collaborators. Every cursor action must produce or inspect an artifact. No random cursor paths, generic loading screen, terminal dashboard, fake progress meter or unrelated visual decoration. Use the approved minimal warm-white canvas, near-black typography, hairline borders and crosshairs. Temporary construction marks disappear after their purpose is fulfilled. Use localized luminosity and blur; preserve crisp final typography. The opening and final UI share the same physical geometry.

## Execution model

Represent each task with an ID, owner, dependencies, target, start/end time, action and completion condition. Use the dependency graph in the choreography reference. A simulated interruption may affect optional work only after verification. Keep it local to its owner and independent of actual service state. Never withhold essential content or change a real request because of a story event.

Use stable element identifiers and measure geometry after layout/font readiness without blocking content. Recompute on resize or settle immediately if geometry changes mid-sequence. Separate decorative overlays from semantic DOM; overlays must be aria-hidden and pointer-events:none. Never duplicate accessible headings. Prefer FLIP/shared geometry for materialization. Use a single timeline clock, not loosely coordinated timers. Replay must reset all state and cancel previous animations.

## First paint and reloads

- Keep semantic HTML in layout. Use initial route CSS to suppress finished hero and mast pixels while pending. Install the first frame synchronously before releasing that guard. Never leave keyboard focus hidden.
- Arm one pending marker per top-level homepage load before paint. Show a tiny four-column registration scan at the first intersection after the module starts. Retire it when the first rail attaches. Use CSS negative delays for the shared pulse and no layout reads per dot.
- Consume the marker in a cancellable frame after mount. Strict Mode cleanup cancels unstarted frames. Never persist completion. A reload at the top starts fresh. Deep links, restored scroll, input, page hide and reduced motion release immediately without a late replay.
- Use the same wireframe-first masks on automatic runs and Replay. Measure every row including metadata. Labels must occupy free space, especially between copy and controls. Check the longest font and wrapped lines.
- Failure must always leave usable HTML. Give bootstrap and active playback separate deadlines.

## Ownership and responsive geometry

Use the repository implementation as the executable specification. Inspect these files together before changing timing.

- `src/app/layout.tsx` and `src/app/globals.css` own the document gate. Keep it independent of the selected font, theme and visit history.
- `src/components/section/Sequence.tsx` owns mounting, user interruption and explicit replay. The React tree contains one inert cursor template per task. Use a separate visual owner for each independent artifact, never duplicate the semantic content.
- `src/lib/opening.ts` owns the dependency graph and single normalized 0–6 clock. Add the task and completion test before adding a cursor. Give each owner an entry point, a measured endpoint and a reason to leave. A task may share an owner with an earlier task after the earlier cursor retires.
- `src/lib/heroGeometry.ts` measures one snapshot in local CSS pixels. Each region supplies a node, position, size and text fragments. Use the exact same snapshot for the opening and any immediate secondary effect. A later user gesture takes a fresh snapshot. Preserve the live DOM as the authority for hit testing and final layout.
- `src/lib/wireframe.ts` measures text fragments. Preserve explicit line breaks, inline spans and natural wraps. Use a text-node Range and merge fragments on a common baseline. Do not approximate the second line as a fraction of the first. Recompute at the next construction when the font or viewport changes.
- Limit construction to the mast and hero. Never hide later sections, replay their construction on scroll or attach loaders to the footer. Use measured skeletons with a 40 ms stagger, a gentle pulse and a shared mask edge. Exchange the skeleton and copy over approximately 400 ms with 2 px localized cross-blur. Preserve all layout dimensions.
- `src/components/section/opening.css` owns transient masks and guides. Remove every construction-only custom property when the task finishes. Never leave a clipped focus ring, a hidden link or a new stacking context in the settled site.

### Add or change a target

1. Record the resting rectangle at 320, 375, 768, 1024 and 1440 CSS pixels. Check both themes and the longest available copy. Note whether the artwork sits beside, above or inside the text column.
2. Read all target bounds before writing styles. Subtract the containing block origin from viewport coordinates. Preserve subpixel coordinates and use the SVG viewport for a group of transformed layers. Skip missing, hidden and zero-size targets safely.
3. Choose one drag axis from the composition. Trace a frame from its origin. Position the cursor tip at the moving corner and let the fill follow it. A measurement guide must terminate on a measured text fragment, edge or centerline. Give only draggable frames handles.
4. Stagger the second owner so its first mark is legible. Move labels inwards near the right edge and place asset labels above the pointer when copy is below it. Use distinct colors for concurrent jobs. If narrow columns overlap, separate their busiest moments before reducing the label size.
5. Inspect frames at entry, first stroke, handoff, half-fill and release. Compare the settled layout to a reduced-motion capture. Reject label collisions, content visible before its guide, ghost borders, viewport overflow and duplicate tasks on reverse scroll.

### Precision pass

For each visible mark, identify the underlying measurement and the frame in which it must vanish. Never add static noise to simulate complexity.

| Mark | Source of truth | Invariant |
|---|---|---|
| Width × height | Current drag extents in CSS pixels | Round only the displayed numbers. Keep labels outside scaled frames. Suppress below 108 px of width. |
| Dotted type silhouettes | Text-node ranges in the rendered font | Preserve each line’s offset and length. Progress by vertical position and erase behind the live text. |
| Surface boundary | Live DOM geometry in the same coordinate frame as the guides | Align selection edges, mask boundaries and projected content. Never substitute an unrelated draft. |
| Header brackets | Rectangles of the brand, anchors and theme button | Enter behind the navigation cursor. Dissolve into each control. Never draw placeholder words. |
| Moving scan edge | Exact mask progress of the asset | Move across the unclipped overlay. Attach endpoint circles to the mask boundary. They must disappear at both endpoints. |
| Snap markers | Origin and corners of the measured selection | Use a single local pulse, never a flashing global highlight. |

For a new custom asset, inspect its source geometry first. Derive the draft from the final shape when possible. Use a mask and measured bounds for a screenshot. Never draw fictional product controls on top of a photograph. Use a shared edge to exchange the line drawing for final pixels. Keep annotations outside of clipped surfaces and pointer hit testing.

Keep labels legible in the busy frames. In the compact experience row the art occupies the upper right corner. Anchor Typography to the first measured date instead of the full column width. Inspect at 320 and 375 px while both agents are active. Verify the viewport has no horizontal overflow. At desktop width, inspect the negative space between heading and artwork and check for tools straying across columns. In dark mode use theme ink and paper for guides.

### Interruptions and recovery

Scrolling transfers control to the sections already in view. Do not lock the wheel, seek the opening backwards, or queue animations for skipped sections. A user activating a real control must get its normal result on that same input. A focused section settles immediately. A resize ends an active drag so stale coordinates cannot keep drawing. On reduced-motion changes, cancel active clocks, disconnect observers and remove waiting states. Missing observer support must leave the document readable.

Bootstrap expires after 2.4 seconds and active playback after eight seconds. These are recovery paths only. Never use them for sequencing. A successful sequence always ends with a complete working page. Only normal completion can start optional secondary motion. Cancellation and watchdog recovery must skip it.

## Shared geometry and secondary rendering

1. Derive every anchor from a visible node, a line fragment or a real intersection. Never assume the title wraps the same way on two devices. Measure from the containing block, excluding viewport scroll offsets. Keep all units in CSS pixels until allocating the raster buffer.
2. Register the surface and draft before any deformation. A selected region must match the same node at both endpoints. Keep a separate execution clock and never use a screenshot as the live page. Sample actual font metrics, theme colors and line lengths if a renderer needs a text texture.
3. On resize, theme change, page hide, keyboard input or navigation, restore immediately. Outside the active effect, leave no compositing canvas, hidden control, style override, animation callback or frame loop. A decorative overlay is always inert. The initiating control remains a real, focusable element.
4. Separate automatic motion from deliberate interaction. Reduced motion skips the entire automatic sequence. If an alternate layer conveys useful information, provide an instant user-initiated view. Never capture wheel or vertical touch scrolling to advance the timeline.
5. Verify that a normal completion can start a later effect exactly once and a canceled run cannot. Check the resting page against a static capture, including the hit areas under the effect.

## Motion quality

Use directional line growth, intersection crosshairs, cursor velocity blur, drag-bound selections, ownership handoffs, masked typography resolution, perspective layers, subtle edge glow and critically damped settlement. Blur must be localized and temporary. Cursor labels remain legible. Do not animate layout properties every frame when transforms suffice. Cap device pixel ratio and particle budgets where applicable. Pause ambient rendering offscreen and when hidden. Clean up observers, listeners, animation frames and GPU resources.

## Accessibility and performance

Server-render real content immediately. Reveal each component after its agent draws its guides. Do not hide the page behind an overlay, lock scrolling, delay navigation or wait for inference. If interaction or scroll interrupts the intro, settle to the final state. Reduced motion skips construction and shows the finished UI. Every eligible top-of-page load runs one automatic construction. An explicit replay control may start another run on request. Provide static fallback if JavaScript or rendering fails. Preserve SEO and keyboard navigation. Measure rather than claim 60fps or Core Web Vitals compliance.

## Verification gates

Inspect desktop and mobile browser playback at the timeline checkpoints in the reference. Confirm every action corresponds to a real target, dependencies are respected, section handoffs preserve functionality, and final geometry matches the approved design. Test replay, rapid navigation, resize, reduced motion, keyboard access and scroll interruption. Scroll during construction and after settlement on desktop and mobile. Verify each visible owner precedes its mask, skipped regions remain usable, and revisiting sections leaves no duplicate cursors. Browser reload verification is mandatory. In each of development and production record at least five consecutive normal reloads and five consecutive cache-bypassing hard reloads. Include cold and warm caches. Begin recording before navigation. Check document identity, first paint, agent-before-output timing, one start and one completion, and final geometry. Inspect every captured frame and retain recordings with per-run evidence. A direct visit, replay button, build or unit test cannot substitute for reload coverage. Report any missing evidence. Collect a browser trace separately from screen capture. Report viewport, frame intervals, shifts, paint times and any missed targets. Distinguish animation-frame callbacks from presented frames. Run existing build, lint and relevant tests. Stop after the approved phase.

### Generating the hero

Use the transitions UI generation skeleton phases on one 2400 ms automatic clock. After the first anchor, sweep a sparse dot field inside the measured hero. Draw the rails, then trace individual text fragments using their actual font heights and the separate rectangles of every action. Match pill radii. Never substitute a uniform bar for a heading or merge adjacent buttons. Compute the scan front in parent pixels, subtract each fragment offset and divide by its width before clipping the draft. Remove the field as the type resolves. Verify the smallest and largest fonts, multi-line copy and wrapped buttons.

Continue with product evidence, contribution history, experience, tools, a concrete engineering case and contact. Let each section respond to its own input without a second loader.
