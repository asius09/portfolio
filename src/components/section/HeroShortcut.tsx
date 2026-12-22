"use client";
import { IconCommand } from "@tabler/icons-react";
import { useState, useEffect, useRef } from "react";
import { CommandPalette } from "../CommandPalette";
export function HeroShortcut() {
  const [open, setOpen] = useState(false);
  const keys = useRef<HTMLButtonElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  function strike() {
    const button = keys.current;
    if (!button || button.getBoundingClientRect().bottom < 0) return;
    const sound = (audio.current ??= new Audio("/click.mp3"));
    sound.volume = 0.22;
    sound.currentTime = 0;
    void sound.play().catch(() => {});
  }
  useEffect(() => {
    const button = keys.current!;
    const held = new Set<string>();
    function sync() {
      const modifier = [...held].some((code) => code !== "KeyK");
      button.children[0].toggleAttribute("data-held", modifier);
      button.children[1].toggleAttribute("data-held", held.has("KeyK"));
    }
    function change(e: KeyboardEvent) {
      const modifier = e.key === "Meta" || e.key === "Control";
      if (!modifier && e.key.toLowerCase() !== "k" && e.code !== "KeyK") return;
      const code = modifier ? e.code || e.key : "KeyK";
      if (e.type === "keyup") {
        held.delete(code);
        // macOS can suppress K's keyup during a Command chord.
        if (e.key === "Meta" && !e.metaKey) held.delete("KeyK");
      } else {
        if (e.repeat || e.isComposing || held.has(code)) return;
        held.add(code);
        if (
          !(
            e.target instanceof HTMLInputElement ||
            e.target instanceof HTMLTextAreaElement
          )
        )
          strike();
      }
      sync();
    }
    function clear() {
      held.clear();
      sync();
    }
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    window.addEventListener("keydown", change, options);
    window.addEventListener("keyup", change, options);
    window.addEventListener("blur", clear, { signal: controller.signal });
    window.addEventListener("pagehide", clear, options);
    document.addEventListener("visibilitychange", clear, options);
    return () => controller.abort();
  }, []);
  return (
    <>
      <button
        type="button"
        className="shortcut"
        ref={keys}
        aria-label="Open quick actions"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => {
          strike();
          setOpen(true);
        }}
        title="Quick actions"
      >
        <span>
          <i className="key-glyph">
            <IconCommand size={23} stroke={1.85} aria-hidden />
          </i>
        </span>
        <span>
          <i className="key-glyph">K</i>
        </span>
      </button>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </>
  );
}
