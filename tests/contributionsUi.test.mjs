// @vitest-environment jsdom
import { createAgent } from "@ui-sdk/react/agent";
import { settle } from "@ui-sdk/core/testing";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";

vi.mock("../src/components/github-contributions/Landscape.module.css", () => ({
  default: new Proxy({}, { get: (_, prop) => String(prop) }),
}));

vi.mock(
  "../src/components/github-contributions/useContributionData",
  async () => {
    const { calendarWeeks } = await import(
      "../src/components/github-contributions/calendar"
    );
    const { default: fallback } = await import(
      "../src/data/contributionsFallback.json"
    );
    const weeksData = calendarWeeks(fallback.contributions).map((days, i) => ({
      index: i,
      commits: days.reduce((s, d) => s + d.count, 0),
      activeDays: days.filter((d) => d.count > 0).length,
      maxDayCount: Math.max(0, ...days.map((d) => d.count)),
      days,
    }));
    return {
      useContributionData: () => ({
        contributions: fallback.contributions,
        totalCount: fallback.totalContributions,
        source: "snapshot",
        weeksData,
      }),
    };
  },
);

import { ContributionLandscape } from "../src/components/github-contributions/ContributionLandscape";

function installJsdomStubs() {
  HTMLElement.prototype.showPopover = function () {};
  HTMLElement.prototype.hidePopover = function () {};
  Element.prototype.getAnimations = () => [];
  Element.prototype.scrollIntoView = function () {};
  Element.prototype.checkVisibility = () => true;
  Element.prototype.getClientRects = () => [];
  document.elementFromPoint = () => null;
  document.elementsFromPoint = () => [];
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", Observer);
  vi.stubGlobal("IntersectionObserver", Observer);
  vi.stubGlobal(
    "Path2D",
    class {
      moveTo() {}
      lineTo() {}
      quadraticCurveTo() {}
      closePath() {}
      rect() {}
      roundRect() {}
      addPath() {}
    },
  );
  const ctx = new Proxy(
    {},
    {
      get: (_, prop) =>
        prop === "measureText" ? () => ({ width: 0 }) : () => {},
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
  const style = Object.assign(document.createElement("style"), {
    textContent: "[popover] { display: block !important }",
  });
  document.head.append(style);
  return () => style.remove();
}

test("view options and palette popovers support agent actions, escape, and outside click", async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const removeStyle = installJsdomStubs();
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const agent = createAgent();

  async function press(ref) {
    await act(async () => {
      const result = await agent.act({ steps: [{ ref, action: "press" }] });
      expect(result.ok, result.error?.message).toBe(true);
    });
  }

  try {
    await act(() => root.render(createElement(ContributionLandscape)));

    const initial = agent.snapshot().filter((entry) => !entry.offPage);
    expect(initial.every((e) => Boolean(e.label))).toBe(true);
    expect(initial.map((e) => e.label)).toEqual(
      expect.arrayContaining(["Previous day", "Next day", "View options"]),
    );
    expect(
      Array.from(host.querySelectorAll('[role="tab"]')).map((el) =>
        el.textContent?.trim(),
      ),
    ).toEqual(["Terrain", "Calendar", "Weekly"]);

    const trigger = host.querySelector("button.optionsTrigger");
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");

    await press("View options");
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");

    const insideControls = agent
      .snapshot()
      .filter((entry) => !entry.offPage)
      .map((entry) => entry.label);
    expect(insideControls).toEqual(
      expect.arrayContaining([
        "Rotate left",
        "Rotate right",
        "Zoom out",
        "Zoom in",
        "Reset",
        "Peak day",
        "Change color palette",
      ]),
    );

    expect(host.querySelector(".camera span")?.textContent).toContain("100%");
    await press("Zoom in");
    expect(host.querySelector(".camera span")?.textContent).toContain("125%");

    // Open nested palette popover, switch palette, then verify Escape + outside-click
    const paletteTrigger = host.querySelector("button.paletteTrigger");
    await act(async () => {
      paletteTrigger.focus();
      paletteTrigger.click();
    });
    expect(paletteTrigger?.getAttribute("aria-expanded")).toBe("true");

    await act(async () => {
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
    });
    expect(paletteTrigger?.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(paletteTrigger);
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");

    // Agent can also open palette popover and change Accent colors via setValue
    await press("Change color palette");
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
    const result = await agent.act({
      steps: [{ ref: "Accent colors", action: "setValue", args: ["blue"] }],
    });
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    expect(result.ok, result.error?.message).toBe(true);
    expect(host.querySelector(".landscape")?.getAttribute("data-palette")).toBe(
      "blue",
    );

    // Clicking outside closes open popovers, unmounting tools/swatches and resetting trigger
    const outside = host.querySelector("#activity-heading");
    await act(async () => {
      outside.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          cancelable: true,
          composed: true,
          button: 0,
          buttons: 1,
          pointerId: 1,
          pointerType: "mouse",
          isPrimary: true,
        }),
      );
      await settle();
    });
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");
    expect(host.querySelector(".tools")).toBeNull();
    expect(host.querySelector(".swatches")).toBeNull();

    // Pressing Escape when View options is open closes it and restores focus to trigger
    await act(async () => {
      trigger.focus();
      trigger.click();
    });
    expect(trigger?.getAttribute("aria-expanded")).toBe("true");
    await act(async () => {
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
    });
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  } finally {
    await act(() => root.unmount());
    removeStyle();
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
