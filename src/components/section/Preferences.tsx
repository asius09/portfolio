"use client";
import { useFont, type FontOption } from "@/hooks/use-font";
export function Preferences() {
  const { font, setFont } = useFont();
  function run(action: string) {
    document.getElementById("options")?.hidePopover();
    if (action === "commands") {
      window.dispatchEvent(
        new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
      );
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => window.dispatchEvent(new Event(action))),
    );
  }
  return (
    <>
      <button
        type="button"
        className="options"
        aria-label="Site preferences"
        popoverTarget="options"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          stroke="currentColor"
          fill="var(--paper)"
          strokeWidth="1.4"
        >
          <path d="M1 6H19M1 14H19" />
          <circle cx="7" cy="6" r="2.5" />
          <circle cx="13" cy="14" r="2.5" />
        </svg>
      </button>
      <div popover="auto" id="options" className="settings">
        <label>
          Typeface
          <select
            value={font}
            onChange={(e) => setFont(e.target.value as FontOption)}
          >
            <option value="geist">Geist Sans</option>
            <option value="inter">Inter</option>
            <option value="outfit">Outfit</option>
            <option value="schibsted">Schibsted Grotesk</option>
            <option value="zain">Zain</option>
          </select>
        </label>
        <button className="rebuild" onClick={() => run("replay-opening")}>
          Replay opening
        </button>
        <button className="rebuild" onClick={() => run("preview-journey")}>
          Preview Luffy’s movement
        </button>
        <button onClick={() => run("commands")}>
          Commands <span>⌘K</span>
        </button>
        <a href="https://github.com/asius09/portfolio">View source ↗</a>
      </div>
    </>
  );
}
