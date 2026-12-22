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
    1.72,
    4.12,
    "Register brand and theme",
    "header controls aligned",
  ],
  controls: [
    "Interaction",
    ["rail"],
    ".hero-actions",
    3.25,
    4.18,
    "Connect actions",
    "controls ready",
  ],
  keys: [
    "Keys",
    ["edge"],
    ".shortcut",
    1.48,
    2.88,
    "Set keycaps",
    "Keys visible",
  ],
  check: [
    "Verifier",
    ["type", "copy", "controls", "navigation", "keys"],
    ".blueprint",
    4.18,
    4.82,
    "Check baseline",
    "hero complete",
  ],
  next: [
    "Layout",
    ["check"],
    ".intro",
    4.82,
    5.78,
    "Close hero rail",
    "rail connected",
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

// The wire and live pixels share one soft scan edge in local coordinates.
function wipe(edge: number, feather: number, draft: boolean) {
  const [from, to] = draft
    ? ["transparent", "black"]
    : ["black", "transparent"];
  return (
    "linear-gradient(90deg, " +
    from +
    " " +
    (edge - feather) +
    "px, " +
    to +
    " " +
    (edge + feather) +
    "px)"
  );
}

export function construct(
  root: HTMLElement,
  complete?: (geometry: ReturnType<typeof measureHero>) => void,
  automatic = false,
) {
  const geo = measureHero(root);
  const { get, w, h, box, title, copy, work, corner } = geo;
  const header = document.querySelector<HTMLElement>(".mast")!;
  const projects = document.getElementById("project-section");
  const handoff =
    projects && projects.getBoundingClientRect().top < innerHeight
      ? projects
      : null;
  const targets = Array.from(
    header.querySelectorAll<HTMLElement>(".brand,.dot"),
    (node) => ({ node, ...box(node) }),
  )
    .filter((r) => r.w && r.h)
    .sort((a, b) => a.x - b.x);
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
  const field = mark(0, 0, w, "probe-field");
  field.style.height = h + "px";
  const controls = Array.from(work.node.querySelectorAll("a"), box);
  const guides = geo.regions.map((region) => {
    const cells =
      region === work
        ? controls
        : region.lines.map((l) => ({
            x: l.x,
            y: l.y - l.height * 0.81,
            w: l.width,
            h: l.height * 0.62,
          }));
    return cells.map((cell) => {
      const el = mark(
        cell.x,
        cell.y,
        cell.w,
        region === work ? "wire-pill" : "wire-text",
      );
      el.style.height = cell.h + "px";
      return { el, offset: cell.x - region.x, width: cell.w };
    });
  });
  const registration = targets.map((r) => {
    const el = mark(r.x, r.y, r.w, "wire-pill");
    el.style.height = r.h + "px";
    return el;
  });
  const rulerLabel = ruler(stage, title.x, title.y);
  Object.assign(selection.style, {
    left: title.x + "px",
    top: title.y + "px",
    width: title.w + "px",
    height: title.h + "px",
  });
  Object.assign(line.style, { top: seam + "px", width: w * 0.72 + "px" });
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
  const keyboard = root.parentElement!.querySelector<HTMLElement>(".shortcut");
  const board = keyboard && box(keyboard);
  const caps = keyboard
    ? Array.from(keyboard.querySelectorAll("span"), (node) => ({
        node,
        ...box(node),
      }))
    : [];
  const saved = [
    ...targets.map((r) => r.node),
    ...(keyboard ? [keyboard] : []),
    ...caps.map((cap) => cap.node),
    ...rules,
    ...corners,
    ...geo.regions.map((r) => r.node),
  ].map((node) => [node, node.style.cssText] as const);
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
    // Ease the eye down from the headline to the work, finishing on the lower rail.
    handoff?.style.setProperty("--heading-in", String(ease(4.92, 0.83)));
    handoff?.style.setProperty("--projects-in", String(ease(5.12, 0.88)));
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
      const opacity = ease(enter, 0.14) * (1 - ease(exit - 0.2, 0.2));
      node.style.filter =
        opacity < 1 ? "blur(" + (1 - opacity) * 2 + "px)" : "none";
      alpha(node, opacity);
      if (!opacity) return;
      const p = at(start, duration),
        q = smooth(p),
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        x = a[0] + dx * q,
        y = a[1] + dy * q;
      node.style.transform = `translate3d(${x}px,${y}px,0)`;
      // Park compact labels in the gutter without detaching the tip from the stroke.
      const typeLane = id === "type" || id === "layout" || id === "check";
      const labelY =
        id === "keys" && board
          ? board.y + board.h / 2 - y - 26
          : w < 720 && typeLane
            ? title.y - y - 39
            : w < 720 && id === "copy"
              ? work.y - y - 41
              : id === "edge" || id === "canvas"
                ? -42
                : 0;
      const labelX =
        id === "keys" && board ? board.x - x - 64 : Math.min(0, w - x - 100);
      tag.style.transform = `translate(${labelX}px,${labelY}px)`;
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
    const release = ease(4.45, 0.71);
    rules.forEach((rule) => alpha(rule, 1 - release));
    corners.forEach((c, i) => {
      const drawn = ease([0.42, 0.88, 0.78, 1.34][i], 0.16);
      c.style.scale = String(drawn);
      alpha(c, drawn * (i === 0 || i === 1 ? 1 : 1 - release));
    });
    alpha(ring, Math.sin(Math.PI * at(0.39, 0.28)));
    scale(ring, 0.55 + ease(0.39, 0.28));
    if (board && keyboard && caps.length === 2) {
      const centers = caps.map(
        ({ x, y, w, h }): Point => [x + w / 2, y + h / 2],
      );
      cursor("keys", centers[0], centers[1], 1.78, 0.52);
      alpha(keyboard, ease(1.56, 0.25));
      caps.forEach(({ node }, i) => {
        const p = ease(1.78 + i * 0.52, 0.48);
        alpha(node, p);
        node.style.transform = "translateZ(" + (12 + 14 * (1 - p)) + "px)";
        node.style.filter = p === 1 ? "none" : "blur(" + (1 - p) * 2 + "px)";
      });
    } else alpha(cursors.keys.node, 0);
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
    selection.style.color = "var(--signal)";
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
      [corner.x + corner.w, corner.y],
      3.36,
      0.72,
    );
    alpha(field, ease(0.44, 0.82) * (1 - ease(1.78, 1.48)));
    field.style.clipPath = `inset(0 ${100 - ease(0.44, 1.37) * 100}% 0 0)`;
    const timings = [
      [1.74, 2.13, 1.28],
      [1.46, 2.52, 0.92],
      [3.25, 3.72, 0.64],
      [3.74, 3.97, 0.21],
      [3.01, 3.32, 0.51],
    ];
    geo.regions.forEach((region, i) => {
      const [draw, insert, duration] = timings[i];
      const progress = ease(insert, duration);
      const feather = Math.min(32, region.w * 0.16);
      const edge = (region.w + 2 * feather) * progress - feather;
      guides[i].forEach(({ el, offset, width }, j) => {
        const delay = Math.min((j * 0.04 * 6) / (automatic ? 2.4 : 5.2), 0.25);
        const drawn = ease(draw + delay, 0.26);
        const swap = clamp((edge - offset) / Math.max(width, 1));
        alpha(el, (0.58 + 0.08 * Math.sin(t * 7 - j)) * drawn);
        el.style.clipPath = "inset(0 " + (1 - drawn) * 100 + "% 0 0)";
        el.style.maskImage = wipe(edge - offset, feather, true);
        el.style.filter = "blur(" + swap * 2 + "px)";
      });

      region.node.style.maskImage =
        progress === 1 ? "none" : wipe(edge, feather, false);
      alpha(region.node, ease(insert, duration * 0.36));
      region.node.style.filter =
        progress === 1 ? "none" : "blur(" + (1 - progress) * 2 + "px)";
    });
    // Give every visible control its own pass, even across uneven gaps.
    const step = 1.74 / Math.max(1, targets.length);
    const index = Math.min(
      targets.length - 1,
      Math.max(0, Math.floor((t - 1.86) / step)),
    );
    const target = targets[index];
    if (target) {
      const previous = targets[index - 1];
      cursor(
        "navigation",
        [
          previous ? previous.x + previous.w : target.x,
          previous ? previous.y + previous.h / 2 : target.y + target.h / 2,
        ],
        [target.x + target.w, target.y + target.h / 2],
        1.86 + index * step,
        step,
      );
    }
    registration.forEach((el, i) => {
      const start = 1.86 + i * step;
      const progress = ease(start + step * 0.68, 0.44);
      scale(el, ease(start, step));
      alpha(el, 0.75 * (1 - progress));
      const { node, w: width } = targets[i];
      node.style.maskImage =
        progress === 1 ? "none" : wipe((width + 24) * progress - 12, 12, false);
      alpha(node, progress);
    });
    root.parentElement!.style.setProperty(
      "--seam-in",
      String(ease(4.91, 0.68)),
    );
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
  }
  let frame = 0;
  function restore() {
    if (done) return;
    done = true;
    clearTimeout(watchdog);
    cancelAnimationFrame(frame);
    root.parentElement?.style.removeProperty("--seam-in");
    handoff?.removeAttribute("data-entering");
    handoff?.style.removeProperty("--heading-in");
    handoff?.style.removeProperty("--projects-in");
    marks.replaceChildren();
    rulerLabel.node.remove();
    root.removeAttribute("data-playing");
    saved.forEach(([node, style]) => (node.style.cssText = style));
  }
  const watchdog = window.setTimeout(restore, 8000);
  try {
    handoff?.setAttribute("data-entering", "");
    render(0);
    const duration = automatic ? 2400 : 5200;
    let elapsed = 0;
    let lastFrame = performance.now();
    function advance(now: number) {
      if (done) return;
      // A long hydration frame must not consume a whole cursor task.
      elapsed += Math.min(50, Math.max(0, now - lastFrame));
      lastFrame = now;
      try {
        render(Math.min(6, (elapsed * 6) / duration));
      } catch (error) {
        restore();
        console.error(error);
        return;
      }
      if (elapsed < duration) frame = requestAnimationFrame(advance);
      else {
        restore();
        complete?.(geo);
      }
    }
    frame = requestAnimationFrame(advance);
    return restore;
  } catch (error) {
    restore();
    throw error;
  }
}
