// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { createElement, act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Sequence } from "../src/components/section/Sequence";
import { ruler } from "../src/lib/wireframe";
import { tasks, construct } from "../src/lib/opening";
vi.mock("../src/components/section/opening.css", () => ({}));
vi.mock("../src/lib/choreography", () => ({ followScroll: () => () => {} }));
vi.mock("../src/lib/opening", async (importOriginal) => ({
  ...(await importOriginal()),
  construct: vi.fn(),
}));
test("dependencies finish before the downstream task begins", () => {
  for (const [, deps, , start, end] of Object.values(tasks)) {
    expect(start).toBeLessThan(end);
    for (const dep of deps) expect(tasks[dep][4]).toBeLessThanOrEqual(start);
  }
});
test("motion preference, replay and interruption", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const query = Object.assign(new EventTarget(), { matches: true });
  vi.stubGlobal("matchMedia", () => query);
  vi.stubGlobal("requestAnimationFrame", () => 0);
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const stop = vi.fn();
  construct.mockReturnValue(stop);
  const replay = () => window.dispatchEvent(new Event("replay-opening"));
  try {
    await act(() => root.render(createElement(Sequence)));
    replay();
    expect(construct).not.toHaveBeenCalled();
    query.matches = false;
    query.dispatchEvent(new Event("change"));
    replay();
    replay();
    expect(stop).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event("scroll"));
    expect(stop).toHaveBeenCalledTimes(2);
    replay();
    query.matches = true;
    query.dispatchEvent(new Event("change"));
    expect(stop).toHaveBeenCalledTimes(3);
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

test("Strict Mode consumes a fresh document marker just once across remounts", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("matchMedia", () =>
    Object.assign(new EventTarget(), { matches: false }),
  );
  const pending = new Map();
  let serial = 0;
  vi.stubGlobal("requestAnimationFrame", (callback) => {
    pending.set(++serial, callback);
    return serial;
  });
  vi.stubGlobal("cancelAnimationFrame", (id) => pending.delete(id));
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const marker = document.documentElement.dataset;
  const flush = () => {
    const frames = Array.from(pending.values());
    pending.clear();
    frames.forEach((callback) => callback(0));
  };
  construct.mockClear();
  marker.opening = "pending";
  try {
    for (const key of ["initial", "client-navigation"]) {
      await act(() =>
        root.render(
          createElement(StrictMode, null, createElement(Sequence, { key })),
        ),
      );
      flush();
      expect(marker.opening).toBeUndefined();
      expect(construct).toHaveBeenCalledTimes(1);
    }
    vi.stubGlobal("scrollY", 650);
    marker.opening = "pending";
    await act(() => root.render(createElement(Sequence, { key: "restored" })));
    flush();
    expect(marker.opening).toBeUndefined();
    expect(construct).toHaveBeenCalledTimes(1);
  } finally {
    await act(() => root.unmount());
    host.remove();
    delete marker.opening;
    vi.unstubAllGlobals();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

test("dimensions use CSS pixels and disappear for narrow selections", () => {
  const measure = ruler(document.createElement("div"), 0, 0);
  measure.update(94.1, 47, 1);
  expect(measure.node.style.opacity).toBe("0");
  measure.update(321.2, 187.7, 1);
  expect(measure.node.textContent).toBe("321 × 188");
  expect(measure.node.style.opacity).toBe("1");
});

test("paper stays tangent at the seam and follows a continuous arc", async () => {
  const { bend } = await import("../src/lib/peel");
  const length = 240,
    radius = 28;
  expect(bend(length, length, radius)).toEqual({ d: length, z: 0, angle: 0 });
  const apex = bend(length - (radius * Math.PI) / 2, length, radius);
  expect(apex.d).toBeCloseTo(length - radius);
  expect(apex.z).toBeCloseTo(radius);
  const tangent = length - Math.PI * radius;
  expect(bend(tangent, length, radius).z).toBeCloseTo(2 * radius);
  expect(
    bend(tangent - 0.01, length, radius).d -
      bend(tangent + 0.01, length, radius).d,
  ).toBeCloseTo(0.02, 4);
});

test("The character releases the fold before reacting, then stays idle", async () => {
  const { poseAt } = await import("../src/lib/character");
  expect(
    [0, 0.31, 0.55, 1.07, 1.34, 1.48, 2.5, 3.18, 4.75, 19].map(poseAt),
  ).toEqual([
    "reaching",
    "grabbing",
    "launching",
    "landing",
    "skidding",
    "pulling",
    "releasing",
    "reacting",
    "idle",
    "idle",
  ]);
});

test("the transformed hand contact stays on the grip and stretched arms narrow", async () => {
  const { anchor, rubberArm } = await import("../src/lib/character");
  const grip = [137, 81],
    contact = [0.8, 0.5];
  expect(anchor(grip, contact, contact, 20, 12, 1.2)).toEqual(grip);
  expect(anchor(grip, contact, [0.3, 0.5], 20, 12, Math.PI / 2)).toEqual([
    137, 71,
  ]);
  const slack = rubberArm([0, 0], [20, 0], 20, 6, 6);
  const taut = rubberArm([0, 0], [100, 0], 20, 6, 6);
  expect(taut.width).toBeLessThan(slack.width);
  expect(taut.control[1]).toBeLessThan(slack.control[1]);
  expect(rubberArm(grip, grip, 20, 6, 6).control).toEqual(grip);
});

test("no artwork leaves the automatic stage unmounted and frame replacement preserves timing", async () => {
  const { bindCharacter, frameAt } = await import("../src/lib/character");
  const root = document.createElement("div");
  expect(bindCharacter(root, { matches: false }, null)).toBeUndefined();
  expect(root.childElementCount).toBe(0);
  const poses = { pulling: ["first", "last"], sleeping: ["sit", "sleep"] };
  expect(frameAt({ poses }, "pulling", 1.5)).toBe("first");
  poses.pulling[1] = "replacement";
  expect(frameAt({ poses }, "pulling", 2.4)).toBe("replacement");
  expect(frameAt({ poses }, "sleeping", 1)).toBe("sleep");
});
