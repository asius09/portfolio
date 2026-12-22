import { foldAxis } from "./pullPhysics";
import { bindCharacter } from "./character";
import { animate } from "motion";
import { measureHero, type HeroGeometry, type Point } from "./heroGeometry";
import { clamp, smooth } from "./wireframe";
import { sound } from "./sound";

// A cross section of paper wraps around a cylinder and continues along
// the tangent. Coordinates are distance from the gripped corner and height.
export function bend(distance: number, length: number, radius: number) {
  const arc = Math.min(length - distance, Math.PI * radius);
  const angle = arc / radius;
  return {
    d: length - radius * Math.sin(angle) + Math.max(0, length - distance - arc),
    z: radius * (1 - Math.cos(angle)),
    angle,
  };
}

function renderer(geo: HeroGeometry, automatic: boolean) {
  const { root, w, h, title, regions } = geo;
  const style = getComputedStyle(root);
  const paper = style.getPropertyValue("--paper");
  const dark = document.documentElement.dataset.theme === "dark";
  const scale = Math.min(devicePixelRatio, 1.75, 2000 / Math.max(w, h));
  const { angle, nx, ny, reach } = foldAxis(w, h, automatic);
  const span = Math.ceil(reach / Math.min(nx, ny)) + 8;
  function sheet(width: number, height: number) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(scale, scale);
    return ctx;
  }
  const ctx = sheet(w, h);
  const draft = sheet(w, h);
  const texture = sheet(reach + 3, span * 2);
  texture.translate(0, span);
  // Map upright page pixels into the top-right crease coordinate system.
  texture.transform(-nx, ny, ny, nx, w * nx, -w * ny);
  texture.fillStyle = paper;
  texture.fillRect(0, 0, w, h);
  draft.fillStyle = dark ? "#101210" : "#f0f2ef";
  draft.fillRect(0, 0, w, h);
  draft.lineWidth = 0.8;
  draft.strokeStyle = dark ? "#a5c4af" : "#506759";
  for (let x = 0; x < w; x += 16)
    for (let y = 0; y < h; y += 16) {
      draft.fillStyle = dark ? "#bcddc755" : "#45624e55";
      draft.fillRect(x, y, 1, 1);
    }
  for (const r of regions) {
    draft.strokeRect(r.x, r.y, r.w, r.h);
    for (const x of [r.x, r.x + r.w])
      for (const y of [r.y, r.y + r.h]) {
        draft.fillStyle = paper;
        draft.fillRect(x - 2, y - 2, 4, 4);
        draft.strokeRect(x - 2, y - 2, 4, 4);
      }
    draft.setLineDash([7, 5]);
    for (const l of r.lines) {
      draft.beginPath();
      draft.moveTo(l.x, l.y);
      draft.lineTo(l.x + l.width, l.y);
      draft.stroke();
    }
    draft.setLineDash([]);
    const css = getComputedStyle(r.node);
    for (const c of [texture, draft]) {
      c.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      c.letterSpacing = css.letterSpacing;
      c.textBaseline = "alphabetic";
    }
    // The measured baselines, including wrapped words, come from the live DOM.
    const walker = document.createTreeWalker(r.node, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const origin = root.getBoundingClientRect();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const m of (node.textContent ?? "").matchAll(/\S+/g)) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const rect = range.getBoundingClientRect();
        if (!rect.width) continue;
        const metrics = texture.measureText(m[0]);
        const x = rect.left - origin.left,
          y =
            rect.top -
            origin.top +
            (rect.height +
              metrics.fontBoundingBoxAscent -
              metrics.fontBoundingBoxDescent) /
              2;
        texture.fillStyle = css.color;
        texture.fillText(m[0], x, y);
        draft.globalAlpha = 0.6;
        draft.strokeText(m[0], x, y);
        draft.globalAlpha = 1;
      }
    }
  }
  draft.font =
    "11px " + getComputedStyle(root.querySelector(".peel-control")!).fontFamily;
  draft.fillStyle = draft.strokeStyle;
  draft.fillText(
    `${Math.round(title.w)} × ${Math.round(title.h)}`,
    title.x + title.w - 83,
    title.y + title.h + 17,
  );
  const layer = ctx.canvas;
  layer.className = "peel-mesh";
  layer.setAttribute("aria-hidden", "true");
  root.append(layer);
  function draw(amount: number, ripple = 0): Point | undefined {
    ctx.clearRect(0, 0, w, h);
    layer.style.opacity = String(smooth(clamp(amount / 0.065)));
    if (amount < 0.002) return;
    const length = reach * amount;
    const radius = length * 0.155;
    const camera = 2.6 * Math.max(w, h);
    // In crease coordinates the two sheet edges are straight rays. Project
    // each strip endpoint at its own depth so the lifted corner foreshortens.
    function project(u: number) {
      const { d, z, angle } = bend(u, length, radius);
      const wave =
        ripple * Math.sin(((length - u) / length) * 8 + ripple * 3) * z * 0.22;
      const k = camera / (camera - z - wave);
      const x = (d - reach * 0.5) * k + reach * 0.5 + wave;
      return {
        x,
        top: ((-u * ny) / nx) * k,
        bottom: ((u * nx) / ny) * k,
        k,
        angle,
      };
    }
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(1, -1);
    ctx.rotate(angle + Math.PI);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, (-length * ny) / nx);
    ctx.lineTo(length, (length * nx) / ny);
    ctx.closePath();
    ctx.clip();
    ctx.rotate(-angle - Math.PI);
    ctx.scale(1, -1);
    ctx.translate(-w, 0);
    ctx.drawImage(draft.canvas, 0, 0, w, h);
    ctx.restore();
    const count = Math.max(24, Math.ceil(length / 2.5));
    const strips = Array.from({ length: count + 1 }, (_, i) =>
      project(length * (1 - i / count)),
    );
    const shadow = new Path2D();
    strips.forEach((p) => shadow.lineTo(p.x, p.top));
    for (let i = count; i >= 0; i--)
      shadow.lineTo(strips[i].x, strips[i].bottom);
    shadow.closePath();
    ctx.save();
    ctx.shadowColor = "#0006";
    ctx.shadowBlur = radius * scale * 0.55;
    ctx.shadowOffsetY = radius * scale * 0.22;
    ctx.fillStyle = paper;
    ctx.fill(shadow);
    ctx.restore();
    for (let i = 0; i < count; i++) {
      const a = strips[i],
        b = strips[i + 1];
      const back = a.angle > Math.PI / 2;
      const edge = b.x + (back ? 0.6 : -0.6);
      ctx.beginPath();
      ctx.moveTo(a.x, a.top);
      ctx.lineTo(edge, b.top);
      ctx.lineTo(edge, b.bottom);
      ctx.lineTo(a.x, a.bottom);
      ctx.closePath();
      const shade = Math.sin(a.angle);
      if (!back) {
        const u = length * (1 - (i + 1) / count);
        ctx.save();
        ctx.clip();
        ctx.drawImage(
          texture.canvas,
          u * scale,
          0,
          (length / count) * scale,
          texture.canvas.height,
          edge,
          -span * a.k,
          Math.max(0.1, a.x - edge),
          span * 2 * a.k,
        );
        ctx.restore();
        ctx.fillStyle = `rgba(0,0,0,${0.24 * shade})`;
      } else {
        const light = dark ? 52 : 249;
        const value = Math.round(
          light - (dark ? 20 : 50) * shade - (10 * i) / count,
        );
        ctx.fillStyle = `rgb(${value},${value - 1},${value - 4})`;
      }
      ctx.fill();
    }
    ctx.restore();
    const grip = strips[count].x;
    return [w - nx * grip, ny * grip];
  }
  return { draw, remove: () => layer.remove() };
}

