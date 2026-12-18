// @vitest-environment jsdom
import { createAgent } from "@ui-sdk/react/agent";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { Booking } from "../src/components/section/Booking";
vi.mock("../src/components/section/Booking.module.css", () => ({
  default: {},
}));

test("replayed payment notifications leave a single booking", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const agent = createAgent();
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
    expect(labels.every(Boolean)).toBe(true);
    expect(labels).toEqual(expect.arrayContaining(["Send message"]));
    await press("Send message");
    expect(host.querySelector("[role=status]").textContent).toBe(
      "Both clients synced",
    );
    expect(
      host.querySelector("[popovertarget=engineering-details]"),
    ).toBeTruthy();
    const status = host.querySelector("output");
    expect(status.textContent).toContain("1 delivery · 1 booking");
    for (const count of [2, 3]) {
      await press("Replay webhook");
      expect(status.textContent).toContain(`${count} deliveries · 1 booking`);
      expect(status.textContent).toContain("Duplicate ignored.");
    }
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
