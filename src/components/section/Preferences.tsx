"use client";
import { Button } from "@ui-sdk/react/button";
import { FontSwitcher } from "../ui/FontSwitcher";
export function Preferences() {
  return (
    <details className="settings">
      <summary aria-label="Site options">•••</summary>
      <div>
        <Button
          className="rebuild"
          onClick={(e) => {
            e.currentTarget.closest("details")?.removeAttribute("open");
            window.scrollTo({ top: 0, behavior: "instant" });
            requestAnimationFrame(() =>
              requestAnimationFrame(() =>
                window.dispatchEvent(new Event("replay-opening")),
              ),
            );
          }}
        >
          Replay opening
        </Button>
        <Button
          onClick={() =>
            window.dispatchEvent(
              new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
            )
          }
        >
          Commands ⌘K
        </Button>
        <a href="https://github.com/asius09/portfolio">Source ↗</a>
        <FontSwitcher />
      </div>
    </details>
  );
}
