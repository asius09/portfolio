"use client";
import Link from "next/link";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/Tooltip";
import React, { useEffect, useState, useRef } from "react";
import { Button } from "../ui/Button";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";

import { IconBrandGithubFilled } from "@tabler/icons-react";
import { FontSwitcher } from "../ui/FontSwitcher";
import { ThemeToggle } from "../ui/ThemeToggle";
import { CommandPalette } from "../CommandPalette";

export const AppHeader = () => {
  const [mounted, setMounted] = useState(false);
  const [showLogo, setShowLogo] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const heroHeaderRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
    heroHeaderRef.current = document.getElementById("hero-heading");
  }, []);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", () => {
    if (!heroHeaderRef.current) return;
    const rect = heroHeaderRef.current.getBoundingClientRect();
    setShowLogo(rect.bottom <= 48);
  });
  useEffect(() => {
    if (!mounted) return;
    function handleResize() {
      if (!heroHeaderRef.current) return;
      const rect = heroHeaderRef.current.getBoundingClientRect();
      setShowLogo(rect.bottom <= 48);
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <header
      className="bg-background/80 border-border/30 fixed top-0 left-0 z-50 flex min-h-12 w-full items-center justify-center border-b backdrop-blur-md"
      role="banner"
    >
      <div className="flex w-full max-w-3xl items-center justify-between px-6">
        <div className="flex min-w-0 items-center overflow-hidden">
          <AnimatePresence>
            {showLogo && (
              <motion.span
                key="asius-header"
                className="font-asius text-foreground text-3xl font-bold tracking-tight lowercase select-none"
                initial={{
                  y: 16,
                  opacity: 0,
                  filter: "blur(8px)",
                  scale: 0.94,
                }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)", scale: 1 }}
                exit={{ y: 16, opacity: 0, filter: "blur(8px)", scale: 0.94 }}
                transition={{
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                asius
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command palette"
            className="border-border bg-card/70 text-muted-foreground hover:text-foreground hidden cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-xs transition-colors sm:inline-flex"
          >
            <kbd className="text-foreground text-[11px]">⌘K</kbd>
          </button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                className="group relative"
                variant="ghost"
                size="icon-sm"
                asChild
              >
                <Link
                  href="https://github.com/asius09/portfolio"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Portfolio"
                >
                  <IconBrandGithubFilled className="text-foreground size-5" />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">GitHub Portfolio</TooltipContent>
          </Tooltip>

          <FontSwitcher />
          <ThemeToggle />
        </div>
      </div>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
};
