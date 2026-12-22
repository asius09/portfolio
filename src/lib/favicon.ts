"use client";

export type FaviconState =
  | "hero"
  | "opening"
  | "character"
  | "palette"
  | "work"
  | "project:company-brain"
  | "project:outta"
  | "project:stylesnap-ai"
  | "booking"
  | "experience"
  | "exp:babysteps"
  | "exp:only2u"
  | "exp:education"
  | "stack"
  | "activity"
  | "footer"
  | "luffy";

const SIZE = 64;
const RADIUS = 19; // rounded-xl glass squircle
const MORPH_MS = 210;

let currentState: FaviconState = "hero";
let prevState: FaviconState = "hero";
let sectionState: FaviconState = "hero";
let heroMotionState: FaviconState | null = null;
let overrideState: FaviconState | null = null;
let animStart = 0;
let morphRaf = 0;
let lastFrameAt = 0;

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let maskCanvas: HTMLCanvasElement | null = null;
let maskCtx: CanvasRenderingContext2D | null = null;
let mounted = false;

const logoCache = new Map<string, HTMLImageElement>();

function preloadLogo(src: string) {
  if (typeof window === "undefined" || logoCache.has(src)) return;
  const img = new Image();
  img.onload = () => {
    if (currentState === "exp:babysteps" || currentState === "exp:only2u") {
      paint(1);
    }
  };
  img.src = src;
  logoCache.set(src, img);
}

function isDarkTheme(): boolean {
  if (typeof document === "undefined") return false;
  const attr = document.documentElement.dataset.theme;
  if (attr === "dark") return true;
  if (attr === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function isReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false)
  );
}

function roundRectPath(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawGlassTile(c: CanvasRenderingContext2D, dark: boolean) {
  const bodyGrad = c.createLinearGradient(4, 2, 58, 62);
  if (dark) {
    bodyGrad.addColorStop(0, "rgba(44, 44, 52, 0.90)");
    bodyGrad.addColorStop(0.52, "rgba(22, 22, 27, 0.86)");
    bodyGrad.addColorStop(1, "rgba(11, 11, 14, 0.84)");
  } else {
    bodyGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    bodyGrad.addColorStop(0.55, "rgba(244, 244, 247, 0.88)");
    bodyGrad.addColorStop(1, "rgba(232, 232, 238, 0.84)");
  }

  roundRectPath(c, 2, 2, SIZE - 4, SIZE - 4, RADIUS);
  c.fillStyle = bodyGrad;
  c.fill();

  // Soft diagonal frosted glass sheen inside the borderless tile
  c.save();
  roundRectPath(c, 2, 2, SIZE - 4, SIZE - 4, RADIUS);
  c.clip();
  const sheen = c.createLinearGradient(6, 2, 42, 34);
  sheen.addColorStop(
    0,
    dark ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.85)",
  );
  sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
  c.fillStyle = sheen;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(SIZE, 0);
  c.lineTo(SIZE, 28);
  c.quadraticCurveTo(32, 21, 0, 31);
  c.closePath();
  c.fill();
  c.restore();
}

