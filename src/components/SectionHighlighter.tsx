"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Tabs, TabsList, TabsTab } from "@ui-sdk/react/tabs";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "hero-heading", label: "Overview" },
  { id: "about-section", label: "Telemetry" },
  { id: "github-contributions-section", label: "Activity" },
  { id: "experience-section", label: "Experience" },
  { id: "stack-section", label: "Stacks" },
  { id: "project-section", label: "Projects" },
] as const;

const EASE = [0.23, 1, 0.32, 1] as const;

/**
 * Fixed left-rail section indicator built on @ui-sdk/react Tabs (vertical
 * keyboard navigation + ARIA), with distance-scaled bars and blur label reveal.
 */
export const SectionHighlighter = () => {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const [hovered, setHovered] = useState(false);
  const lockRef = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;

    const updateActive = () => {
      raf = 0;
      if (lockRef.current) return;
      const anchorY = 140;
      let bestId: string = SECTIONS[0].id;
      let bestDist = Infinity;

      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top - anchorY);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = s.id;
        }
      }

      setActiveId((prev) => (prev === bestId ? prev : bestId));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const activeIndex = Math.max(
    0,
    SECTIONS.findIndex((s) => s.id === activeId),
  );

  const getBarWidth = (idx: number) => {
    const dist = Math.abs(idx - activeIndex);
    if (hovered) {
      if (dist === 0) return 40;
      if (dist === 1) return 26;
      if (dist === 2) return 16;
      if (dist === 3) return 10;
      return 6;
    }
    if (dist === 0) return 32;
    if (dist === 1) return 20;
    if (dist === 2) return 13;
    if (dist === 3) return 8;
    return 5;
  };

  const getLabelClass = (idx: number) => {
    const dist = Math.abs(idx - activeIndex);
    if (dist === 0) return "text-base font-medium text-foreground";
    if (dist === 1) return "text-sm text-muted-foreground";
    if (dist === 2) return "text-xs text-muted-foreground/80";
    if (dist === 3) return "text-[11px] text-muted-foreground/60";
    return "text-[10px] text-muted-foreground/45";
  };

  const handleJump = (id: string | null) => {
    if (!id) return;
    if (lockRef.current) window.clearTimeout(lockRef.current);
    lockRef.current = window.setTimeout(() => {
      lockRef.current = null;
    }, 650);
    setActiveId(id);
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };

  return (
    <Tabs
      value={activeId}
      onValueChange={handleJump}
      orientation="vertical"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fixed top-1/2 left-5 z-40 hidden -translate-y-1/2 py-2 lg:block"
    >
      <TabsList
        aria-label="Section navigation"
        className={cn(
          "flex flex-col items-start border-0 bg-transparent p-0 transition-[gap] duration-240 ease-[cubic-bezier(0.23,1,0.32,1)] [&::after]:hidden",
          hovered ? "gap-2.5" : "gap-0.5",
        )}
      >
        {SECTIONS.map((section, idx) => {
          const isActive = section.id === activeId;
          const width = getBarWidth(idx);

          return (
            <TabsTab
              key={section.id}
              value={section.id}
              aria-label={`Jump to ${section.label}`}
              className="group flex h-2.5 min-h-0 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 outline-none"
            >
              <span
                className={cn(
                  "flex items-center transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  hovered ? "w-10" : "w-8",
                )}
              >
                <motion.span
                  animate={{ width }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className={cn(
                    "block h-[3px] rounded-full transition-colors duration-200",
                    isActive
                      ? "bg-foreground"
                      : "bg-muted-foreground/35 group-hover:bg-foreground/75",
                  )}
                />
              </span>

              <AnimatePresence initial={false}>
                {hovered && (
                  <motion.span
                    initial={{
                      opacity: 0,
                      x: -6,
                      scale: 0.96,
                      filter: "blur(4px)",
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      scale: 1,
                      filter: "blur(0px)",
                    }}
                    exit={{
                      opacity: 0,
                      x: -4,
                      scale: 0.96,
                      filter: "blur(4px)",
                    }}
                    transition={{
                      duration: 0.24,
                      ease: EASE,
                      delay: idx * 0.015,
                    }}
                    className={cn(
                      "group-hover:text-foreground whitespace-nowrap transition-colors duration-150",
                      getLabelClass(idx),
                    )}
                  >
                    {section.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </TabsTab>
          );
        })}
      </TabsList>
    </Tabs>
  );
};
