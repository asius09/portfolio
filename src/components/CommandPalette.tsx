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
  IconSearch,
  IconSun,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { CONTACT_EMAIL } from "@/data/contact";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPalette = ({ open, onOpenChange }: CommandPaletteProps) => {
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "copy-email",
        label: copiedEmail ? `Copied ${CONTACT_EMAIL}` : "Copy Email",
        hint: CONTACT_EMAIL,
        icon: copiedEmail ? (
          <IconCheck className="size-4 text-emerald-500" aria-hidden="true" />
        ) : (
          <IconCopy className="size-4" aria-hidden="true" />
        ),
        run: () => {
          navigator.clipboard.writeText(CONTACT_EMAIL);
          setCopiedEmail(true);
          setTimeout(() => {
            setCopiedEmail(false);
            onOpenChange(false);
          }, 500);
        },
      },
      {
        id: "open-resume",
        label: "Open Resume",
        hint: "/bobby.pdf",
        icon: <IconFileDescription className="size-4" aria-hidden="true" />,
        run: () => {
          window.open("/bobby.pdf", "_blank", "noopener,noreferrer");
          onOpenChange(false);
        },
      },
      {
        id: "jump-babysteps",
        label: "Jump to BabySteps",
        hint: "Projects",
        icon: <IconArrowRight className="size-4" aria-hidden="true" />,
        run: () => {
          document
            .getElementById("project-section")
            ?.scrollIntoView({ behavior: "smooth" });
          onOpenChange(false);
        },
      },
      {
        id: "jump-resume-zero",
        label: "Jump to Resume Zero",
        hint: "Projects",
        icon: <IconArrowRight className="size-4" aria-hidden="true" />,
        run: () => {
          document
            .getElementById("project-section")
            ?.scrollIntoView({ behavior: "smooth" });
          onOpenChange(false);
        },
      },
      {
        id: "jump-stylesnap",
        label: "Jump to StyleSnap AI",
        hint: "Projects",
        icon: <IconArrowRight className="size-4" aria-hidden="true" />,
        run: () => {
          document
            .getElementById("project-section")
            ?.scrollIntoView({ behavior: "smooth" });
          onOpenChange(false);
        },
      },
      {
        id: "toggle-theme",
        label: "Toggle Theme",
        hint: resolvedTheme === "dark" ? "Light" : "Dark",
        icon:
          resolvedTheme === "dark" ? (
            <IconSun className="size-4" aria-hidden="true" />
          ) : (
            <IconMoon className="size-4" aria-hidden="true" />
          ),
        run: () => {
          setTheme(resolvedTheme === "dark" ? "light" : "dark");
          onOpenChange(false);
        },
      },
    ],
    [copiedEmail, onOpenChange, resolvedTheme, setTheme],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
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
        onOpenChange(!open);
        return;
      }
      if (!open) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length === 0 ? 0 : (i + 1) % filtered.length,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md" />
      <DialogContent className="border-border bg-card text-foreground fixed top-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 gap-0 overflow-hidden rounded-xl border p-0 shadow-2xl outline-none">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="border-border/70 flex items-center gap-2 border-b px-3.5 py-2.5">
          <IconSearch
            className="text-muted-foreground size-4 shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command..."
            aria-label="Search commands"
            className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
          />
          <kbd className="border-border text-muted-foreground rounded border px-1.5 py-0.5 text-[10px]">
            ESC
          </kbd>
        </div>

        <ul className="max-h-72 overflow-y-auto p-1.5" role="listbox">
          {filtered.length === 0 ? (
            <li className="text-muted-foreground px-3 py-6 text-center text-xs">
              No matching commands
            </li>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <li key={item.id} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={item.run}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      active
                        ? "bg-muted text-foreground"
                        : "text-foreground/80",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-foreground/70">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
};
