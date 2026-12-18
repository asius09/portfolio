import type { Point } from "./heroGeometry";

export type Behavior =
  | "hidden"
  | "idle"
  | "sleeping"
  | "waking"
  | "walking"
  | "observing"
  | "reaching"
  | "grabbing"
  | "launching"
  | "landing"
  | "interacting"
  | "reacting"
  | "recovering";
export const sections = {
  hero: ".blueprint",
  activity: "#github-contributions-section",
  experience: "#experience-section",
  toolkit: "#stack-section",
  projects: "#project-section",
  footer: "#footer-section",
};
// Read on demand at the start of a traversal, never during frame rendering.
export function anchors(section: keyof typeof sections) {
  const node = document.querySelector<HTMLElement>(sections[section]);
  if (!node) return;
  const box = node.getBoundingClientRect();
  const rail = node.querySelector(".h-rule.bottom")?.getBoundingClientRect();
  const blocked = Array.from(
    node.querySelectorAll(
      "a,button:not(.peel-control),h1,h2,p,canvas:not(.character-stage)",
    ),
    (el) => el.getBoundingClientRect(),
  );
  return { box, rail, blocked };
}
const beats: [number, Behavior][] = [
  [0, "sleeping"],
  [0.45, "waking"],
  [0.94, "walking"],
  [2.1, "observing"],
  [2.52, "reaching"],
  [2.91, "grabbing"],
  [3.23, "launching"],
  [3.82, "landing"],
  [4.06, "interacting"],
  [4.28, "reacting"],
  [4.78, "recovering"],
  [5.16, "sleeping"],
];
export function journeyFrame(t: number, from: number, to: number, y: number) {
  const state = beats.reduce(
    (s, [at, name]) => (t >= at ? name : s),
    "hidden" as Behavior,
  );
  const ease = (a: number, b: number) => {
    const v = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return v * v * (3 - 2 * v);
  };
  const stride = ease(0.94, 2.1),
    step = Math.sin(stride * Math.PI * 4);
  const launch = ease(3.23, 3.82),
    arc = 4 * launch * (1 - launch),
    load = Math.sin(Math.PI * ease(2.91, 3.23)),
    impact = Math.sin(Math.PI * ease(3.82, 4.06));
  const span = to - from;
  const x =
    from +
    Math.min(48, span * 0.32) * stride * (1 - launch) +
    (span - 24) * launch -
    load * 6;
  const origin: Point = [
    x,
    y - Math.abs(step) * 3 - arc * Math.min(36, span * 0.22),
  ];
  return {
    state,
    origin,
    angle: 0.09 * step - 0.21 * load + 0.35 * arc - 0.1 * impact,
    squash: 1 - 0.15 * load + 0.12 * arc - 0.21 * impact,
    reach: ease(2.52, 2.91) * (1 - ease(3.82, 4.06)),
  };
}
