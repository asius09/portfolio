"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

const STAGE_HEIGHT = 84;
const GROUND_OFFSET = 4;
const WALK_SOURCES = [
  "/luffy/walk0.webp",
  "/luffy/walk1.webp",
  "/luffy/walk2.webp",
] as const;
const WALK_SEQUENCE = [0, 1, 2, 1] as const;

type Dust = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
  life: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function loadSprites() {
  const sources = [
    ...WALK_SOURCES,
    "/luffy/idle.webp",
    "/luffy/blush.webp",
    "/luffy/sit.webp",
    "/luffy/sleep.webp",
    "/luffy/day.webp",
  ];
  const map = new Map<string, HTMLImageElement>();
  const promises = sources.map(
    (src) =>
      new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject(new Error(`Failed to load ${src}`));
        img.src = src;
        map.set(src, img);
      }),
  );
  return Promise.all(promises).then(() => map);
}

export function LuffyWalker() {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduced) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;

    let disposed = false;
    let raf = 0;
    let sprites: Map<string, HTMLImageElement> | undefined;

    loadSprites()
      .then((loaded) => {
        if (!disposed) sprites = loaded;
      })
      .catch(() => {
        /* Fail softly if images cannot be loaded. */
      });

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.ceil(vw * dpr);
      canvas!.height = Math.ceil(STAGE_HEIGHT * dpr);
      canvas!.style.width = `${vw}px`;
      canvas!.style.height = `${STAGE_HEIGHT}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    let x = clamp(vw * 0.78, 48, Math.max(48, vw - 48));
    let vx = 0;
    let jumpY = 0;
    let jumpVy = 0;
    let targetX = x;
    let cursorX = x;
    let cursorY = vh * 0.5;
    let hasCursor = false;
    let facing: 1 | -1 = -1;
    let stepDistance = 0;
    let lastInputAt = performance.now();
    let nextWanderAt = lastInputAt + 3500;
    let grinUntil = 0;
    let alpha = 0;
    let footerNear = false;
    const dust: Dust[] = [];

    const footerEl = document.getElementById("footer-section");
    const observer =
      footerEl && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              footerNear = Boolean(entries[0]?.isIntersecting);
            },
            { threshold: 0.05 },
          )
        : undefined;
    if (footerEl && observer) observer.observe(footerEl);

    function spawnDust(originX: number, dir: number, count: number) {
      for (let i = 0; i < count; i++) {
        dust.push({
          x: originX - dir * (4 + Math.random() * 6),
          y: STAGE_HEIGHT - GROUND_OFFSET - 1 - Math.random() * 3,
          vx: -dir * (12 + Math.random() * 22),
          vy: -(6 + Math.random() * 12),
          r: 1.4 + Math.random() * 1.6,
          age: 0,
          life: 0.28 + Math.random() * 0.14,
        });
      }
    }

    function onPointerMove(e: PointerEvent) {
      const now = performance.now();
      cursorX = e.clientX;
      cursorY = e.clientY;
      hasCursor = true;

      const wasSleeping = now - lastInputAt > 10500;
      lastInputAt = now;
      nextWanderAt = now + 4500;

      // Walk around the cursor rather than parking directly beneath the pointer.
      const offset = x <= cursorX ? -52 : 52;
      targetX = clamp(cursorX + offset, 40, Math.max(40, vw - 40));

      if (wasSleeping && jumpY === 0) {
        jumpVy = -115;
        grinUntil = now + 500;
      }
    }

    function onPointerDown(e: PointerEvent) {
      if (e.button !== 0) return;
      const now = performance.now();
      lastInputAt = now;
      nextWanderAt = now + 4500;
      cursorX = e.clientX;
      cursorY = e.clientY;
      hasCursor = true;
      targetX = clamp(
        cursorX + (x <= cursorX ? -48 : 48),
        40,
        Math.max(40, vw - 40),
      );
      if (jumpY === 0) {
        jumpVy = -135;
        spawnDust(x, facing, 3);
      }
      grinUntil = now + 650;
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", resize);

    let prevTime = performance.now();

    function tick(now: number) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (!sprites) return;

      const heroBusy = Boolean(
        document.querySelector(
          "[data-playing], [data-peeling], [data-traversing]",
        ),
      );
      const hidden = heroBusy || footerNear || document.hidden;
      alpha += ((hidden ? 0 : 1) - alpha) * Math.min(1, dt * 7);

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx.restore();

      if (alpha < 0.02) return;

      const idleSeconds = (now - lastInputAt) / 1000;

      // Occasional curious stroll when the user pauses before resting.
      if (idleSeconds > 3.5 && idleSeconds < 9 && now >= nextWanderAt) {
        const step = (Math.random() > 0.5 ? 1 : -1) * (55 + Math.random() * 85);
        targetX = clamp(x + step, 48, Math.max(48, vw - 48));
        nextWanderAt = now + 3200 + Math.random() * 2400;
      }

      if (jumpY < 0 || jumpVy < 0) {
        jumpVy += 640 * dt;
        jumpY += jumpVy * dt;
        if (jumpY >= 0) {
          jumpY = 0;
          jumpVy = 0;
        }
      }

      const deltaX = targetX - x;
      const dist = Math.abs(deltaX);
      const speedCap = dist > 200 ? 270 : clamp(dist * 2.2, 85, 195);
      const desiredVx = dist > 8 ? (deltaX >= 0 ? 1 : -1) * speedCap : 0;

      vx += (desiredVx - vx) * Math.min(1, dt * (dist > 8 ? 10 : 14));
      if (Math.abs(vx) < 2 && dist <= 8) vx = 0;

      const prevX = x;
      x = clamp(x + vx * dt, 32, Math.max(32, vw - 32));
      const moved = Math.abs(x - prevX);
      const speed = Math.abs(vx);
      const walking = speed > 14;

      if (walking) {
        facing = vx >= 0 ? 1 : -1;
        const prevBeat = Math.floor(stepDistance / 18);
        stepDistance += moved;
        if (Math.floor(stepDistance / 18) !== prevBeat && speed > 180) {
          spawnDust(x, facing, 1);
        }
      } else if (hasCursor && idleSeconds < 7) {
        if (Math.abs(cursorX - x) > 12) facing = cursorX >= x ? 1 : -1;
      }

      const dark = document.documentElement.dataset.theme === "dark";
      const size = vw < 640 ? 0.24 : 0.27;
      const groundY = STAGE_HEIGHT - GROUND_OFFSET;
      const nearCursor =
        hasCursor &&
        cursorY > vh - 160 &&
        Math.abs(cursorX - x) < 110 &&
        idleSeconds < 4;

      let src: string = "/luffy/idle.webp";
      let tilt = 0;
      let bob = 0;
      let squish = 1;
      let poseScale = 1;

      if (walking) {
        const beat = WALK_SEQUENCE[Math.floor(stepDistance / 18) % 4];
        src = WALK_SOURCES[beat];
        // Subtle stride bounce synced cleanly with the passing frame (beat === 1).
        bob = beat === 1 ? 2.2 : 0;
        tilt = facing * (0.04 + (speed > 200 ? 0.04 : 0));
      } else if (jumpY < -3) {
        src = "/luffy/blush.webp";
        squish = 1.05;
      } else if (now < grinUntil || nearCursor) {
        src = "/luffy/blush.webp";
      } else if (idleSeconds > 10.5) {
        src = dark ? "/luffy/sleep.webp" : "/luffy/day.webp";
        poseScale = 0.78;
        squish = 0.985 + 0.015 * Math.sin(now * 0.003);
      } else if (idleSeconds > 7.5) {
        src = "/luffy/sit.webp";
        poseScale = 0.82;
      }

      // Render dust specks cleanly behind Luffy's feet.
      const muted =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--muted")
          .trim() || "#888";
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i];
        p.age += dt;
        if (p.age >= p.life) {
          dust.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const lifeT = 1 - p.age / p.life;
        ctx.save();
        ctx.globalAlpha = alpha * 0.3 * lifeT;
        ctx.fillStyle = muted;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const img = sprites.get(src);
      if (!img?.naturalWidth) return;

      const drawHeight = 240 * size * poseScale * squish;
      const drawWidth = (drawHeight * img.naturalWidth) / img.naturalHeight;
      const drawY = groundY + jumpY - bob;
      const air = clamp((-jumpY + bob) / 22, 0, 1);

      ctx.save();
      ctx.globalAlpha = alpha;

      // Ground shadow under sandals.
      ctx.fillStyle = dark
        ? `rgba(255, 255, 255, ${0.13 * (1 - 0.5 * air)})`
        : `rgba(24, 24, 28, ${0.15 * (1 - 0.5 * air)})`;
      ctx.beginPath();
      ctx.ellipse(x, groundY, drawWidth * 0.34, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(x, drawY);
      ctx.rotate(tilt);
      ctx.scale(facing, 1);
      ctx.drawImage(img, -drawWidth * 0.5, -drawHeight, drawWidth, drawHeight);
      ctx.restore();

      if (idleSeconds > 10.8) {
        const pulse = (now * 0.0012) % 1;
        ctx.save();
        ctx.globalAlpha = alpha * Math.sin(pulse * Math.PI) * 0.72;
        ctx.fillStyle = muted;
        ctx.font = "italic 10px system-ui";
        ctx.fillText(
          "z",
          x + facing * 14,
          drawY - drawHeight * (0.72 + pulse * 0.14),
        );
        ctx.font = "italic 12px system-ui";
        ctx.fillText(
          "z",
          x + facing * 20,
          drawY - drawHeight * (0.84 + pulse * 0.18),
        );
        ctx.restore();
      }
    }

    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", resize);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: `${STAGE_HEIGHT}px`,
        pointerEvents: "none",
        zIndex: 40,
      }}
    />
  );
}
