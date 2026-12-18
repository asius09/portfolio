"use client";
import { useState,useRef } from "react";
import { ThemeToggle } from "../ui/ThemeToggle";

import { CommandPalette } from "../CommandPalette";
export function AppHeader() {
  const nav=useRef<HTMLElement>(null);
 const [open, setOpen] = useState(false);

 function reset(){nav.current?.style.removeProperty("--anchor")}
 function point(event:React.SyntheticEvent){
 const link=(event.target as Element).closest("a");
 if(!link)return reset();
 nav.current?.style.setProperty("--anchor",link.offsetLeft+link.offsetWidth/2+"px")
 }
 return (
    <header className="mast">
      <a className="brand" href="#top">
        asius.
      </a>
      <nav ref={nav} aria-label="Main" onPointerOver={point} onFocus={point} onBlur={reset} onPointerLeave={reset}>
 <i className="rider" aria-hidden="true"/>
        <a href="#project-section">Work</a>
        <a href="#experience-section">Experience</a>
        <a href="#about-section">About</a>
        <ThemeToggle />
      </nav>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </header>
  );
}
