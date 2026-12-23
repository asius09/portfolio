---
name: agent-swarm-reveal
description: Design, implement, and verify a deterministic autonomous-agent wireframe-to-UI construction sequence for a minimal portfolio. Use for agent cursor choreography, structural line drawing, materialization, localized blur, quota interruption, and responsive opening motion.
---

# Agent Swarm Reveal

## Scope and workflow

Inspect the repository, current branch, dirty files, actual UI and motion dependencies before editing. Preserve existing content and functionality. Work only on the approved isolated branch; never merge or deploy. For Phase 01, modify only the opening experience and reusable primitives. Read `references/choreography.md` before implementation.

1. Inventory real DOM targets and their responsive bounds. Capture baseline screenshots.
2. Specify a dependency graph and a time-coded storyboard, including each line, cursor, selection, handoff and material transition.
3. Implement a deterministic timeline and geometry adapters. Use existing motion libraries where practical.
4. Implement the opening, interruption and final settlement; keep the underlying UI usable throughout.
5. Inspect real browser playback, refine at least twice, and report actual verification evidence and limitations.

## Creative contract

The agents are autonomous task executors, not human collaborators. Every cursor action must produce or inspect an artifact. No random cursor paths, generic loading screen, terminal dashboard, fake progress meter or unrelated visual decoration. Use the approved minimal warm-white canvas, near-black typography, hairline borders and crosshairs. Temporary construction marks disappear after their purpose is fulfilled. Use localized luminosity and blur; preserve crisp final typography. The opening and final UI share the same physical geometry.

## Execution model

Represent each task with an ID, owner, dependencies, target, start/end time, action and completion condition. Example dependency graph: architect → layout → typography; architect → renderer; typography + renderer → materializer → verifier. A quota interruption cancels only a nonessential next-section preparation task. All essential hero tasks complete. The quota event is fictional; never imply real inference or actual agent activity at runtime.

Use stable element identifiers and measure geometry after layout/font readiness without blocking content. Recompute on resize or settle immediately if geometry changes mid-sequence. Separate decorative overlays from semantic DOM; overlays must be aria-hidden and pointer-events:none. Never duplicate accessible headings. Prefer FLIP/shared geometry for materialization. Use a single timeline clock, not loosely coordinated timers. Replay must reset all state and cancel previous animations.

## Motion quality

Use directional line growth, intersection crosshairs, cursor velocity blur, drag-bound selections, ownership handoffs, masked typography resolution, perspective layers, subtle edge glow and critically damped settlement. Blur must be localized and temporary. Cursor labels remain legible. Do not animate layout properties every frame when transforms suffice. Cap device pixel ratio and particle budgets where applicable. Pause ambient rendering offscreen and when hidden. Clean up observers, listeners, animation frames and GPU resources.

## Accessibility and performance

Render real content immediately. Do not hide the page behind an overlay, lock scrolling, delay navigation or wait for inference. If interaction or scroll interrupts the intro, settle to the final state. Reduced motion skips construction and shows the finished UI. Use session-scoped replay policy and an optional explicit replay control. Provide static fallback if JavaScript or rendering fails. Preserve SEO and keyboard navigation. Measure rather than claim 60fps or Core Web Vitals compliance.

## Verification gates

Inspect desktop and mobile browser playback at the timeline checkpoints in the reference. Confirm every action corresponds to a real target, dependencies are respected, quota interruption cannot break functionality, and final geometry matches the approved design. Test replay, rapid navigation, resize, reduced motion, keyboard access and scroll interruption. Capture screenshots and recordings when available; report unavailable checks honestly. Run existing build, lint and relevant tests. Stop after the approved phase.
