import { animate } from "motion";
import { clamp, smooth, textLines, ruler } from "./wireframe";

const assignments = [
  ["project-section", "[data-mask]", "Renderer", "glass", "right"],
  ["experience-section", "[data-layer]", "Layout", "layout", "down"],
  ["about-section", "canvas", "Engineering", "copy", "right"],
  ["footer-section", ".invitation", "Verifier", "check", "down"],
] as const;

function createTool(
  template: HTMLElement,
  area: DOMRect,
  rect: DOMRect,
  owner: string,
  label: string,
) {
  const overlay = document.createElement("div");
  overlay.className = "construction";
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    left: `${rect.left - area.left}px`,
    top: `${rect.top - area.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
  const agent = template.cloneNode(true) as HTMLElement;
  agent.removeAttribute("style");
  agent.dataset.owner = owner;
  const tag = agent.querySelector("span")!;
  tag.removeAttribute("style");
  tag.textContent = label;
  overlay.append(agent);
  return {
    overlay,
    move(x: number, y: number, opacity: number) {
      agent.style.transform = `translate3d(${x}px,${y}px,0)`;
      tag.style.transform = `translateX(${Math.min(0, area.right - rect.left - x - 110)}px)`;
      agent.style.opacity = String(clamp(opacity));
    },
  };
}

function typeTool(template: HTMLElement, area: DOMRect, copy: Element) {
  const rect = copy.getBoundingClientRect();
  const pen = createTool(template, area, rect, "type", "Typography");
  const guides = document.createElement("div");
  guides.className = "type-guides";
  pen.overlay.prepend(guides);
  const lines = textLines(copy).filter(
    (line) => line.right - line.left > 8 && line.bottom <= rect.bottom + 6,
  );
  const baselines = lines.map((line) => {
    const stroke = document.createElement("i");
    Object.assign(stroke.style, {
      left: line.left - rect.left + "px",
      top: line.bottom - rect.top + "px",
      width: line.right - line.left + "px",
    });
    guides.append(stroke);
    return { stroke, position: clamp((line.bottom - rect.top) / rect.height) };
  });
  const stacked = area.width <= 700;
  const travel =
    area.width <= 480 && copy.closest("#experience-section") && lines.length
      ? lines[0].right - rect.left
      : rect.width;
  return {
    overlay: pen.overlay,
    draw(t: number) {
      const elapsed = t - (stacked ? 0.29 : 0.14);
      const draw = smooth(clamp((elapsed - 0.06) / 0.24));
      const reveal = smooth(clamp((elapsed - 0.26) / 0.36));
      guides.style.opacity = "0.68";
      for (const { stroke, position } of baselines) {
        const progress = smooth(
          clamp((elapsed - 0.06 - 0.09 * position) / 0.18),
        );
        stroke.style.transform = `scaleX(${progress})`;
        stroke.style.opacity = String(clamp((position - reveal) * 9));
      }
      pen.move(
        travel * draw,
        rect.height * reveal,
        Math.min(elapsed * 15, (0.7 - elapsed) * 10),
      );
      return reveal;
    },
  };
}

export function sectionSwarm(stage: HTMLElement) {
  if (typeof IntersectionObserver === "undefined") return;
  const template = stage.querySelector<HTMLElement>(".agent");
  const active = new Map<HTMLElement, () => void>();
  let started = false,
    disposed = false;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const section = entry.target as HTMLElement;
        if (entry.isIntersecting && section.dataset.build === "waiting")
          build(section);
        else if (!entry.isIntersecting && section.dataset.build === "drawing")
          finish(section);
      }
    },
    { threshold: 0 },
  );
  function finish(section: HTMLElement) {
    observer.unobserve(section);
    active.get(section)?.();
    active.delete(section);
    delete section.dataset.build;
    section.style.removeProperty("--copy-cut");
    section.style.removeProperty("--cut");
    section.style.removeProperty("--step");
  }
  function build(section: HTMLElement) {
    const spec = assignments.find(([id]) => id === section.id);
    if (!template || !spec) return finish(section);
    const [, selector, label, owner, direction] = spec;
    const anchor = Array.from(section.querySelectorAll(selector)).find(
      (node) =>
        !node.closest('div[aria-hidden="true"]') &&
        node.getBoundingClientRect().width,
    );
    if (!anchor) return finish(section);
    const target = anchor.closest("svg") || anchor;
    const rect = target.getBoundingClientRect(),
      area = section.getBoundingClientRect();
    if (!rect.height) return finish(section);
    const down = direction === "down";
    const copy = Array.from(section.querySelectorAll("[data-typeset]")).find(
      (node) =>
        !node.closest('div[aria-hidden="true"]') &&
        node.getBoundingClientRect().width,
    );
    if (!copy) return finish(section);
    const pen = typeTool(template, area, copy);
    const tool = createTool(template, area, rect, owner, label);
    const { overlay } = tool;
    overlay.dataset.axis = direction;
    const outline = document.createElement("div");
    outline.className = "selection-frame";
    Object.assign(outline.style, { width: "0px", height: "0px" });
    outline.append(
      ...Array.from({ length: 4 }, () => document.createElement("i")),
    );
    const scan = document.createElement("div");
    scan.className = "scan-edge";
    const measure = ruler(overlay, 0, 0);
    overlay.prepend(outline, scan);
    section.append(overlay, pen.overlay);
    section.dataset.build = "drawing";
    outline.style.opacity = "0";

    const deadline = window.setTimeout(() => finish(section), 2000);
    const clock = animate(0, 1, {
      duration: 0.78,
      ease: "linear",
      onUpdate(t) {
        const x = clamp((t - 0.07) / 0.48);
        const drag = smooth(x);
        const progress = smooth(clamp((t - 0.24) / 0.49));
        const width = down ? Math.min(1, drag * 3) : drag;
        const height = down ? drag : Math.min(1, drag * 3);
        tool.move(
          rect.width * width,
          rect.height * height,
          Math.min(t * 16, (0.81 - t) * 8),
        );
        measure.update(
          rect.width * width,
          rect.height * height,
          Math.min((t - 0.22) * 9, (0.72 - t) * 8),
        );
        scan.style.opacity = String(Math.sin(progress * Math.PI));
        scan.style.transform = down
          ? `translateY(${rect.height * progress}px)`
          : `translateX(${rect.width * progress}px)`;
        outline.style.width = `${rect.width * width}px`;
        outline.style.height = `${rect.height * height}px`;
        outline.style.opacity = String(
          clamp(Math.min(x * 12, (0.81 - t) * 5)) * 0.65,
        );
        section.style.setProperty("--copy-cut", (1 - pen.draw(t)) * 100 + "%");
        section.style.setProperty("--cut", (1 - progress) * 100 + "%");
        section.style.setProperty("--step", String(Math.min(1, x * 2)));
      },
      onComplete: () => finish(section),
    });
    active.set(section, () => {
      clearTimeout(deadline);
      clock.stop();
      overlay.remove();
      pen.overlay.remove();
    });
  }
  const sections = assignments
    .map(([id]) => document.getElementById(id))
    .filter((el): el is HTMLElement => !!el);
  function interrupt(e: Event) {
    if (e.target instanceof Element) {
      const section = e.target.closest<HTMLElement>("[data-build]");
      if (section) finish(section);
    }
  }
  function reset() {
    for (const section of [...active.keys()]) finish(section);
  }
  function start() {
    if (started || disposed) return;
    started = true;
    for (const section of sections) {
      const box = section.getBoundingClientRect();
      if (
        box.top < innerHeight ||
        section.contains(document.activeElement) ||
        box.height * 0.18 >= innerHeight
      )
        continue;
      section.dataset.build = "waiting";
      observer.observe(section);
    }
  }
  for (const type of ["focusin", "pointerdown"])
    document.addEventListener(type, interrupt, true);
  window.addEventListener("resize", reset);
  return {
    start,
    reveal: finish,
    dispose() {
      disposed = true;
      observer.disconnect();
      sections.forEach(finish);
      for (const type of ["focusin", "pointerdown"])
        document.removeEventListener(type, interrupt, true);
      window.removeEventListener("resize", reset);
    },
  };
}
