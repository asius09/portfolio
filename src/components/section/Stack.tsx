"use client";
import React from "react";
import { stackGroups } from "@/data/techStack";
import { motion } from "motion/react";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/Tooltip";
import {
  fadeInUpInitial,
  fadeInUpAnimate,
  getFadeInUpTransition,
  microInitial,
  microAnimate,
  getSectionMicroTransition,
  DEFAULT_VIEWPORT,
} from "@/lib/animations";

const OPTICAL_ICON_SIZE: Record<string, string> = {
  opencode: "size-3.5",
  t3code: "size-4.5",
  Antigravity: "size-3.5",
  expressjs: "size-4.5",
};

export const Stack = () => {
  return (
    <section
      id="stack-section"
      className="mt-12 w-full"
      aria-labelledby="stack-heading"
      tabIndex={-1}
      role="region"
    >
      <motion.h2
        id="stack-heading"
        className="text-foreground flex items-baseline gap-2.5 text-2xl font-semibold tracking-tight"
        tabIndex={0}
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(0.04)}
      >
        <span className="text-muted-foreground text-xs font-normal">03</span>
        Stacks
      </motion.h2>
      <div className="mt-5 flex flex-col gap-3">
        {stackGroups.map((group, groupIdx) => (
          <motion.div
            key={group.title}
            initial={fadeInUpInitial}
            whileInView={fadeInUpAnimate}
            viewport={DEFAULT_VIEWPORT}
            transition={getFadeInUpTransition(0.06 + groupIdx * 0.04)}
            className="flex flex-col gap-2 py-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <h3 className="text-muted-foreground shrink-0 text-xs font-medium tracking-wider uppercase sm:w-36">
              {group.title}
            </h3>
            <ul
              className="flex flex-1 flex-wrap items-center gap-2"
              aria-label={group.title}
              role="list"
            >
              {group.items.map(({ key, label, icon: Icon, className }, idx) => (
                <motion.li
                  key={key}
                  className="group relative flex cursor-pointer items-center justify-center hover:z-50"
                  role="listitem"
                  initial={microInitial}
                  whileInView={microAnimate}
                  viewport={DEFAULT_VIEWPORT}
                  transition={getSectionMicroTransition(idx, 0.06)}
                >
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={label}
                        className="border-border/60 bg-card/60 hover:border-border flex size-7 cursor-pointer items-center justify-center rounded-md border transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none hover:-translate-y-0.5 hover:scale-105 focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.97]"
                      >
                        <Icon
                          className={`${OPTICAL_ICON_SIZE[key] ?? "size-4"} opacity-60 grayscale transition-[filter,opacity] duration-150 group-hover:opacity-100 group-hover:grayscale-0 ${className}`}
                          aria-hidden="true"
                          focusable="false"
                        />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="z-10000">
                      {label}
                    </TooltipContent>
                  </Tooltip>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
