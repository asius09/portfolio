"use client";

import React from "react";
import Link from "next/link";
import { socials } from "@/data/social";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/data/contact";
import { motion } from "motion/react";
import { CopyButton } from "../ui/CopyButton";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/Tooltip";
import { Button } from "../ui/Button";
import {
  IconArrowUpRight,
  IconBrandWhatsapp,
  IconFileDescription,
  IconMail,
  IconMapPin,
} from "@tabler/icons-react";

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
  return (
    <section
      className="flex flex-col items-center justify-start pt-6 sm:pt-10"
      aria-labelledby="hero-heading"
      role="region"
    >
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
            className="text-3xl font-bold tracking-tight"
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
            className="text-muted-foreground mt-1 text-sm font-normal"
          >
            Full-Stack AI Engineer
          </motion.span>
          <motion.div
            initial={fadeInUpInitial}
            whileInView={fadeInUpAnimate}
            viewport={DEFAULT_VIEWPORT}
            transition={getFadeInUpTransition(
              ANIMATION_CONFIG.hero.profile + 0.06,
            )}
            className="border-border bg-card text-foreground/85 mt-2.5 inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
          >
            <span className="relative flex size-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
            Open to Full-Time · Remote / Relocation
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
        className="border-border bg-card/50 mt-2 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border p-2 shadow-xs"
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(ANIMATION_CONFIG.hero.keyPoints)}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/bobby.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-foreground text-background hover:bg-foreground/90 inline-flex h-9 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium shadow-xs transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
          >
            <IconFileDescription className="size-4" aria-hidden="true" />
            Resume
            <IconArrowUpRight
              className="size-3.5 opacity-60"
              aria-hidden="true"
            />
          </Link>

          <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs sm:text-sm">
            <IconMapPin
              className="text-foreground/60 size-3.5 shrink-0"
              aria-hidden="true"
            />
            New Delhi, India
          </span>
        </div>

        <div className="text-muted-foreground flex items-center gap-1.5 px-1 text-xs sm:text-sm">
          <IconMail
            className="text-foreground/60 size-4 shrink-0"
            aria-hidden="true"
          />
          <Link
            href={CONTACT_MAILTO}
            className="text-foreground/80 hover:text-foreground underline-offset-4 transition-colors hover:underline"
          >
            {CONTACT_EMAIL}
          </Link>
          <CopyButton
            value={CONTACT_EMAIL}
            className="opacity-65 hover:opacity-100 md:opacity-65"
          />
        </div>
      </motion.section>
    </section>
  );
};
