// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { animate } from "motion";
import { bindCharacter } from "../src/lib/character";
vi.mock("motion", () => ({ animate: vi.fn(() => ({ stop: vi.fn() })) }));

test("the live mesh drives the hand until release and sleep cancels playback", async () => {
  const root = document.createElement("div");
  const context = Object.fromEntries(
    "setTransform clearRect save translate rotate drawImage restore beginPath ellipse fill fillText moveTo quadraticCurveTo stroke"
      .split(" ")
      .map((key) => [key, vi.fn()]),
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
  vi.stubGlobal(
    "Image",
    class {
      naturalWidth = 100;
      naturalHeight = 100;
      async decode() {}
    },
  );
  const body = {
    src: "/body",
    height: 100,
    pivot: [0.5, 1],
    shoulder: [0.7, 0.5],
    hand: "grip",
  };
  const hand = {
    src: "/hand",
    height: 20,
    wrist: [0, 0.5],
    contact: [0.5, 0.5],
  };
  const rig = bindCharacter(
    root,
    { matches: false },
    {
      poses: {
        pulling: [body],
        releasing: [body],
        sleeping: [{ ...body, hand: null }],
      },
      hands: { grip: hand, open: hand },
      arm: {
        skin: "transparent",
        outline: "transparent",
        width: 10,
        restLength: 30,
      },
    },
  );
  try {
    await vi.waitFor(() => expect(rig.ready()).toBe(true));
    const paint = vi.fn(() => [250, 112]);
    rig.start({ w: 360, h: 320 }, paint, vi.fn());
    const tick = animate.mock.calls[0][2].onUpdate;
    tick(2.4);
    expect(context.translate).toHaveBeenLastCalledWith(250, 112);
    paint.mockReturnValue([305, 280]);
    tick(2.6);
    expect(context.translate).not.toHaveBeenLastCalledWith(305, 280);
    rig.sleep(true);
    expect(animate.mock.results[0].value.stop).toHaveBeenCalledOnce();
    expect(root.firstChild.dataset.pose).toBe("sleeping");
    rig.reset();
    expect(root.childElementCount).toBe(0);
  } finally {
    rig.dispose();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});

test("paper lags the jump and releases consistently across frame rates", async () => {
  const { createPull, jump, takeoff, release, touchdown } = await import(
    "../src/lib/pullPhysics"
  );
  for (const [w, h, seat, size] of [
    [270, 390, 159, 0.43],
    [1150, 500, 962, 0.56],
  ]) {
    const pull = createPull(w, h, seat, size);
    expect(pull(1.48)).toBe(0);
    expect(jump(takeoff, w, h).up).toBe(0);
    const preload = pull(takeoff);
    const peak = pull(release);
    expect(peak).toBeGreaterThan(preload);
    expect(peak).toBeLessThanOrEqual(1);
    const sampled = createPull(w, h, seat, size);
    for (let i = 0; i < 150; i++) sampled(i / 60);
    expect(sampled(release)).toBeCloseTo(peak, 8);
    expect(pull(release + 0.14)).toBeLessThan(peak);
    expect(pull(touchdown)).toBe(0);
    expect(jump(touchdown, w, h).up).toBeCloseTo(0);
    const before = jump(release - 0.0001, w, h),
      after = jump(release + 0.0001, w, h);
    expect(before.up).toBeCloseTo(after.up);
    expect(before.left).toBeGreaterThan(after.left);
  }
});
