"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import {
  IconArrowRight,
  IconCheck,
  IconCopy,
  IconFileDescription,
  IconMoon,
  IconPlayerPlay,
  IconSearch,
  IconSun,
  IconVolume,
  IconVolumeOff,
} from "@tabler/icons-react";
import { CONTACT_EMAIL } from "@/data/contact";
import { setFaviconOverride } from "../lib/favicon";
import { sound } from "../lib/sound";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CommandItem {
  id: string;
  group: "Actions" | "Jump to";
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

const SECTION_TARGETS = [
  { id: "project-section", label: "Projects", hint: "Work" },
  { id: "babysteps", label: "BabySteps", hint: "Case study" },
  { id: "experience-section", label: "Experience", hint: "Roles" },
  { id: "stack-section", label: "How I build", hint: "Stack" },
] as const;

export const CommandPalette = ({ open, onOpenChange }: CommandPaletteProps) => {
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const [muted, setMuted] = useState(false);
  const wasOpen = useRef(false);

  useEffect(() => {
    setMuted(sound.isMuted());
    return sound.subscribe(setMuted);
  }, []);

  useEffect(() => {
    if (wasOpen.current !== open) {
      sound.pop(open);
      wasOpen.current = open;
    }
    setFaviconOverride(open ? "palette" : null);
    if (!open) {
      setCopyStatus("");
      return;
    }
    if (copyStatus !== "Copied") return;
    const timer = window.setTimeout(() => onOpenChange(false), 800);
    return () => window.clearTimeout(timer);
  }, [copyStatus, open, onOpenChange]);

  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email",
        hint: copyStatus || CONTACT_EMAIL,
        icon:
          copyStatus === "Copied" ? (
            <IconCheck
              className="size-4 text-[var(--availability)]"
              aria-hidden="true"
            />
          ) : (
            <IconCopy className="size-4" aria-hidden="true" />
          ),
        run: async () => {
          try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setCopyStatus("Copied");
            sound.copy();
          } catch {
            setCopyStatus("Copy failed");
            window.prompt("Copy email address", CONTACT_EMAIL);
          }
        },
      },
      {
        id: "open-resume",
        group: "Actions",
        label: "Open résumé",
        hint: "PDF",
        icon: <IconFileDescription className="size-4" aria-hidden="true" />,
        run: () => {
          sound.click();
          window.open("/bobby.pdf", "_blank", "noopener,noreferrer");
          onOpenChange(false);
        },
      },
      {
        id: "toggle-theme",
        group: "Actions",
        label: "Switch theme",
        hint: resolvedTheme === "dark" ? "Light" : "Dark",
        icon:
          resolvedTheme === "dark" ? (
            <IconSun className="size-4" aria-hidden="true" />
          ) : (
            <IconMoon className="size-4" aria-hidden="true" />
          ),
        run: () => {
          const toDark = resolvedTheme !== "dark";
          sound.theme(toDark);
          setTheme(toDark ? "dark" : "light");
          onOpenChange(false);
        },
      },
      {
        id: "toggle-sound",
        group: "Actions",
        label: muted ? "Enable sound effects" : "Mute sound effects",
        hint: muted ? "Off" : "On",
        icon: muted ? (
          <IconVolumeOff className="size-4" aria-hidden="true" />
        ) : (
          <IconVolume className="size-4" aria-hidden="true" />
        ),
        run: () => {
          sound.toggleMuted();
          onOpenChange(false);
        },
      },
      {
        id: "replay-opening",
        group: "Actions",
        label: "Replay opening",
        hint: "Animation",
        icon: <IconPlayerPlay className="size-4" aria-hidden="true" />,
        run: () => {
          sound.click();
          onOpenChange(false);
          window.scrollTo({ top: 0, behavior: "instant" });
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              window.dispatchEvent(new Event("replay-opening")),
            ),
          );
        },
      },
      ...SECTION_TARGETS.map(({ id, label, hint }, idx) => ({
        id: "jump-" + id,
        group: "Jump to" as const,
        label,
        hint,
        icon: <IconArrowRight className="size-4" aria-hidden="true" />,
        run: () => {
          sound.tab(idx);
          onOpenChange(false);
          requestAnimationFrame(() => {
            const target = document.getElementById(id);
            if (!target) return;
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            target.focus({ preventScroll: true });
          });
        },
      })),
    ],
    [copyStatus, muted, onOpenChange, resolvedTheme, setTheme],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat && !e.isComposing) onOpenChange(!open);
        return;
      }
      if (!open || e.isComposing) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        sound.hover(selectedIndex + 1);
        setSelectedIndex((i) =>
          filtered.length === 0 ? 0 : (i + 1) % filtered.length,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        sound.hover(Math.max(0, selectedIndex - 1));
        setSelectedIndex((i) =>
          filtered.length === 0
            ? 0
            : (i - 1 + filtered.length) % filtered.length,
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].run();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filtered, onOpenChange, open, selectedIndex]);

  useEffect(() => {
    if (open)
      document
        .getElementById("quick-results")
        ?.querySelector("[aria-selected=true]")
        ?.scrollIntoView({ block: "nearest" });
  }, [open, selectedIndex, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className="quick-backdrop fixed inset-0 z-50 bg-black/45 backdrop-blur-sm" />
      <DialogContent className="quick-actions fixed top-[min(14dvh,7rem)] left-1/2 z-50 m-0 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 overflow-hidden rounded-2xl p-0 outline-none">
        <span className="sr-only" role="status">
          {copyStatus}
        </span>
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="search-row flex items-center gap-2.5 px-3.5 py-2.5">
          <IconSearch
            className="quick-muted size-4 shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="quick-results"
            aria-autocomplete="list"
            aria-activedescendant={
              filtered[selectedIndex]
                ? "action-" + filtered[selectedIndex].id
                : undefined
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command…"
            aria-label="Search commands"
            className="w-full bg-transparent text-sm outline-none"
          />
          <kbd className="quick-kbd rounded px-1.5 py-0.5 text-[10px]">ESC</kbd>
        </div>

        <ul
          id="quick-results"
          aria-label="Quick actions"
          className="max-h-[min(20rem,62dvh)] overflow-y-auto p-1.5"
          role="listbox"
        >
          {filtered.length === 0 ? (
            <li className="quick-muted px-3 py-5 text-center text-xs">
              No matching commands
            </li>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
              const showGroup = !query.trim() && item.group !== prevGroup;
              return (
                <React.Fragment key={item.id}>
                  {showGroup && (
                    <li
                      role="presentation"
                      className="quick-group px-2.5 pt-2 pb-1 text-[10px] font-medium tracking-wider uppercase"
                    >
                      {item.group}
                    </li>
                  )}
                  <li
                    id={"action-" + item.id}
                    role="option"
                    aria-selected={active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={item.run}
                    onMouseMove={() => setSelectedIndex(idx)}
                    className="quick-option flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm"
                  >
                    <span className="flex shrink-0 items-center gap-2.5">
                      <span className="quick-icon shrink-0" aria-hidden>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <span className="quick-muted truncate text-xs">
                      {item.hint}
                    </span>
                  </li>
                </React.Fragment>
              );
            })
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
};
