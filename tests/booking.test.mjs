// @vitest-environment jsdom
import { createAgent } from "@ui-sdk/react/agent";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { Booking } from "../src/components/section/Booking";
vi.mock("../src/components/section/Booking.module.css", () => ({
  default: {},
}));

test("chat study synchronizes both clients without the retired payment demo", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const agent = createAgent();
  const prevGetAnimations = Element.prototype.getAnimations;
  Element.prototype.getAnimations = () => [];
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({});
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  class Observer {
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", Observer);
  vi.stubGlobal("IntersectionObserver", Observer);
  async function press(ref) {
    await act(async () => {
      const result = await agent.act({ steps: [{ ref, action: "press" }] });
      expect(result.ok, result.error?.message).toBe(true);
    });
  }
  try {
    await act(() => root.render(createElement(Booking)));
    const labels = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.component !== "more")
      .map((entry) => entry.label);
    expect(host.querySelector("#babysteps a, #babysteps h3")).toBeNull();
    expect(host.textContent).not.toContain("Chat simulation");
    expect(labels.every(Boolean)).toBe(true);
    expect(labels).toEqual(expect.arrayContaining(["Send a test message"]));
    await press("Send a test message");
    expect(host.querySelector("[role=status]").textContent).toContain(
      "Both clients synced",
    );
    expect(
      host.querySelector("[popovertarget=engineering-details]"),
    ).toBeNull();
    expect(labels).not.toContain("Replay webhook");
    await press("Send a test message");
    expect(host.querySelectorAll('[data-lit="true"]')).toHaveLength(3);
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Element.prototype.getAnimations = prevGetAnimations;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
