"use client";
import { IconCommand } from "@tabler/icons-react";
import { useState, useEffect, useRef } from "react";
import { CommandPalette } from "../CommandPalette";
import { bindSoundUnlock, sound } from "../../lib/sound";
export function HeroShortcut() {
  const [open, setOpen] = useState(false);
  const [cmdHeld, setCmdHeld] = useState(false);
  const [kHeld, setKHeld] = useState(false);
  const [cmdLatched, setCmdLatched] = useState(false);
  const keys = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bindSoundUnlock();
  }, []);
  function strike(rate = 1) {
    const group = keys.current;
    if (!group || group.getBoundingClientRect().bottom < 0) return;
    sound.key(rate);
  }
  useEffect(() => {
    const held = new Set<string>();
    function sync() {
      setCmdHeld([...held].some((code) => code !== "KeyK"));
      setKHeld(held.has("KeyK"));
    }
    function change(e: KeyboardEvent) {
      if (e.key === "Escape" && e.type === "keydown") {
        setCmdLatched(false);
      }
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
        if (code === "KeyK") setCmdLatched(false);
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
      setCmdLatched(false);
      sync();
    }
    function outside(e: PointerEvent) {
      if (e.target instanceof Node && !keys.current?.contains(e.target)) {
        setCmdLatched(false);
      }
    }
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    window.addEventListener("keydown", change, options);
    window.addEventListener("keyup", change, options);
    window.addEventListener("pointerdown", outside, options);
    window.addEventListener("blur", clear, { signal: controller.signal });
    window.addEventListener("pagehide", clear, options);
    document.addEventListener("visibilitychange", clear, options);
    return () => controller.abort();
  }, []);
  return (
    <>
      <div
        className="shortcut"
        ref={keys}
        role="group"
        aria-label="Quick actions shortcut"
      >
        <button
          type="button"
          className="shortcut-key"
          aria-label="Command key"
          aria-pressed={cmdLatched}
          title={cmdLatched ? "Release Command key" : "Press Command key"}
          onPointerDown={(e) => {
            if (e.button === 0) strike(cmdLatched ? 0.9 : 0.98);
          }}
          onClick={() => {
            setCmdLatched((prev) => !prev);
          }}
        >
          <span data-held={cmdHeld || cmdLatched ? "" : undefined}>
            <i className="key-glyph">
              <IconCommand size={23} stroke={1.85} aria-hidden />
            </i>
          </span>
        </button>
        <button
          type="button"
          className="shortcut-key"
          aria-label="Open quick actions"
          aria-keyshortcuts="Meta+K Control+K"
          title="Quick actions (K)"
          onPointerDown={(e) => {
            if (e.button === 0) strike(1.06);
          }}
          onClick={() => {
            setCmdLatched(false);
            setOpen(true);
          }}
        >
          <span data-held={kHeld ? "" : undefined}>
            <i className="key-glyph">K</i>
          </span>
        </button>
      </div>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </>
  );
}
