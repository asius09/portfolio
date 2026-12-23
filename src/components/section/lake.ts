import { fishing } from "./fishing";
// The photograph stays in CSS. Only the interactive layer repaints.
export function lake(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0,
    h = 0,
    shore = 0,
    frame = 0,
    visible = false,
    dark = false,
    last = 0,
    seed = 73;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const waves: { x: number; y: number; t: number }[] = [];
  let panorama = 0,
    offset = 0;
  const rod = fishing(ctx, (x, y, t) => {
    if (waves.some((wave) => wave.t === t)) return;
    waves.push({ x, y, t });
    if (waves.length > 16) waves.shift();
  });
  const flocks: { x: number; y: number; t: number; near: boolean }[] = [];

  let pointer: { x: number; y: number } | undefined;
  const flies = Array.from({ length: 17 }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
  }));
  let previous = 0;
  const angler = canvas.nextElementSibling as HTMLElement;
  // Map positions in the original panorama through the responsive crop.
  function rebuild() {
    const bounds = canvas.getBoundingClientRect();
    w = bounds.width;
    h = bounds.height;
    if (!w || !h) return;
    panorama = Math.max(w, 3 * h);
    offset = (panorama - w) * 0.88;
    shore = h * 0.598;
    dark = document.documentElement.dataset.theme === "dark";
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    waves.length = flocks.length = 0;
    render(performance.now());
  }
  function bank(y: number) {
    const depth = Math.max(0, (y - shore) / (h - shore));
    return [
      (0.018 + 0.18 * depth) * panorama - offset,
      (0.963 - 0.19 * depth) * panorama - offset,
    ];
  }
  function render(now: number) {
    ctx.clearRect(0, 0, w, h);
    if (!reduced.matches) {
      ctx.save();
      const [a, b] = bank(shore),
        [left, right] = bank(h);
      ctx.beginPath();
      ctx.moveTo(a, shore);
      ctx.lineTo(b, shore);
      ctx.lineTo(right, h);
      ctx.lineTo(left, h);
      ctx.clip();
      // Catch light in short, independently fading wavelets.
      seed = 271;
      for (let i = 0; i < 110; i++) {
        const depth = random();
        const phase =
          random() * Math.PI * 2 + now * (0.0009 + random() * 0.001);
        const x =
          (dark ? 0.636 : 0.44) * panorama -
          offset +
          (random() - 0.5) * panorama * (0.09 + depth * 0.34);
        const y = shore + (h - shore) * depth + Math.sin(phase) * 1.4;
        ctx.fillStyle = dark ? "#ffe5b8" : "#fff8da";
        ctx.globalAlpha = (0.5 + 0.5 * Math.cos(phase)) ** 3 * 0.38;
        ctx.fillRect(
          x + Math.sin(phase) * 3,
          y,
          (0.005 + random() * 0.035) * h,
          0.65 + depth * 0.45,
        );
      }
      ctx.globalAlpha = 1;
      for (const wave of waves) {
        const p = (now - wave.t) / 1700;
        if (p < 0 || p >= 1) continue;
        for (let j = 0; j < 3; j++) {
          const r = p * 105 - j * 11;
          if (r <= 0) continue;
          ctx.beginPath();
          ctx.ellipse(wave.x, wave.y, r, r * 0.22, 0, 0, 7);
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = "rgba(255,255,255," + 0.85 * (1 - p) + ")";
          ctx.stroke();
          ctx.translate(0, 1);
          ctx.strokeStyle = "rgba(10,33,28," + 0.45 * (1 - p) + ")";
          ctx.stroke();
          ctx.translate(0, -1);
        }
      }
      ctx.restore();
      for (const flock of flocks) {
        for (let i = 0; i < 5; i++) {
          const age = now - flock.t - i * 96,
            p = age / (3400 + 180 * i);
          if (p <= 0 || p >= 1) continue;
          const dir = flock.x > w / 2 ? -1 : 1;
          const scale = (flock.near ? 1 : 0.56) * (1 - 0.42 * p);
          const x =
            flock.x +
            dir * (Math.min(w * 0.35, 310) + i * 17) * p ** 1.25 +
            Math.sin(i * 4) * 12;
          const y =
            flock.y -
            (flock.y * 0.68 + i * 4) * (1 - (1 - p) ** 3) +
            Math.sin(i * 3 + p * 8) * 6;
          const wing =
            Math.sin(age * (0.026 + i * 0.001) + i) *
              (0.4 + 0.6 * (1 - p) ** 3) *
              5 -
            1;
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(scale, scale);
          ctx.rotate(-dir * 0.26 * (1 - p));
          ctx.strokeStyle = dark ? "#c7d2cd" : "#21332d";
          ctx.lineWidth = 1.45;
          ctx.globalAlpha = Math.min(0.86, p * 25, (1 - p) * 4);
          ctx.beginPath();
          ctx.moveTo(-6, wing);
          ctx.quadraticCurveTo(-3, wing * 0.65 - 2, 0, 1);
          ctx.quadraticCurveTo(3, wing * 0.65 - 2, 6, wing);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    seed = 947;

    if (!reduced.matches) {
      ctx.save();
      ctx.translate(0.822 * panorama - offset, 0.406 * h);
      ctx.scale(h / 450, h / 450);
      ctx.fillStyle = "#fff4e0";
      for (let i = 0; i < 24; i++) {
        const age = (now / 6200 + i / 24) % 1;
        ctx.globalAlpha = 0.058 * (1 - age) ** 2;
        ctx.beginPath();
        ctx.arc(
          age * (24 + 6 * Math.sin(now / 1250 - age * 7)),
          -age * 50,
          1.4 + age * 9,
          0,
          7,
        );
        ctx.fill();
      }
      ctx.restore();
    }
    const dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    if (dark)
      flies.forEach((fly, i) => {
        const t = reduced.matches ? 0 : now * 0.0008;
        const x = random() * w + Math.sin(t + i) * 11;
        const y = h * (0.43 + random() * 0.51) + Math.cos(t * 1.4 + i) * 9;
        const dx = x + fly.x - (pointer?.x ?? -1000),
          dy = y + fly.y - (pointer?.y ?? -1000);
        const distance = Math.hypot(dx, dy);
        const force = pointer
          ? (1500 * Math.max(0, 1 - distance / 106) ** 2) /
            Math.max(distance, 1)
          : 0;
        // Damped return to each insect's moving home, retaining velocity on exit.
        fly.vx += (dx * force - 23 * fly.x - 7 * fly.vx) * dt;
        fly.vy += (dy * force - 23 * fly.y - 7 * fly.vy) * dt;
        fly.x += fly.vx * dt;
        fly.y += fly.vy * dt;
        const px = x + (reduced.matches ? 0 : fly.x),
          py = y + (reduced.matches ? 0 : fly.y);
        ctx.fillStyle =
          "rgba(255,232,174," + (0.57 + 0.36 * Math.sin(t * 2 + i)) + ")";
        ctx.shadowColor = "#ffe4a3";
        ctx.shadowBlur = 8 * (canvas.width / w);
        ctx.beginPath();
        ctx.arc(px, py, 1.1 + 0.35 * Math.sin(i), 0, 7);
        ctx.fill();
      });
    ctx.shadowBlur = 0;
    rod.draw(w, h, dark, now, reduced.matches, angler);
  }
  function loop(t: number) {
    if (t - last > 32) {
      render(t);
      last = t;
    }
    frame = requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !reduced.matches && !document.hidden)
      frame = requestAnimationFrame(loop);
    else if (visible) render(performance.now());
  }
  function interact(x: number, y: number, press: boolean) {
    if (reduced.matches) return;
    pointer = { x, y };
    const t = performance.now();
    const [left, right] = bank(y);
    const near = y >= shore && (x < left || x > right);
    const u = (x + offset) / panorama;
    const trees =
      near || (y < shore && y > h * (0.44 - 0.18 * Math.abs(2 * u - 1)));
    const water = !near && y >= shore;
    canvas.style.cursor = trees || water ? "pointer" : "default";
    const prev = flocks.at(-1);
    if (
      trees &&
      (!prev ||
        press ||
        t - prev.t > 3500 ||
        (t - prev.t > 550 && Math.hypot(prev.x - x, prev.y - y) > 65))
    ) {
      flocks.push({ x, y, t, near });
      if (flocks.length > 3) flocks.shift();
    }
    if (water) rod.tapWater(x / w, y / h, press);
    if (water && (press || t - (waves.at(-1)?.t ?? 0) > 105)) {
      waves.push({ x, y, t });
      if (waves.length > 16) waves.shift();
    }
  }
  const resize = new ResizeObserver(rebuild),
    theme = new MutationObserver(rebuild),
    view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
  resize.observe(canvas);
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  view.observe(canvas);
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return {
    interact,
    cast: () => rod.cast(),
    leave() {
      pointer = undefined;
    },
    dispose() {
      resize.disconnect();
      theme.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    },
  };
}
