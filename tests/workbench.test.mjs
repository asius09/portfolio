// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { useReducedMotion } from "motion/react";
import { BenchControls } from "../src/components/section/BenchControls";

vi.mock("motion/react", async (original) => ({
  ...(await original()),
  useReducedMotion: vi.fn(() => true),
}));
test("reduced motion presents the result immediately and keyboard selection restores inspection", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const stages = ["Interface", "Systems", "Intelligence"].map((title) => ({
    title,
    purpose: title,
    tools: title,
  }));
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  try {
    await act(() => root.render(createElement(BenchControls, { stages })));
    const buttons = host.querySelectorAll("[aria-pressed]");
    await act(() =>
      host.querySelector("#workbench-description button").click(),
    );
    expect(host.querySelector('p[aria-hidden="false"]').textContent).toContain(
      "styled photo",
    );
    await act(() =>
      buttons[0].dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
      ),
    );
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2].getAttribute("aria-pressed")).toBe("true");
    expect(host.querySelector('p[aria-hidden="false"]').textContent).toBe(
      "Intelligence",
    );
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
vi.mock("../src/components/section/Workbench.module.css", () => ({
  default: {},
}));

test("pointer entry plays once, exit resets and touch stays manual", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const stages = ["Interface", "Systems", "Intelligence"].map((title) => ({
    title,
    purpose: title,
    tools: title,
  }));
  vi.useFakeTimers();
  useReducedMotion.mockReturnValue(false);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  try {
    await act(() => root.render(createElement(BenchControls, { stages })));
    const bench = host.firstElementChild;
    const pointer = async (type, pointerType = "mouse") =>
      act(() => {
        bench.dispatchEvent(
          Object.assign(new MouseEvent(type, { bubbles: true }), {
            pointerType,
          }),
        );
      });
    const advance = (ms) =>
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    await pointer("pointerover", "touch");
    await advance(650);
    expect(bench.dataset.phase).toBeUndefined();
    await pointer("pointerout", "touch");
    await pointer("pointerover");
    await advance(650);
    expect(bench.dataset.phase).toBe("1");
    await advance(600);
    expect(bench.dataset.phase).toBe("2");
    await advance(2000);
    expect(bench.dataset.phase).toBeUndefined();
    await pointer("pointerout");
    await pointer("pointerover");
    await advance(5);
    expect(bench.dataset.phase).toBe("0");
    await pointer("pointerout");
    await advance(700);
    expect(bench.dataset.phase).toBeUndefined();
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    useReducedMotion.mockReset();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
