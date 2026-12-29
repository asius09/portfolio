"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { setFaviconOverride } from "../../lib/favicon";
import { sound } from "../../lib/sound";

const BLUR_HEIGHT = 54;
const GROUND_OFFSET = 6;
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

type DockPhase = "none" | "boarding" | "docked" | "unboarding";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

function loadSprites() {
  const sources = [
    ...WALK_SOURCES,
    "/luffy/idle.webp",
    "/luffy/blush.webp",
    "/luffy/sit.webp",
    "/luffy/sleep.webp",
    "/luffy/day.webp",
    "/luffy/fly.webp",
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

/**
 * Persistent sequential Luffy companion across the viewport.
 * Drops naturally from Hero's handoff onto the blurred walkway, walks with scroll,
 * and hops cleanly onto the Footer dock before handing off to Fishing Luffy.
 */
export function LuffyWalker() {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blurRef = useRef<HTMLDivElement>(null);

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
      canvas!.height = Math.ceil(vh * dpr);
      canvas!.style.width = `${vw}px`;
      canvas!.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    function computeProgress() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      return clamp(window.scrollY / maxScroll, 0, 1);
    }

    function waypointFor(progress: number) {
      return clamp(vw * (0.82 - progress * 0.575), 48, Math.max(48, vw - 48));
    }

    const anglerEl = document.querySelector<HTMLElement>(
      '[aria-label="Fish with Luffy"]',
    );
    const initAnglerRect = anglerEl?.getBoundingClientRect();
    const startsDocked = Boolean(
      initAnglerRect &&
      initAnglerRect.width > 0 &&
      initAnglerRect.bottom <= vh - 12 &&
      initAnglerRect.bottom > 36,
    );
    if (anglerEl) {
      anglerEl.style.transition =
        "opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)";
      anglerEl.style.opacity = startsDocked ? "1" : "0";
    }

    const initialP = computeProgress();
    let x =
      startsDocked && initAnglerRect
        ? clamp(initAnglerRect.left + initAnglerRect.width / 2, 40, vw - 40)
        : waypointFor(initialP);
    let targetX = x;
    let vx = 0;
    let yOffset = 0;
    let vy = 0;
    let dropping = false;
    let landingUntil = 0;
    let landSquish = 0;
    let pendingDropOrigin: { x: number; y: number } | null = null;

    let dockPhase: DockPhase = startsDocked ? "docked" : "none";
    let dockT = startsDocked ? 1 : 0;
    let dockStartX = x;
    let dockStartY = vh - GROUND_OFFSET;
    let swapAlpha = startsDocked ? 0 : 1;

    let cursorX = x;
    let cursorY = 0;
    let hasCursor = false;
    let facing: 1 | -1 = -1;
    let stepDistance = 0;
    let poseScale = 1;
    let patrolDir: 1 | -1 = -1;
    let activeSrc = startsDocked ? "/luffy/sit.webp" : "/luffy/idle.webp";
    let prevSrc = activeSrc;
    let poseBlend = 1;
    let lastActivityAt = performance.now();
    let grinUntil = 0;
    let persisted = startsDocked;
    let alpha = startsDocked ? 1 : 0;
    let blurShown = false;
    let anglerShown = startsDocked;
    const dust: Dust[] = [];

    function spawnDust(
      originX: number,
      originY: number,
      dir: number,
      count: number,
    ) {
      for (let i = 0; i < count; i++) {
        dust.push({
          x: originX - dir * (4 + i * 3) + (i - count / 2) * 4,
          y: originY - 1.5 - (i % 2) * 1.5,
          vx: -dir * (16 + i * 6) + (i - 1) * 10,
          vy: -(9 + (i % 3) * 4),
          r: 1.6 + (i % 2) * 0.6,
          age: 0,
          life: 0.34 + i * 0.04,
        });
      }
    }

    function beginDrop(originX: number, originScreenY: number) {
      const groundY = vh - GROUND_OFFSET;
      persisted = true;
      alpha = 1;
      x = clamp(originX, 36, Math.max(36, vw - 36));
      targetX = waypointFor(computeProgress());
      facing = targetX < x ? -1 : 1;
      const startScreenY = clamp(originScreenY, -32, groundY - 24);
      yOffset = startScreenY - groundY;
      vy = originScreenY > 40 ? -185 : 40;
      vx = (targetX - x) * 1.4;
      dropping = true;
      activeSrc = "/luffy/fly.webp";
      prevSrc = "/luffy/fly.webp";
      poseBlend = 1;
      poseScale = 1;
      lastActivityAt = performance.now();
    }

    function onHandoff(e: Event) {
      const detail = (e as CustomEvent<{ x?: number; y?: number }>).detail;
      if (
        detail &&
        typeof detail.x === "number" &&
        typeof detail.y === "number"
      ) {
        pendingDropOrigin = { x: detail.x, y: detail.y };
        if (sprites) {
          beginDrop(detail.x, detail.y);
          pendingDropOrigin = null;
        }
      }
    }

    function onScroll() {
      if (dockPhase === "none") {
        const nextTarget = waypointFor(computeProgress());
        if (Math.abs(nextTarget - targetX) > 1.5) {
          targetX = nextTarget;
          lastActivityAt = performance.now();
        }
      }
    }

    function onPointerMove(e: PointerEvent) {
      cursorX = e.clientX;
      cursorY = e.clientY;
      hasCursor = true;
    }

    function onPointerDown(e: PointerEvent) {
      if (e.button !== 0 || alpha < 0.4 || dropping || dockPhase !== "none")
        return;
      if (Math.abs(e.clientX - x) < 40 && e.clientY > vh - BLUR_HEIGHT - 44) {
        lastActivityAt = performance.now();
        grinUntil = lastActivityAt + 750;
        sound.boop();
        setFaviconOverride("luffy");
        window.setTimeout(() => setFaviconOverride(null), 750);
        if (yOffset === 0) {
          vy = -125;
          spawnDust(x, vh - GROUND_OFFSET, facing, 2);
        }
      }
    }

    function onResize() {
      resize();
      if (dockPhase === "none") targetX = waypointFor(computeProgress());
    }

    function resetToHero() {
      persisted = false;
      dropping = false;
      pendingDropOrigin = null;
      dockPhase = "none";
      dockT = 0;
      swapAlpha = 1;
      alpha = 0;
      yOffset = 0;
      vy = 0;
      vx = 0;
      if (blurRef.current && blurShown) {
        blurShown = false;
        blurRef.current.style.opacity = "0";
      }
      if (anglerEl && anglerShown) {
        anglerShown = false;
        anglerEl.style.opacity = "0";
      }
    }

    function onReplayOpening() {
      resetToHero();
    }

    window.addEventListener("luffy-handoff", onHandoff);
    window.addEventListener("replay-opening", onReplayOpening);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize);

    let prevTime = performance.now();

    function drawSprite(
      sprite: HTMLImageElement,
      opacity: number,
      drawX: number,
      drawY: number,
      tilt: number,
      scaleX: number,
      scaleY: number,
      size: number,
    ) {
      if (!sprite.naturalWidth || opacity <= 0.01) return;
      const h = 240 * size * poseScale * scaleY;
      const w =
        (h * (scaleX / scaleY) * sprite.naturalWidth) / sprite.naturalHeight;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(drawX, drawY);
      ctx.rotate(tilt);
      ctx.scale(facing, 1);
      ctx.drawImage(sprite, -w * 0.5, -h, w, h);
      ctx.restore();
    }

    function tick(now: number) {
      if (document.hidden) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (!sprites) return;

      if (pendingDropOrigin) {
        beginDrop(pendingDropOrigin.x, pendingDropOrigin.y);
        pendingDropOrigin = null;
      }

      const heroOwnsLuffy = Boolean(
        document.documentElement.dataset.opening === "pending" ||
        document.querySelector(
          "[data-playing], [data-traversing], [data-character-active]",
        ),
      );
      if (heroOwnsLuffy) {
        if (persisted || dropping || dockPhase !== "none" || alpha > 0) {
          resetToHero();
        }
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas!.width, canvas!.height);
        ctx.restore();
        return;
      }

      const heroPeeling = Boolean(document.querySelector("[data-peeling]"));
      if (!persisted && !heroPeeling && !document.hidden) {
        const heroRect = document
          .querySelector<HTMLElement>(".band.intro")
          ?.getBoundingClientRect();
        const dropStartY =
          heroRect && heroRect.bottom > 40 && heroRect.bottom < vh - 80
            ? heroRect.bottom
            : -28;
        const dropStartX =
          heroRect && heroRect.width > 0
            ? clamp(heroRect.right - 160, 48, vw - 48)
            : waypointFor(computeProgress());
        beginDrop(dropStartX, dropStartY);
      }

      const groundY = vh - GROUND_OFFSET;
      const anglerRect = anglerEl?.getBoundingClientRect();
      const dockVisible = Boolean(
        persisted &&
        !dropping &&
        anglerRect &&
        anglerRect.width > 0 &&
        anglerRect.bottom <= vh - 12 &&
        anglerRect.bottom > 36,
      );
      const dockCenterX = anglerRect
        ? clamp(anglerRect.left + anglerRect.width / 2, 40, vw - 40)
        : x;
      const dockSeatY = anglerRect ? anglerRect.bottom : groundY;

      // Dock boarding / unboarding state machine with hysteresis to avoid edge flicker.
      if (dockPhase === "none" && dockVisible) {
        targetX = dockCenterX;
        if (Math.abs(x - dockCenterX) <= 84) {
          dockPhase = "boarding";
          dockT = 0;
          dockStartX = x;
          dockStartY = groundY;
          facing = dockCenterX >= x ? 1 : -1;
          spawnDust(x, groundY, facing, 3);
        }
      } else if (
        (dockPhase === "docked" || dockPhase === "boarding") &&
        anglerRect &&
        anglerRect.bottom > vh + 24
      ) {
        dockPhase = "unboarding";
        dockT = 0;
        dockStartX = dockCenterX;
        dockStartY = Math.min(groundY, dockSeatY);
        x = dockCenterX;
        targetX = waypointFor(computeProgress());
        facing = targetX >= x ? 1 : -1;
        swapAlpha = 1;
      }

      if (dockPhase === "boarding") {
        dockT = Math.min(1, dockT + dt / 0.44);
        if (dockT >= 1) {
          dockPhase = "docked";
          x = dockCenterX;
          vx = 0;
        }
      } else if (dockPhase === "unboarding") {
        dockT = Math.min(1, dockT + dt / 0.38);
        if (dockT >= 1) {
          dockPhase = "none";
          yOffset = 0;
          vy = 0;
          landSquish = 0.18;
          landingUntil = now + 180;
          lastActivityAt = now;
          spawnDust(x, groundY, facing, 3);
        }
      }

      const nextAnglerShown = dockPhase === "docked";
      if (dockPhase === "docked") {
        // Cross-dissolve over 220ms alongside Fishing Luffy so opacity never dips.
        swapAlpha = Math.max(0, swapAlpha - dt / 0.22);
      } else {
        swapAlpha = Math.min(1, swapAlpha + dt / 0.14);
      }
      if (anglerEl && anglerShown !== nextAnglerShown) {
        anglerShown = nextAnglerShown;
        anglerEl.style.opacity = anglerShown ? "1" : "0";
      }

      const hidden = !persisted || document.hidden;
      alpha += ((hidden ? 0 : 1) - alpha) * Math.min(1, dt * 8);
      const effectiveAlpha = alpha * swapAlpha;

      const nextBlurShown =
        persisted &&
        !document.hidden &&
        !dockVisible &&
        dockPhase === "none" &&
        (!dropping || yOffset > -groundY * 0.45);
      if (blurRef.current && blurShown !== nextBlurShown) {
        blurShown = nextBlurShown;
        blurRef.current.style.opacity = blurShown ? "1" : "0";
      }

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx.restore();

      if (effectiveAlpha < 0.02) return;

      const idleSeconds = (now - lastActivityAt) / 1000;

      if (dockPhase === "none" && (dropping || yOffset < 0 || vy < 0)) {
        const gravity = dropping ? 1020 : 620;
        vy += gravity * dt;
        yOffset += vy * dt;
        if (yOffset >= 0) {
          const wasDropping = dropping;
          yOffset = 0;
          vy = 0;
          dropping = false;
          if (wasDropping) {
            landingUntil = now + 260;
            landSquish = 0.24;
            lastActivityAt = now;
            sound.land();
            spawnDust(x, groundY, facing, 5);
          }
        }
      }

      landSquish = Math.max(0, landSquish - dt * 1.4);

      if (dockPhase === "none" && !dropping && idleSeconds >= 13.5) {
        const anchor = waypointFor(computeProgress());
        const nextPatrol = clamp(
          anchor + patrolDir * 72,
          48,
          Math.max(48, vw - 48),
        );
        patrolDir = patrolDir === 1 ? -1 : 1;
        targetX = nextPatrol;
        lastActivityAt = now;
      }

      let renderX = x;
      let renderY = groundY + yOffset;
      let renderShadowY = groundY;
      let renderAir = clamp(-yOffset / 140, 0, 1);

      if (dockPhase === "boarding") {
        const p = easeOutCubic(dockT);
        renderX = dockStartX + (dockCenterX - dockStartX) * p;
        x = renderX;
        const baseLine = dockStartY + (dockSeatY - dockStartY) * p;
        const arc = Math.sin(dockT * Math.PI) * 32;
        renderY = baseLine - arc;
        renderShadowY = baseLine;
        renderAir = clamp(arc / 40, 0, 1);
      } else if (dockPhase === "docked") {
        renderX = dockCenterX;
        renderY = dockSeatY;
        renderShadowY = dockSeatY;
        renderAir = 0;
        x = dockCenterX;
      } else if (dockPhase === "unboarding") {
        const p = easeOutCubic(dockT);
        renderX = dockStartX + (targetX - dockStartX) * Math.min(1, p * 0.35);
        x = renderX;
        const baseLine = dockStartY + (groundY - dockStartY) * p;
        const arc = Math.sin(dockT * Math.PI) * 24;
        renderY = baseLine - arc;
        renderShadowY = baseLine;
        renderAir = clamp(arc / 40, 0, 1);
      } else {
        const deltaX = targetX - x;
        const dist = Math.abs(deltaX);
        if (dropping) {
          const airDesiredVx = clamp(deltaX * 2.4, -180, 180);
          vx += (airDesiredVx - vx) * Math.min(1, dt * 4.5);
        } else {
          const maxWalkSpeed = dockVisible ? 200 : 132;
          const speedCap = clamp(dist * 2.2, 48, maxWalkSpeed);
          const desiredVx = dist > 4 ? (deltaX >= 0 ? 1 : -1) * speedCap : 0;
          vx += (desiredVx - vx) * Math.min(1, dt * (dist > 4 ? 7.5 : 10));
          if (Math.abs(vx) < 1.5 && dist <= 4) vx = 0;
        }
        const prevX = x;
        x = clamp(x + vx * dt, 36, Math.max(36, vw - 36));
        renderX = x;
        const moved = Math.abs(x - prevX);
        const speed = Math.abs(vx);
        if (!dropping && yOffset === 0 && speed > 10) {
          facing = vx >= 0 ? 1 : -1;
          const prevBeat = Math.floor(stepDistance / 20);
          stepDistance += moved;
          if (Math.floor(stepDistance / 20) !== prevBeat && speed > 105) {
            spawnDust(x, groundY, facing, 1);
          }
        } else if (dropping && speed > 18) {
          facing = vx >= 0 ? 1 : -1;
        }
        renderY = groundY + yOffset;
      }

      const speed = Math.abs(vx);
      const walking =
        dockPhase === "none" && !dropping && yOffset === 0 && speed > 10;

      const dark = document.documentElement.dataset.theme === "dark";
      const size = vw < 640 ? 0.24 : 0.27;
      const nearCursor =
        hasCursor &&
        cursorY > vh - 108 &&
        Math.abs(cursorX - x) < 76 &&
        idleSeconds < 4;

      let nextSrc: string = "/luffy/idle.webp";
      let tilt = 0;
      let bob = 0;
      let squishX = 1;
      let squishY = 1;
      let targetScale = 1;

      if (dockPhase === "boarding") {
        nextSrc = dockT < 0.72 ? "/luffy/fly.webp" : "/luffy/sit.webp";
        tilt = dockT < 0.72 ? facing * (0.14 - dockT * 0.2) : 0;
        targetScale = dockT < 0.72 ? 0.96 : 0.84;
      } else if (dockPhase === "docked") {
        nextSrc = "/luffy/sit.webp";
        targetScale = 0.84;
      } else if (dockPhase === "unboarding") {
        nextSrc = dockT < 0.78 ? "/luffy/fly.webp" : "/luffy/sit.webp";
        tilt = facing * 0.08 * (1 - dockT);
      } else if (dropping) {
        nextSrc = "/luffy/fly.webp";
        tilt = clamp(vy * 0.00045 * facing, -0.28, 0.26);
        squishY = 1.07;
        squishX = 0.94;
      } else if (now < landingUntil) {
        nextSrc = "/luffy/sit.webp";
        targetScale = 0.88;
        squishY = 1 - landSquish;
        squishX = 1 + landSquish * 0.85;
      } else if (walking) {
        const beat = WALK_SEQUENCE[Math.floor(stepDistance / 20) % 4];
        nextSrc = WALK_SOURCES[beat];
        bob = beat === 1 ? 1.8 : 0;
        tilt = facing * 0.032;
      } else if (yOffset < -3) {
        nextSrc = "/luffy/blush.webp";
        squishY = 1.04;
      } else if (now < grinUntil || nearCursor) {
        nextSrc = "/luffy/blush.webp";
      } else if (idleSeconds > 6.5) {
        nextSrc = dark ? "/luffy/sleep.webp" : "/luffy/day.webp";
        targetScale = 0.78;
        squishY = 0.985 + 0.015 * Math.sin(now * 0.0028);
      } else if (idleSeconds > 3.4) {
        nextSrc = "/luffy/sit.webp";
        targetScale = 0.82;
      } else if (idleSeconds > 1.8) {
        nextSrc = "/luffy/blush.webp";
      }

      if (nextSrc !== activeSrc) {
        prevSrc = activeSrc;
        activeSrc = nextSrc;
        const isWalkSwap =
          prevSrc.includes("/walk") && nextSrc.includes("/walk");
        poseBlend = isWalkSwap ? 1 : 0;
      }
      poseBlend = Math.min(1, poseBlend + dt * 5.5);
      poseScale += (targetScale - poseScale) * Math.min(1, dt * 8);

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
        ctx.globalAlpha = effectiveAlpha * 0.3 * lifeT;
        ctx.fillStyle = muted;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const activeImg = sprites.get(activeSrc);
      if (!activeImg?.naturalWidth) return;

      const drawHeight = 240 * size * poseScale * squishY;
      const drawWidth =
        (drawHeight * (squishX / squishY) * activeImg.naturalWidth) /
        activeImg.naturalHeight;
      const drawY = renderY - bob;

      ctx.save();
      ctx.globalAlpha = effectiveAlpha;
      ctx.fillStyle = dark
        ? `rgba(255, 255, 255, ${0.14 * (1 - 0.72 * renderAir)})`
        : `rgba(24, 24, 28, ${0.16 * (1 - 0.72 * renderAir)})`;
      ctx.beginPath();
      ctx.ellipse(
        renderX,
        renderShadowY,
        drawWidth * (0.34 * (1 - 0.45 * renderAir)),
        1.8,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();

      if (poseBlend < 1) {
        const prevImg = sprites.get(prevSrc);
        if (prevImg) {
          drawSprite(
            prevImg,
            effectiveAlpha * (1 - poseBlend),
            renderX,
            drawY,
            tilt,
            squishX,
            squishY,
            size,
          );
        }
      }
      drawSprite(
        activeImg,
        effectiveAlpha * poseBlend,
        renderX,
        drawY,
        tilt,
        squishX,
        squishY,
        size,
      );

      if (dockPhase === "none" && !dropping && !walking && idleSeconds > 7.0) {
        const pulse = (now * 0.0012) % 1;
        ctx.save();
        ctx.globalAlpha = effectiveAlpha * Math.sin(pulse * Math.PI) * 0.72;
        ctx.fillStyle = muted;
        ctx.font = "italic 10px system-ui";
        ctx.fillText(
          "z",
          renderX + facing * 14,
          drawY - drawHeight * (0.72 + pulse * 0.14),
        );
        ctx.font = "italic 12px system-ui";
        ctx.fillText(
          "z",
          renderX + facing * 20,
          drawY - drawHeight * (0.84 + pulse * 0.18),
        );
        ctx.restore();
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else if (!raf && !disposed) {
        prevTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    raf = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (anglerEl) {
        anglerEl.style.opacity = "";
        anglerEl.style.transition = "";
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("luffy-handoff", onHandoff);
      window.removeEventListener("replay-opening", onReplayOpening);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <>
      <div
        ref={blurRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          height: `${BLUR_HEIGHT}px`,
          pointerEvents: "none",
          zIndex: 39,
          opacity: 0,
          transition: "opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "opacity",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
          background:
            "linear-gradient(to top, color-mix(in srgb, var(--paper) 42%, transparent) 0%, color-mix(in srgb, var(--paper) 12%, transparent) 55%, transparent 100%)",
          maskImage:
            "linear-gradient(to top, #000 0%, rgba(0, 0, 0, 0.55) 45%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to top, #000 0%, rgba(0, 0, 0, 0.55) 45%, transparent 100%)",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />
    </>
  );
}