export function attachPeel(root: HTMLElement, reduced: MediaQueryList) {
  const button = root.querySelector<HTMLButtonElement>(".peel-control");
  if (!button) return;
  const character = bindCharacter(root, reduced);
  let mesh: ReturnType<typeof renderer> | undefined;
  let clock: ReturnType<typeof animate> | undefined;
  let extent = 1;
  let deadline = 0,
    origin: [number, number] | undefined,
    amount = 0,
    dragged = false;
  const controller = new AbortController(),
    { signal } = controller;
  function reset() {
    clearTimeout(deadline);
    clock?.stop();
    clock = undefined;
    mesh?.remove();
    mesh = undefined;
    origin = undefined;
    amount = 0;
    root.style.removeProperty("--fold");
    delete root.dataset.peeling;
  }
  function prepare(geo: HeroGeometry, automatic = false) {
    reset();
    try {
      mesh = renderer(geo, automatic);
      deadline = window.setTimeout(reset, 5000);
    } catch {
      reset();
    }
  }
  function paint(n: number, ripple = 0) {
    amount = n;
    try {
      if (mesh) {
        root.dataset.peeling = "true";
        root.style.setProperty("--fold", String(smooth(clamp(n / 0.13))));
      }
      return mesh?.draw(n, ripple);
    } catch {
      reset();
    }
  }
  function release() {
    const start = amount;
    if (start > 0.04) sound.paperSnap();
    clock = animate(0, 1, {
      duration: 0.68,
      ease: [0.3, 0, 0.18, 1],
      onUpdate(t) {
        paint(start * (1 - t), Math.sin(t * Math.PI) * 0.12);
      },
      onComplete: reset,
    });
  }
  function show(geo = measureHero(root), auto = false) {
    if (document.hidden || root.getBoundingClientRect().bottom <= 0) return;
    if (auto && (!character?.ready() || reduced.matches)) return;
    prepare(geo, auto);
    if (!mesh) return;
    if (reduced.matches) {
      paint(1);
      return;
    }
    if (auto && character) {
      delete root.dataset.peeling;
      character.start(geo, paint, reset);
      return;
    }
    clock = animate(0, 1, {
      duration: 1.35,
      ease: "linear",
      onUpdate(t) {
        paint(smooth(clamp(t / 0.64)));
      },
      onComplete: release,
    });
  }
  button.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0 || reduced.matches) return;
      dragged = false;
      const geo = measureHero(root);
      extent = Math.min(geo.w, geo.h) * 0.95;
      prepare(geo);
      origin = [e.clientX, e.clientY];
      button.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  button.addEventListener(
    "pointermove",
    (e) => {
      if (!origin || !button.hasPointerCapture(e.pointerId)) return;
      const distance = origin[0] - e.clientX + e.clientY - origin[1];
      if (distance > 5) dragged = true;
      if (dragged) paint(clamp(distance / extent));
    },
    { signal },
  );
  button.addEventListener(
    "pointerup",
    () => {
      origin = undefined;
      if (dragged) release();
    },
    { signal },
  );
  button.addEventListener("pointercancel", reset, { signal });
  button.addEventListener(
    "click",
    (e) => {
      if (!dragged || e.detail === 0) {
        sound.paperSnap();
        show();
      }
      dragged = false;
    },
    { signal },
  );
  function interrupt() {
    character?.interrupt();
    reset();
  }
  function clear() {
    character?.reset();
    reset();
  }
  window.addEventListener("preview-journey", () => character?.preview(), {
    signal,
  });
  window.addEventListener(
    "scroll",
    () => {
      reset();
      character?.interrupt();
    },
    { passive: true, signal },
  );
  window.addEventListener(
    "resize",
    () => {
      reset();
      character?.resize();
    },
    { signal },
  );
  for (const type of ["pagehide", "keydown", "pointerdown"])
    window.addEventListener(type, interrupt, {
      capture: true,
      passive: true,
      signal,
    });
  document.addEventListener("visibilitychange", interrupt, { signal });
  reduced.addEventListener("change", clear, { signal });
  return {
    show: (geo: HeroGeometry) => show(geo, true),
    reset: clear,
    dispose() {
      character?.dispose();
      controller.abort();
      reset();
    },
  };
}
