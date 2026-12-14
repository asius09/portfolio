"use client";

import React, { useState } from "react";
import Link from "next/link";
import { socials } from "@/data/social";
import { motion } from "motion/react";
import { CopyButton } from "../ui/CopyButton";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/Tooltip";
import { Button } from "../ui/Button";
import {
  IconArrowUpRight,
  IconBrandWhatsapp,
  IconFileDescription,
  IconMail,
} from "@tabler/icons-react";
import { DottedWordmark } from "../DottedWordmark";
import { CommandPalette } from "../CommandPalette";

import {
  ANIMATION_CONFIG,
  fadeInUpInitial,
  fadeInUpAnimate,
  getFadeInUpTransition,
  microInitial,
  microAnimate,
  getMicroTransition,
  DEFAULT_VIEWPORT,
} from "@/lib/animations";

export const Hero = () => {
  const [commandOpen, setCommandOpen] = useState(false);

  return (
    <section
      className="flex flex-col items-center justify-start"
      aria-labelledby="hero-heading"
      role="region"
    >
      <AnimateName />
      <header
        className="mb-3 flex h-full w-full flex-col justify-between gap-4 sm:flex-row sm:items-center"
        id="personal-details"
        aria-label="Personal details"
      >
        <div
          className="flex flex-col items-start justify-center"
          id="name-and-role"
        >
          <motion.h2
            id="hero-heading"
            className="text-2xl font-semibold tracking-tight"
            initial={fadeInUpInitial}
            whileInView={fadeInUpAnimate}
            viewport={DEFAULT_VIEWPORT}
            transition={getFadeInUpTransition(ANIMATION_CONFIG.hero.profile)}
          >
            Bobby
          </motion.h2>
          <motion.span
            initial={fadeInUpInitial}
            whileInView={fadeInUpAnimate}
            viewport={DEFAULT_VIEWPORT}
            transition={getFadeInUpTransition(
              ANIMATION_CONFIG.hero.profile + 0.04,
            )}
            className="text-muted-foreground mt-0.5 text-sm font-normal"
          >
            Full-Stack AI Engineer · New Delhi, India
          </motion.span>
          <motion.div
            initial={fadeInUpInitial}
            whileInView={fadeInUpAnimate}
            viewport={DEFAULT_VIEWPORT}
            transition={getFadeInUpTransition(
              ANIMATION_CONFIG.hero.profile + 0.06,
            )}
            className="border-border/80 bg-card/60 text-foreground/85 mt-2 inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-[11px] font-medium dark:border-neutral-800"
          >
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
            Shipping Production Systems · Open to Full-Time (Remote /
            Relocation)
          </motion.div>
        </div>

        <motion.nav
          id="social-links"
          className="flex items-center gap-2"
          aria-label="Social links"
          initial={fadeInUpInitial}
          whileInView={fadeInUpAnimate}
          viewport={DEFAULT_VIEWPORT}
          transition={getFadeInUpTransition(ANIMATION_CONFIG.hero.socials)}
        >
          {socials.map(({ href, ariaLabel, Icon }, idx) => (
            <motion.div
              key={href}
              initial={microInitial}
              whileInView={microAnimate}
              viewport={DEFAULT_VIEWPORT}
              transition={getMicroTransition(
                ANIMATION_CONFIG.hero.socials +
                  idx * ANIMATION_CONFIG.microStaggerStep,
              )}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="social"
                    size="icon-sm"
                    className="group"
                    asChild
                  >
                    <Link
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={ariaLabel}
                    >
                      <Icon className="text-foreground size-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">{ariaLabel}</TooltipContent>
              </Tooltip>
            </motion.div>
          ))}
          <motion.div
            initial={microInitial}
            whileInView={microAnimate}
            viewport={DEFAULT_VIEWPORT}
            transition={getMicroTransition(
              ANIMATION_CONFIG.hero.socials +
                socials.length * ANIMATION_CONFIG.microStaggerStep,
            )}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="social"
                  size="icon-sm"
                  className="group"
                  asChild
                >
                  <Link
                    href="https://wa.me/919315405304"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                  >
                    <IconBrandWhatsapp className="text-foreground size-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105" />
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">WhatsApp</TooltipContent>
            </Tooltip>
          </motion.div>
        </motion.nav>
      </header>

      {/* Landing Action Bar */}
      <motion.section
        aria-label="Contact actions"
        className="border-border/70 bg-card/50 mt-2 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border px-2.5 py-2 shadow-xs dark:border-white/10 dark:border-t-white/15"
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(ANIMATION_CONFIG.hero.keyPoints)}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/bobby.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 text-sm font-medium text-white shadow-xs transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-neutral-800 active:scale-[0.97] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <IconFileDescription className="size-4" aria-hidden="true" />
            Resume
            <IconArrowUpRight
              className="size-3.5 opacity-60"
              aria-hidden="true"
            />
          </Link>

          <div className="text-muted-foreground flex items-center gap-1.5 px-1 text-xs sm:text-sm">
            <IconMail
              className="text-foreground/60 size-4 shrink-0"
              aria-hidden="true"
            />
            <Link
              href="mailto:itsmeasius@gmail.com"
              className="hover:text-foreground underline-offset-4 transition-colors hover:underline"
            >
              itsmeasius@gmail.com
            </Link>
            <CopyButton
              value="itsmeasius@gmail.com"
              className="opacity-65 hover:opacity-100 md:opacity-65"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="border-border/80 bg-background/60 text-muted-foreground hover:text-foreground hidden cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors sm:inline-flex"
        >
          <span>Press</span>
          <kbd className="border-border text-foreground rounded border px-1 py-0.5 text-[10px]">
            ⌘K
          </kbd>
        </button>
      </motion.section>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </section>
  );
};

function AnimateName() {
  return (
    <header
      className="relative flex h-44 w-full items-center justify-center sm:h-48"
      aria-label="Hero name"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-4 bottom-4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.12)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.08)_0%,transparent_70%)]"
      />
      <motion.h1
        className="relative z-10 flex h-full w-full cursor-pointer items-center justify-center select-none focus:outline-none"
        tabIndex={0}
        initial={{
          opacity: 0,
          y: ANIMATION_CONFIG.y,
          scale: 0.98,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={getFadeInUpTransition(
          ANIMATION_CONFIG.hero.title + 0.04,
          ANIMATION_CONFIG.duration,
        )}
        aria-describedby="brand-tooltip"
      >
        <DottedWordmark text="asius" scale={1.0} />
      </motion.h1>
    </header>
  );
}