function drawMonoLogo(
  c: CanvasRenderingContext2D,
  src: string,
  crop: [number, number, number, number],
  maxW: number,
  maxH: number,
  fallback: string,
  dark: boolean,
) {
  const ink = dark ? "#f5f5f7" : "#111113";
  const img = logoCache.get(src);
  if (!img?.complete || !img.naturalWidth) {
    c.fillStyle = ink;
    c.font = "700 20px system-ui, -apple-system, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(fallback, SIZE / 2, SIZE / 2 + 1);
    return;
  }
  if (!maskCanvas) {
    maskCanvas = document.createElement("canvas");
    maskCanvas.width = SIZE;
    maskCanvas.height = SIZE;
    maskCtx = maskCanvas.getContext("2d");
  }
  if (!maskCtx || !maskCanvas) return;

  const [sx, sy, sw, sh] = crop;
  const scale = Math.min(maxW / sw, maxH / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const dx = (SIZE - dw) / 2;
  const dy = (SIZE - dh) / 2;

  const mc = maskCtx;
  mc.save();
  mc.globalCompositeOperation = "source-over";
  mc.clearRect(0, 0, SIZE, SIZE);
  mc.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  mc.globalCompositeOperation = "source-in";
  mc.fillStyle = ink;
  mc.fillRect(0, 0, SIZE, SIZE);
  mc.restore();

  c.drawImage(maskCanvas, 0, 0);
}

function drawStrawHat(c: CanvasRenderingContext2D, ink: string, soft: string) {
  c.lineWidth = 2.8;
  c.strokeStyle = ink;
  c.fillStyle = soft;
  c.beginPath();
  c.arc(32, 34.5, 10, Math.PI, 0);
  c.fill();
  c.stroke();
  c.beginPath();
  c.ellipse(32, 37.2, 18.2, 4.7, 0, 0, Math.PI * 2);
  c.stroke();
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(22.2, 34);
  c.lineTo(41.8, 34);
  c.stroke();
}

function drawGlyph(
  c: CanvasRenderingContext2D,
  state: FaviconState,
  dark: boolean,
) {
  const ink = dark ? "#f5f5f7" : "#111113";
  const mid = dark ? "rgba(245, 245, 247, 0.62)" : "rgba(17, 17, 19, 0.56)";
  const soft = dark ? "rgba(245, 245, 247, 0.28)" : "rgba(17, 17, 19, 0.22)";

  c.save();
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.lineCap = "round";
  c.lineJoin = "round";

  switch (state) {
    case "hero":
    case "character":
    case "luffy": {
      drawStrawHat(c, ink, soft);
      break;
    }

    case "opening": {
      c.lineWidth = 2.5;
      c.strokeStyle = mid;
      c.beginPath();
      c.moveTo(17, 24);
      c.lineTo(17, 17);
      c.lineTo(24, 17);
      c.moveTo(40, 47);
      c.lineTo(47, 47);
      c.lineTo(47, 40);
      c.stroke();
      c.strokeStyle = ink;
      c.beginPath();
      c.moveTo(32, 24);
      c.lineTo(32, 40);
      c.moveTo(24, 32);
      c.lineTo(40, 32);
      c.stroke();
      break;
    }

    case "palette": {
      c.font = "600 22px system-ui, -apple-system, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("⌘K", 32, 33.5);
      break;
    }

    case "work": {
      const cells: [number, number, string][] = [
        [16, 16, ink],
        [34, 16, mid],
        [16, 34, soft],
        [34, 34, ink],
      ];
      for (const [x, y, fill] of cells) {
        c.fillStyle = fill;
        roundRectPath(c, x, y, 14, 14, 4.5);
        c.fill();
      }
      break;
    }

    case "project:company-brain": {
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(28.5, 28.5, 10, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(36, 36);
      c.lineTo(45, 45);
      c.stroke();
      c.fillStyle = mid;
      c.beginPath();
      c.arc(28.5, 28.5, 3.2, 0, Math.PI * 2);
      c.fill();
      break;
    }

    case "project:outta": {
      c.lineWidth = 3.2;
      c.strokeStyle = mid;
      c.beginPath();
      c.moveTo(18, 42);
      c.quadraticCurveTo(28, 22, 43, 25);
      c.stroke();
      c.fillStyle = ink;
      c.beginPath();
      c.arc(43, 25, 4.8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = mid;
      c.beginPath();
      c.arc(18, 42, 3.4, 0, Math.PI * 2);
      c.fill();
      break;
    }

    case "project:stylesnap-ai": {
      c.fillStyle = ink;
      c.beginPath();
      c.moveTo(32, 14);
      c.quadraticCurveTo(34, 30, 50, 32);
      c.quadraticCurveTo(34, 34, 32, 50);
      c.quadraticCurveTo(30, 34, 14, 32);
      c.quadraticCurveTo(30, 30, 32, 14);
      c.fill();
      break;
    }

    case "booking": {
      c.strokeStyle = mid;
      c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(18, 32);
      c.lineTo(46, 32);
      c.stroke();
      c.fillStyle = ink;
      c.beginPath();
      c.arc(18, 32, 4.6, 0, Math.PI * 2);
      c.arc(46, 32, 4.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = mid;
      c.beginPath();
      c.arc(32, 32, 3.2, 0, Math.PI * 2);
      c.fill();
      break;
    }

    case "experience": {
      c.strokeStyle = soft;
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(23, 14);
      c.lineTo(23, 50);
      c.stroke();
      c.fillStyle = ink;
      c.beginPath();
      c.arc(23, 20, 4.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = mid;
      c.beginPath();
      c.arc(23, 33, 3.4, 0, Math.PI * 2);
      c.arc(23, 45, 3.4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = ink;
      roundRectPath(c, 31, 18, 17, 4, 2);
      c.fill();
      c.fillStyle = mid;
      roundRectPath(c, 31, 31, 13, 4, 2);
      c.fill();
      c.fillStyle = soft;
      roundRectPath(c, 31, 43, 11, 4, 2);
      c.fill();
      break;
    }

    case "exp:babysteps": {
      drawMonoLogo(c, "/babysteps.png", [69, 59, 474, 864], 36, 40, "B", dark);
      break;
    }

    case "exp:only2u": {
      drawMonoLogo(c, "/o2u.png", [30, 71, 131, 49], 44, 24, "O2U", dark);
      break;
    }

    case "exp:education": {
      c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(15, 29);
      c.lineTo(32, 21);
      c.lineTo(49, 29);
      c.lineTo(32, 37);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(22, 33);
      c.lineTo(22, 42);
      c.quadraticCurveTo(32, 46, 42, 42);
      c.lineTo(42, 33);
      c.stroke();
      break;
    }

    case "stack": {
      c.lineWidth = 2.6;
      for (let i = 0; i < 3; i++) {
        const y = 21 + i * 10;
        c.strokeStyle = i === 0 ? ink : i === 1 ? mid : soft;
        c.beginPath();
        c.moveTo(17, y);
        c.lineTo(32, y - 5.5);
        c.lineTo(47, y);
        c.lineTo(32, y + 5.5);
        c.closePath();
        c.stroke();
      }
      break;
    }

    case "activity": {
      const levels = [0.22, 0.58, 0.96, 0.45, 0.88, 0.34, 0.72, 0.28, 0.84];
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          c.globalAlpha = levels[r * 3 + col];
          c.fillStyle = ink;
          roundRectPath(c, 16 + col * 11.5, 16 + r * 11.5, 8.5, 8.5, 2.5);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      break;
    }

    case "footer": {
      c.fillStyle = mid;
      c.beginPath();
      c.arc(32, 23.5, 5.8, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = ink;
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(15, 36);
      c.quadraticCurveTo(23.5, 32, 32, 36);
      c.quadraticCurveTo(40.5, 40, 49, 36);
      c.stroke();
      c.strokeStyle = soft;
      c.beginPath();
      c.moveTo(19, 44);
      c.lineTo(45, 44);
      c.stroke();
      break;
    }
  }

  c.restore();
}

function applyIconUrl(url: string) {
  if (typeof document === "undefined") return;
  const links = document.querySelectorAll<HTMLLinkElement>(
    'link[rel="icon"], link[rel="shortcut icon"]',
  );
  if (links.length === 0) {
    const el = document.createElement("link");
    el.rel = "icon";
    el.type = "image/png";
    el.href = url;
    document.head.appendChild(el);
    return;
  }
  links.forEach((link) => {
    link.type = "image/png";
    link.href = url;
  });
}

function paint(progress: number) {
  if (typeof document === "undefined") return;
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    ctx = canvas.getContext("2d");
  }
  if (!ctx || !canvas) return;

  const dark = isDarkTheme();
  const c = ctx;
  c.clearRect(0, 0, SIZE, SIZE);

  const ease = 1 - Math.pow(1 - progress, 3);
  drawGlassTile(c, dark);

  if (progress < 1 && prevState !== currentState) {
    c.save();
    c.globalAlpha = 1 - ease;
    const outScale = 1 - 0.1 * ease;
    c.translate(SIZE / 2, SIZE / 2);
    c.scale(outScale, outScale);
    c.translate(-SIZE / 2, -SIZE / 2);
    drawGlyph(c, prevState, dark);
    c.restore();

    c.save();
    c.globalAlpha = ease;
    const inScale = 0.88 + 0.12 * ease;
    c.translate(SIZE / 2, SIZE / 2);
    c.scale(inScale, inScale);
    c.translate(-SIZE / 2, -SIZE / 2);
    drawGlyph(c, currentState, dark);
    c.restore();
  } else {
    drawGlyph(c, currentState, dark);
  }

  try {
    applyIconUrl(canvas.toDataURL("image/png"));
  } catch {
    /* Ignore security/canvas fallback issues. */
  }
}

function stepMorph(now: number) {
  const elapsed = now - animStart;
  const p = Math.min(1, elapsed / MORPH_MS);
  if (p === 1 || now - lastFrameAt >= 55) {
    lastFrameAt = now;
    paint(p);
  }
  if (p < 1) {
    morphRaf = requestAnimationFrame(stepMorph);
  } else {
    morphRaf = 0;
    prevState = currentState;
  }
}

function resolveNextState(): FaviconState {
  return overrideState ?? heroMotionState ?? sectionState;
}

function transitionTo(next: FaviconState) {
  if (!mounted || next === currentState) return;
  prevState = currentState;
  currentState = next;
  cancelAnimationFrame(morphRaf);

  if (isReducedMotion()) {
    prevState = currentState;
    paint(1);
    return;
  }

  animStart = performance.now();
  lastFrameAt = 0;
  morphRaf = requestAnimationFrame(stepMorph);
}

export function setFaviconOverride(state: FaviconState | null) {
  overrideState = state;
  transitionTo(resolveNextState());
}

export function setFaviconSection(state: FaviconState) {
  sectionState = state;
  transitionTo(resolveNextState());
}

export function setFaviconPalette(_paletteName: string) {
  void _paletteName;
  if (mounted && currentState === "activity") {
    paint(1);
  }
}

export function mountFaviconController(): () => void {
  if (typeof window === "undefined") return () => {};
  mounted = true;
  preloadLogo("/babysteps.png");
  preloadLogo("/o2u.png");
  paint(1);

  const themeObserver = new MutationObserver(() => {
    paint(1);
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  const bp = document.querySelector<HTMLElement>(".blueprint");
  const syncHeroMotion = () => {
    if (!bp) return;
    if (
      bp.hasAttribute("data-character-active") ||
      bp.hasAttribute("data-traversing")
    ) {
      heroMotionState = "character";
    } else if (bp.hasAttribute("data-playing")) {
      heroMotionState = "opening";
    } else {
      heroMotionState = null;
    }
    transitionTo(resolveNextState());
  };
  const bpObserver = bp ? new MutationObserver(syncHeroMotion) : null;
  if (bp && bpObserver) {
    bpObserver.observe(bp, {
      attributes: true,
      attributeFilter: [
        "data-playing",
        "data-character-active",
        "data-traversing",
      ],
    });
    syncHeroMotion();
  }

  const sections: [string, FaviconState][] = [
    ["top", "hero"],
    ["project-section", "work"],
    ["about-section", "booking"],
    ["experience-section", "experience"],
    ["stack-section", "stack"],
    ["github-contributions-section", "activity"],
    ["footer-section", "footer"],
  ];

  const ratios = new Map<FaviconState, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const match = sections.find(([id]) => id === entry.target.id);
        if (!match) continue;
        ratios.set(
          match[1],
          entry.isIntersecting ? entry.intersectionRatio : 0,
        );
      }
      if (window.scrollY < 160) {
        setFaviconSection("hero");
        return;
      }
      let best: FaviconState = "hero";
      let bestRatio = 0;
      for (const [, state] of sections) {
        const r = ratios.get(state) ?? 0;
        if (r > bestRatio) {
          bestRatio = r;
          best = state;
        }
      }
      if (bestRatio > 0) setFaviconSection(best);
    },
    { threshold: [0, 0.2, 0.45, 0.7] },
  );

  for (const [id] of sections) {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  }

  const onScroll = () => {
    if (window.scrollY < 160 && sectionState !== "hero") {
      setFaviconSection("hero");
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  return () => {
    mounted = false;
    cancelAnimationFrame(morphRaf);
    themeObserver.disconnect();
    bpObserver?.disconnect();
    observer.disconnect();
    window.removeEventListener("scroll", onScroll);
  };
}
