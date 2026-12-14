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
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {stackGroups.map((group, groupIdx) => (
          <motion.div
            key={group.title}
            initial={fadeInUpInitial}
            whileInView={fadeInUpAnimate}
            viewport={DEFAULT_VIEWPORT}
            transition={getFadeInUpTransition(0.06 + groupIdx * 0.04)}
            className="border-border/70 bg-card/40 rounded-xl border p-3.5 dark:border-white/10 dark:border-t-white/15"
          >
            <h3 className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
              {group.title}
            </h3>
            <ul
              className="mt-3 flex flex-wrap gap-2.5"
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
                        className="border-border/60 bg-background/70 hover:border-border flex size-9 cursor-pointer items-center justify-center rounded-lg border transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none hover:-translate-y-0.5 hover:scale-105 focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.97]"
                      >
                        <Icon
                          className={`size-5 opacity-75 grayscale transition-[filter,opacity,color] duration-150 group-hover:opacity-100 group-hover:grayscale-0 ${className}`}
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
