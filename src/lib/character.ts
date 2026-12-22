import { anchors, journeyFrame } from "./journey";
import { jump, createPull, release, touchdown, takeoff } from "./pullPhysics";
import {
  characterAssets,
  decodeFrames,
  type CharacterAssets,
  type Pose,
  type BodyFrame,
  type HandFrame,
} from "./characterAssets";

import { animate } from "motion";
import { clamp, smooth } from "./wireframe";
import type { HeroGeometry, Point } from "./heroGeometry";

const beats = [
  [0, "reaching"],
  [0.31, "grabbing"],
  [0.55, "launching"],
  [1.07, "landing"],
  [1.23, "skidding"],
  [1.48, "pulling"],
  [release, "releasing"],
  [touchdown, "reacting"],
  [4.74, "idle"],
] as const;

export function poseAt(seconds: number) {
  let pose: (typeof beats)[number][1] = "reaching";
  for (const [time, state] of beats) if (seconds >= time) pose = state;
  return pose;
}

const progress = (time: number, start: number, duration: number) =>
  clamp((time - start) / duration);
const stance = (w: number) =>
  w < 520 ? { seat: w * 0.59, size: 0.43 } : { seat: w - 188, size: 0.56 };
const arc = (p: number) => 4 * p * (1 - p);

export function frameAt(assets: CharacterAssets, pose: Pose, t: number) {
  const frames = assets.poses[pose];
  const index = beats.findIndex(([, state]) => state === pose);
  const fraction =
    index < 0
      ? clamp(t)
      : index === beats.length - 1
        ? 1
        : progress(t, beats[index][0], beats[index + 1][0] - beats[index][0]);
  return frames[
    Math.min(frames.length - 1, Math.floor(fraction * frames.length))
  ];
}

// Local sprite coordinates and Canvas transforms share this exact matrix.
export function anchor(
  origin: Point,
  pivot: Point,
  point: Point,
  width: number,
  height: number,
  angle: number,
): Point {
  const dx = (point[0] - pivot[0]) * width,
    dy = (point[1] - pivot[1]) * height;
  return [
    origin[0] + dx * Math.cos(angle) - dy * Math.sin(angle),
    origin[1] + dx * Math.sin(angle) + dy * Math.cos(angle),
  ];
}

export function rubberArm(
  from: Point,
  to: Point,
  rest: number,
  width: number,
  bend: number,
) {
  const dx = to[0] - from[0],
    dy = to[1] - from[1];
  const length = Math.max(0.001, Math.hypot(dx, dy));
  const stretch = Math.max(1, length / rest);
  const offset =
    Math.sign(bend) *
    Math.min(length * 0.48, Math.abs(bend) / Math.sqrt(stretch));
  const control: Point = [
    (from[0] + to[0]) / 2 - (dy / length) * offset,
    (from[1] + to[1]) / 2 + (dx / length) * offset,
  ];
  return { control, width: width / Math.min(1.85, Math.sqrt(stretch)) };
}

