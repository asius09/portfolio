"use client";
import { useState, useRef, useEffect } from "react";
import { Preferences } from "./Preferences";
import { ThemeToggle } from "../ui/ThemeToggle";

import { CommandPalette } from "../CommandPalette";
export function AppHeader() {
  const nav = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  const [hash, setHash] = useState("");
  useEffect(() => {
    const sync = () => setHash(location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function reset() {
    nav.current?.style.removeProperty("--anchor");
  }
  function point(event: React.SyntheticEvent) {
    const link = (event.target as Element).closest("a");
    if (!link) return reset();
    nav.current?.style.setProperty(
      "--anchor",
      link.offsetLeft + link.offsetWidth / 2 + "px",
    );
  }
  return (
    <header className="mast">
      <a className="brand" href="#top">
        asius.
      </a>
      <nav
        ref={nav}
        aria-label="Main"
        onPointerOver={point}
        onFocus={point}
        onBlur={reset}
        onPointerLeave={reset}
      >
        <i className="rider" aria-hidden="true" />
        <a
          href="#project-section"
          aria-current={hash === "#project-section" ? "location" : undefined}
        >
          Work
        </a>
        <a
          href="#experience-section"
          aria-current={hash === "#experience-section" ? "location" : undefined}
        >
          Experience
        </a>
        <a
          href="#about-section"
          aria-current={hash === "#about-section" ? "location" : undefined}
        >
          About
        </a>
        <div className="utilities">
          <ThemeToggle />
          <Preferences />
        </div>
      </nav>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </header>
  );
}
