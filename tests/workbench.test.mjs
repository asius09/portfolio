// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { BenchControls } from "../src/components/section/BenchControls";
import { useReducedMotion } from "motion/react";
vi.mock("motion/react", () => ({ useReducedMotion: vi.fn() }));
vi.mock("../src/components/section/Workbench.module.css", () => ({
  default: {},
}));
test.each([false, true])(
  "independent illustration activation with reduced motion %s",
  async (reduced) => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    useReducedMotion.mockReturnValue(reduced);
    const visible = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback) {
          visible.push(callback);
        }
        observe() {}
        disconnect() {}
      },
    );
    const host = document.createElement("div");
    const root = createRoot(host);
    try {
      await act(() =>
        root.render(
          ["Interface", "Systems", "Intelligence"].map((title, index) =>
            createElement(BenchControls, {
              index,
              title,
              key: title,
              purpose: title,
              tools: "tools",
            }),
          ),
        ),
      );
      const buttons = host.querySelectorAll("button");
      expect(buttons).toHaveLength(3);
      expect(host.querySelector("[aria-pressed]")).toBeNull();
      visible.forEach((fn) => fn([{ intersectionRatio: 1 }]));
      await act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(buttons[0].dataset.active).toBe(String(!reduced));
      expect(buttons[2].dataset.active).toBe("false");
      await act(() => {
        vi.advanceTimersByTime(2200);
      });
      await act(() => buttons[2].click());
      expect([...buttons].map((b) => b.dataset.active)).toEqual([
        "false",
        "false",
        "true",
      ]);
      await act(() => {
        vi.advanceTimersByTime(1250);
      });
      expect(buttons[2].dataset.active).toBe("false");
    } finally {
      await act(() => root.unmount());
      vi.useRealTimers();
      vi.unstubAllGlobals();
      delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  },
);