export function bindCharacter(
  root: HTMLElement,
  reduced: MediaQueryList,
  assets: CharacterAssets | null = characterAssets,
) {
  if (!assets) return;
  const rig = assets;
  const stage = document.createElement("canvas");
  stage.className = "character-stage";
  stage.setAttribute("aria-hidden", "true");
  const context = stage.getContext("2d");
  if (!context) return;
  const ctx = context;
  let images: Map<string, HTMLImageElement> | undefined;
  let disposed = false,
    asleep = false,
    entryX = 0;
  let clock: ReturnType<typeof animate> | undefined;
  decodeFrames(rig)
    .then((decoded) => {
      if (!disposed) images = decoded;
    })
    .catch(() => {
      /* Missing artwork leaves manual peel intact. */
    });
  const daylight = new Image();
  daylight.src = "/luffy/day.webp";
  const refreshPose = () => {
    if (asleep && !disposed) sleep(true);
  };
  daylight.onload = refreshPose;
  const themeObserver = new MutationObserver(refreshPose);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  function emitHandoff(screenX: number, screenY: number) {
    window.dispatchEvent(
      new CustomEvent("luffy-handoff", {
        detail: { x: screenX, y: screenY },
      }),
    );
  }
  function stop() {
    clock?.stop();
    clock = undefined;
    delete root.dataset.traversing;
    delete root.dataset.characterActive;
    stage.remove();
  }
  function mount(w: number, h: number) {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const visibleWidth = Math.max(
      w,
      document.documentElement.clientWidth - root.getBoundingClientRect().left,
    );
    stage.width = Math.ceil(visibleWidth * scale);
    stage.height = Math.ceil((h + 24) * scale);
    stage.style.width = visibleWidth + "px";
    stage.style.height = h + 24 + "px";
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    root.append(stage);
  }
  function clearFrame() {
    // Clear backing pixels even when browser zoom makes the scale less than one.
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, stage.width, stage.height);
    ctx.restore();
  }
  function sprite(
    frame: BodyFrame | HandFrame,
    origin: Point,
    pivot: Point,
    point: Point,
    angle: number,
    sx: number,
    sy: number,
  ) {
    const image =
      frame.src === "/luffy/sleep.webp" &&
      daylight.naturalWidth &&
      document.documentElement.dataset.theme !== "dark"
        ? daylight
        : images!.get(frame.src)!;
    const width =
        (frame.height * sx * image.naturalWidth) / image.naturalHeight,
      height = frame.height * sy;
    ctx.save();
    ctx.translate(...origin);
    ctx.rotate(angle);
    ctx.drawImage(image, -pivot[0] * width, -pivot[1] * height, width, height);
    ctx.restore();
    return anchor(origin, pivot, point, width, height, angle);
  }
  function render(t: number, w: number, h: number, tip: Point, nap?: number) {
    const pose = nap === undefined ? poseAt(t) : "sleeping";
    const frame = frameAt(rig, pose, nap ?? t);
    if (stage.dataset.pose !== pose) stage.dataset.pose = pose;
    clearFrame();
    const compact = w < 520;
    const { seat, size } = stance(w);
    const step = (start: number, duration: number) =>
      smooth(progress(t, start, duration));
    const launch = step(0.55, 0.52),
      flight = arc(launch),
      land = arc(step(1.07, 0.21));
    const tension = arc(step(0.31, 0.24)),
      pull = step(1.48, takeoff - 1.48),
      returning = progress(t, release, touchdown - release);
    const { left, up, airborne: lift } = jump(t, w, h);
    const brace = arc(pull);
    const slip = arc(step(1.23, 0.25));
    const stumble = slip;
    const impactBeat = arc(step(touchdown, 0.14));
    const bounce = arc(step(touchdown + 0.14, 0.2));

    const recoil = arc(returning);
    const reach = step(0, 0.31);
    const start = entryX;
    const base = start + (seat - start) * launch;
    const x =
      base + 22 * tension - 15 * flight - left + (compact ? 12 : 22) * slip;
    // Enter at the upper grip and settle onto the existing lower-right seat.
    const entryHeight = Math.min(h, 108 * size);
    const y = entryHeight + (h - entryHeight) * launch - up - 10 * bounce;
    const tilt =
      flight * (-38 + 55 * launch) -
      12 * lift +
      360 * returning +
      18 * stumble -
      18 * brace -
      14 * bounce;
    const squish =
      1 +
      0.13 * flight -
      0.22 * brace -
      0.26 * land -
      0.3 * impactBeat -
      0.14 * arc(nap ?? 0) +
      0.08 * lift;
    const spin = returning * 2 * Math.PI;
    const origin: Point = [
      x - Math.sin(spin) * size * 45,
      y + (Math.cos(spin) - 1) * size * 45,
    ];
    // Contact softens as the feet leave the lower rule.
    const grounded = launch * (1 - flight) * (1 - lift) * (1 - recoil);
    if (grounded > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(115,95,72,${0.21 * grounded})`;
      ctx.beginPath();
      ctx.ellipse(x, h, size * (nap ? 35 : 27), 2, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
    }
    const shoulder = sprite(
      frame,
      origin,
      frame.pivot,
      frame.shoulder,
      (tilt * Math.PI) / 180,
      size / squish,
      size * squish,
    );
    if (nap && nap > 0.4) {
      ctx.save();
      ctx.fillStyle = getComputedStyle(root).color;
      ctx.globalAlpha = nap - 0.4;
      ctx.font = "italic 10px system-ui";
      ctx.fillText("z", seat + size * 32, h - size * (48 + nap * 14));
      ctx.font = "italic 13px system-ui";
      ctx.fillText("z", seat + size * 44, h - size * (54 + nap * 26));
      ctx.restore();
    }
    if (pose === "reacting") {
      const pop = step(3.48, 0.15) * (1 - step(4.3, 0.16));
      if (pop > 0) {
        ctx.save();
        ctx.translate(seat - 40, h - size * 99);
        ctx.scale(pop, pop);
        ctx.beginPath();
        ctx.moveTo(15, 9);
        ctx.lineTo(24, 15);
        ctx.lineTo(21, 6);
        ctx.ellipse(0, 0, 25, 13, 0, 0.48, 0.93, true);
        ctx.closePath();
        ctx.fillStyle = "#fffdf6";
        ctx.strokeStyle = "#201913";
        ctx.lineWidth = 1.35;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#201913";
        ctx.font = "italic bold 12px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("Oops!", 0, 4);
        ctx.restore();
      }
    }
    if (!frame.hand) return;
    const hand = rig.hands[frame.hand];
    const snap = step(release, 0.22);
    const contact: Point = [
      (start + (tip[0] - start) * reach) * (1 - snap) +
        (shoulder[0] + size * 5) * snap,
      (entryHeight / 2 + (tip[1] - entryHeight / 2) * reach) * (1 - snap) +
        (shoulder[1] + size * (14 - 38 * arc(snap))) * snap,
    ];
    const bend =
      -(1 - reach) * 44 -
      10 * flight +
      8 * land +
      6 * (1 - tension) * (1 - pull) +
      20 * arc(snap);
    drawArm(shoulder, contact, hand, size, bend);
  }
  function drawArm(
    shoulder: Point,
    contact: Point,
    hand: HandFrame,
    size: number,
    bend: number,
  ) {
    const angle = Math.atan2(
      contact[1] - shoulder[1],
      contact[0] - shoulder[0],
    );
    const handImage = images!.get(hand.src)!;
    const height = hand.height * size;
    const wrist = anchor(
      contact,
      hand.contact,
      hand.wrist,
      (height * handImage.naturalWidth) / handImage.naturalHeight,
      height,
      angle,
    );
    const { skin, outline, width, restLength } = rig.arm;
    const arm = rubberArm(
      shoulder,
      wrist,
      restLength * size,
      width * size,
      bend,
    );
    ctx.beginPath();
    ctx.moveTo(...shoulder);
    ctx.quadraticCurveTo(...arm.control, ...wrist);
    ctx.lineCap = "round";
    ctx.lineWidth = arm.width + size * 3;
    ctx.strokeStyle = outline;
    ctx.stroke();
    ctx.lineWidth = arm.width;
    ctx.strokeStyle = skin;
    ctx.stroke();
    sprite(hand, contact, hand.contact, hand.wrist, angle, size, size);
  }
  function sleep(instant = false) {
    if (!images || disposed || reduced.matches || (asleep && !instant)) return;
    stop();
    asleep = true;
    const w = root.clientWidth,
      h = root.clientHeight;
    mount(w, h);
    const frame = (p: number) => render(5, w, h, [w, h], smooth(p));
    if (instant || root.getBoundingClientRect().bottom <= 0) frame(1);
    else clock = animate(0, 1, { duration: 0.46, onUpdate: frame });
  }
  function preview() {
    const site = anchors("hero");
    if (
      !site?.rail ||
      !images ||
      disposed ||
      reduced.matches ||
      root.querySelector("[data-playing]")
    )
      return;
    const { box, rail, blocked } = site;
    const y = rail.top - box.top;
    const from = Math.max(
      stance(box.width).seat,
      root.querySelector(".hero-actions a:last-child")!.getBoundingClientRect()
        .right -
        box.left +
        24,
    );
    const to = rail.right - box.left;
    const size = box.width < 520 ? 0.33 : 0.48;
    if (
      to - from < 74 ||
      rail.top > innerHeight ||
      rail.top < 110 ||
      blocked.some(
        (r) =>
          r.width &&
          r.bottom >
            rail.top - (size * 112 + Math.min(36, (to - from) * 0.22)) &&
          r.top < rail.top &&
          r.right > box.left + from - 20,
      )
    )
      return;
    stop();
    asleep = false;
    mount(box.width, box.height);
    root.dataset.traversing = "";
    clock = animate(0, 6.2, {
      duration: 6.2,
      ease: "linear",
      onUpdate(t) {
        const { state, origin, angle, squash, reach } = journeyFrame(
          t,
          from,
          to,
          y,
        );
        ctx.globalAlpha = Math.min(1, Math.max(0, (6.2 - t) / 0.35));
        const poses = rig.poses;
        const frame =
          state === "sleeping"
            ? poses.sleeping.at(-1)!
            : state === "waking" || state === "recovering"
              ? poses.sleeping[0]
              : state === "reacting"
                ? (poses.reacting[1] ?? poses.idle[0])
                : reach > 0
                  ? poses.launching[0]
                  : poses.idle[0];
        stage.dataset.pose = state;
        clearFrame();
        const shoulder = sprite(
          frame,
          origin,
          frame.pivot,
          frame.shoulder,
          angle,
          size / squash,
          size * squash,
        );
        if (reach > 0)
          drawArm(
            shoulder,
            [
              shoulder[0] + (to - shoulder[0]) * reach,
              shoulder[1] + (y - shoulder[1]) * reach,
            ],
            rig.hands[reach < 1 ? "open" : "grip"],
            size,
            -12 * (1 - reach),
          );
      },
      onComplete() {
        clock = undefined;
        delete root.dataset.traversing;
        stage.remove();
      },
    });
  }
  return {
    preview,
    ready: () => !!images && !disposed,
    start(
      { w, h }: HeroGeometry,
      paint: (amount: number, ripple?: number) => Point | undefined,
      finish: () => void,
    ) {
      stop();
      asleep = false;
      if (!images || disposed || reduced.matches) return;
      mount(w, h);
      root.dataset.characterActive = "true";
      entryX = w + window.innerWidth * 0.11 + 48;
      const { seat, size } = stance(w);
      const solve = createPull(w, h, seat, size);
      let released = false;
      let grip: Point = [w, 0];
      clock = animate(0, 4.75, {
        delay: 0.94,
        duration: 4.75,
        ease: "linear",
        onUpdate(t) {
          if (t <= 0) return;
          const p = progress(t, release, touchdown - release);
          const amount = solve(t);
          const tip =
            amount > 0 ? paint(amount, Math.sin(p * 11) * (1 - p)) : undefined;
          if (p === 1 && !released) {
            released = true;
            finish();
          }
          // Release the physical point in world space. The page can now
          // recoil independently without dragging the character through it.
          if (p === 0) grip = tip ?? [w, 0];
          render(t, w, h, grip);
        },
        onComplete: () => {
          const rect = root.getBoundingClientRect();
          clock = undefined;
          delete root.dataset.characterActive;
          stage.remove();
          emitHandoff(rect.left + seat, rect.top + h);
        },
      });
    },
    reset() {
      stop();
      asleep = false;
    },
    interrupt() {
      if (!asleep) {
        const hadStage = stage.isConnected;
        const rect = root.getBoundingClientRect();
        const { seat } = stance(root.clientWidth || rect.width || 360);
        stop();
        if (hadStage) {
          emitHandoff(
            rect.left + seat,
            rect.top + (root.clientHeight || rect.height),
          );
        }
      }
    },
    sleep,
    resize() {
      if (asleep) sleep(true);
      else stop();
    },
    dispose() {
      themeObserver.disconnect();
      daylight.onload = null;
      stop();
      disposed = true;
    },
  };
}
