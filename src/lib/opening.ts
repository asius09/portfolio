import { animate } from "motion";
import { clamp, smooth, ruler } from "./wireframe";
import { measureHero, type Point } from "./heroGeometry";

type Task = readonly [
  string,
  readonly string[],
  string,
  number,
  number,
  string,
  string,
];
export const tasks = {
  canvas: [
    "Architect",
    [],
    ".h-rule",
    0,
    0.94,
    "Register top edge",
    "top anchors set",
  ],
  rail: ["Grid", [], ".v-rule", 0.34, 1.31, "Close rails", "corners set"],
  edge: [
    "Anchor",
    ["canvas"],
    ".right",
    0.94,
    1.42,
    "Drop right edge",
    "bottom anchor set",
  ],
  layout: [
    "Layout",
    ["canvas"],
    "h1",
    0.94,
    1.65,
    "Measure title",
    "bounds snapped",
  ],
  type: [
    "Typography",
    ["layout"],
    "h1",
    1.65,
    3.65,
    "Resolve lines",
    "heading set",
  ],
  copy: [
    "Copy",
    ["rail"],
    ".pitch p",
    1.32,
    3.44,
    "Fit introduction",
    "copy set",
  ],
  navigation: [
    "Layout",
    ["layout"],
    ".mast",
    2.9,
    3.86,
    "Register navigation",
    "links aligned",
  ],
  controls: [
    "Interaction",
    ["rail"],
    ".view-work",
    3.25,
    4.18,
    "Connect actions",
    "controls ready",
  ],
  check: [
    "Verifier",
    ["type", "copy", "controls", "navigation"],
    ".blueprint",
    4.18,
    4.82,
    "Check baseline",
    "hero complete",
  ],
  next: [
    "Layout",
    ["check"],
    ".intro + section",
    4.82,
    5.78,
    "Prepare next rail",
    "quota reached",
  ],
  release: [
    "Settlement",
    ["next"],
    ".blueprint",
    5.78,
    6,
    "Release guides",
    "complete",
  ],
} as const satisfies Record<string, Task>;
type Id = Exclude<keyof typeof tasks, "release">;

