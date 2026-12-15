"use client";

import React, { useRef } from "react";
import { flushSync } from "react-dom";
import { IconSun, IconMoon } from "@tabler/icons-react";
import { useTheme } from "next-themes";
import { Button } from "./Button";
import { Tooltip, TooltipTrigger, TooltipContent } from "./Tooltip";
import { cn } from "@/lib/utils";

export const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    audioRef.current = new Audio("/switch-on.mp3");
    audioRef.current.volume = 0.4;
  }, []);

  const playThemeSound = () => {
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      } else {
        const audio = new Audio("/switch-on.mp3");
        audio.volume = 0.4;
        audio.play().catch(() => {});
      }
    } catch {
      return;
    }
  };

  const handleToggleTheme = (e: React.MouseEvent<HTMLElement>) => {
    playThemeSound();
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";

    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTheme(nextTheme);
      return;
    }

    const target = e.currentTarget ?? buttonRef.current;
    const rect = target.getBoundingClientRect();
    const x = rect.width ? rect.left + rect.width / 2 : window.innerWidth - 40;
    const y = rect.height ? rect.top + rect.height / 2 : 24;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 450,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  };

  if (!mounted) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          ref={buttonRef}
          onClick={handleToggleTheme}
          aria-label="Toggle theme"
          className="group relative"
          type="button"
          variant="ghost"
          size="icon-sm"
        >
          <IconMoon
            className={cn(
              "absolute size-4 text-indigo-600 transition-[transform,opacity,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 dark:text-indigo-400",
              resolvedTheme === "light"
                ? "rotate-0 opacity-100 blur-0"
                : "rotate-45 opacity-0 blur-[3px]",
            )}
            aria-hidden={resolvedTheme !== "light"}
          />
          <IconSun
            className={cn(
              "absolute size-4 text-amber-600 transition-[transform,opacity,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 dark:text-amber-400",
              resolvedTheme === "dark"
                ? "rotate-0 opacity-100 blur-0"
                : "-rotate-45 opacity-0 blur-[3px]",
            )}
            aria-hidden={resolvedTheme !== "dark"}
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Toggle theme</TooltipContent>
    </Tooltip>
  );
};