export function construct(
  root: HTMLElement,
  handoff: () => void,
  complete?: (geometry: ReturnType<typeof measureHero>) => void,
) {
  const geo = measureHero(root);
  const { get, w, h, box, title, copy, work, corner } = geo;
  const header = document.querySelector<HTMLElement>(".mast")!;
  const mast = box(header);
  const targets = Array.from(header.querySelectorAll(".brand,nav a,.dot"), box);
  const seam =
    root.closest(".intro")!.getBoundingClientRect().bottom -
    root.getBoundingClientRect().top -
    1;
  const stage = get(".swarm");
  const selection = get(".selection-frame"),
    ring = get(".snap-ring"),
    inspect = get(".inspection"),
    line = get(".next-rule");
  const marks = get(".type-guides");
  function mark(x: number, y: number, width: number, kind: string) {
    const el = document.createElement("i");
    el.className = kind;
    Object.assign(el.style, {
      left: x + "px",
      top: y + "px",
      width: width + "px",
    });
    marks.append(el);
    return el;
  }
  const last = title.lines[title.lines.length - 1];
  Object.assign(inspect.style, {
    left: last.x + "px",
    top: last.y + "px",
    width: last.width + "px",
  });
  const guides = geo.regions.map((region) =>
    region.lines.map((l) => mark(l.x, l.y, l.width, "baseline")),
  );
  const registration = targets.map((r) =>
    mark(r.x, r.y + r.h / 2, r.w, "nav-registration"),
  );
  const quota = get(".quota");
  const rulerLabel = ruler(stage, title.x, title.y);
  Object.assign(selection.style, {
    left: title.x + "px",
    top: title.y + "px",
    width: title.w + "px",
    height: title.h + "px",
  });
  Object.assign(line.style, { top: seam + "px", width: w * 0.72 + "px" });
  Object.assign(quota.style, {
    top: seam - 38 + "px",
    left: Math.min(w * 0.72, w - 162) + "px",
  });
  const cursors = Object.fromEntries(
    Array.from(stage.querySelectorAll<HTMLElement>(".agent"), (node) => [
      node.dataset.owner!,
      {
        node,
        tag: node.querySelector("span")!,
        trail: node.querySelector("i")!,
      },
    ]),
  );
  const corners = Array.from(root.querySelectorAll<HTMLElement>(".guides i"));
  const rules = Array.from(root.querySelectorAll<HTMLElement>(".guides div"));
  const saved = [...rules, ...corners, ...geo.regions.map((r) => r.node)].map(
    (node) => [node, node.style.cssText] as const,
  );
  const alpha = (node: HTMLElement, n: number) =>
    (node.style.opacity = String(clamp(n)));
  const scale = (node: HTMLElement, x: number, y = 1) =>
    (node.style.transform = `scale(${x},${y})`);
  let done = false;
  function render(t: number) {
    const at = (start: number, duration: number) =>
      clamp((t - start) / duration);
    const ease = (start: number, duration: number) =>
      smooth(at(start, duration));
    const phase =
      t < 0.22
        ? "empty"
        : t < 0.42
          ? "agent"
          : t < 0.94
            ? "structure"
            : t < 2.13
              ? "wire"
              : t < 2.52
                ? "text"
                : t < 4.18
                  ? "material"
                  : t < 5.78
                    ? "verified"
                    : "settled";
    if (root.dataset.playing !== phase) {
      root.dataset.playing = phase;
      if (phase === "settled") handoff();
    }
    function cursor(
      id: Id,
      a: Point,
      b: Point,
      start: number,
      duration: number,
      enter = tasks[id][3] as number,
      exit = tasks[id][4] as number,
    ) {
      const { node, tag, trail } = cursors[id];
      const opacity = ease(enter, 0.08) * (1 - ease(exit - 0.1, 0.1));
      alpha(node, opacity);
      if (!opacity) return;
      const p = at(start, duration),
        q = smooth(p),
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        x = a[0] + dx * q,
        y = a[1] + dy * q;
      node.style.transform = `translate3d(${x}px,${y}px,0)`;
      tag.style.transform = `translate(${Math.min(0, w - x - 100)}px,${id === "edge" || (id === "type" && w < 530) ? -46 : 0}px)`;
      const speed = clamp(
        (Math.hypot(dx, dy) * 6 * p * (1 - p)) / duration / 1600,
      );
      trail.style.transform = `rotate(${Math.atan2(dy, dx)}rad) scaleX(${speed})`;
      alpha(trail, speed);
    }
    if (t < 0.42) cursor("canvas", [32, 22], [0, 0], 0.22, 0.2, 0.22);
    else cursor("canvas", [0, 0], [w, 0], 0.42, 0.46, 0.22);
    if (t < 0.78) cursor("rail", [0, 0], [0, h], 0.42, 0.36);
    else cursor("rail", [0, h], [w, h], 0.78, 0.46);
    scale(rules[0], ease(0.42, 0.46));
    scale(rules[1], 1, ease(0.42, 0.36));
    scale(rules[2], ease(0.78, 0.46));
    cursor("edge", [w, 0], [w, h], 1.02, 0.32);
    scale(rules[3], 1, ease(1.02, 0.32));
    corners.forEach(
      (c, i) =>
        (c.style.scale = String(ease([0.42, 0.88, 0.78, 1.34][i], 0.16))),
    );
    alpha(ring, Math.sin(Math.PI * at(0.39, 0.28)));
    scale(ring, 0.55 + ease(0.39, 0.28));
    const drag = ease(1.03, 0.52);
    cursor(
      "layout",
      [title.x, title.y],
      [title.x + title.w, title.y + title.h],
      1.03,
      0.52,
    );
    scale(selection, drag, drag);
    alpha(selection, ease(1.03, 0.11) * (1 - ease(3.36, 0.3)));
    selection.style.color = t < 1.65 ? "#307958" : "#965825";
    rulerLabel.update(
      title.w * drag,
      title.h * drag,
      ease(1.21, 0.13) * (1 - ease(1.91, 0.2)),
    );
    if (t < 2.16)
      cursor(
        "type",
        [title.x + title.w, title.y + title.h],
        [title.x, title.y + title.h],
        1.73,
        0.43,
      );
    else
      cursor(
        "type",
        [title.x, title.y + title.h],
        [title.x + title.w, title.y + title.h],
        2.16,
        1.25,
      );
    cursor(
      "copy",
      [copy.x, copy.y],
      [copy.x + copy.w, copy.y + copy.h],
      1.43,
      0.66,
    );
    cursor(
      "controls",
      [work.x, work.y + work.h],
      [corner.x + corner.w, h],
      3.36,
      0.72,
    );
    const timings = [
      [1.74, 2.13, 1.28],
      [1.46, 2.52, 0.83],
      [3.37, 3.52, 0.31],
      [3.74, 3.97, 0.21],
    ];
    geo.regions.forEach((region, i) => {
      const [draw, insert, duration] = timings[i];
      guides[i].forEach((el, j) => {
        const delay = j * 0.065;
        scale(el, ease(draw + delay, 0.28));
        alpha(el, 0.65 * (1 - ease(insert + delay, 0.34)));
      });
      const progress = ease(insert, duration);
      region.node.style.clipPath = `inset(-8% ${(1 - progress) * 108 - 4}% -9% -4%)`;
      alpha(region.node, progress > 0 ? 1 : 0);
      if (i < 2)
        region.node.style.filter =
          progress === 1
            ? "none"
            : `blur(${(1 - progress) * (w < 500 ? 1.5 : 2.5)}px)`;
    });
    cursor(
      "navigation",
      [targets[0].x, mast.y + mast.h / 2],
      [mast.x + mast.w - 30, mast.y + mast.h / 2],
      3,
      0.62,
    );
    registration.forEach((el, i) => {
      const start = 3.01 + (0.53 * (targets[i].x - targets[0].x)) / mast.w;
      scale(el, ease(start, 0.14));
      alpha(el, 1 - ease(start + 0.13, 0.16));
    });
    header.style.setProperty("--nav-progress", ease(3.22, 0.61) * 100 + "%");
    cursor(
      "check",
      [last.x, last.y],
      [last.x + last.width, last.y],
      4.25,
      0.47,
    );

    scale(inspect, ease(4.25, 0.47));
    alpha(inspect, Math.sin(Math.PI * at(4.25, 0.56)));
    cursor("next", [0, seam], [w * 0.72, seam], 4.91, 0.34);
    scale(line, ease(4.91, 0.34));
    alpha(line, 1 - ease(5.68, 0.32));
    alpha(quota, ease(5.22, 0.08) * (1 - ease(5.72, 0.22)));
  }
  let cancel: (() => void) | undefined;
  function restore() {
    if (done) return;
    done = true;
    clearTimeout(watchdog);
    cancel?.();
    marks.replaceChildren();
    rulerLabel.node.remove();
    root.removeAttribute("data-playing");
    header.style.removeProperty("--nav-progress");
    saved.forEach(([node, style]) => (node.style.cssText = style));
    handoff();
  }
  const watchdog = window.setTimeout(restore, 8000);
  try {
    render(0);
    const clock = animate(0, 6, {
      duration: 6,
      ease: "linear",
      onUpdate(t) {
        if (done) return;
        try {
          render(t);
        } catch (error) {
          restore();
          console.error(error);
        }
      },
      onComplete() {
        if (done) return;
        restore();
        complete?.(geo);
      },
    });
    cancel = () => clock.stop();
    return restore;
  } catch (error) {
    restore();
    throw error;
  }
}
