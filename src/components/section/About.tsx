"use client";
import { motion } from "motion/react";
import {
  ANIMATION_CONFIG,
  fadeInUpInitial,
  fadeInUpAnimate,
  getFadeInUpTransition,
  DEFAULT_VIEWPORT,
} from "@/lib/animations";

export const About = () => {
  return (
    <section id="about-section" className="mt-12 w-full">
      <motion.h2
        className="text-foreground flex items-baseline gap-2.5 text-2xl font-semibold tracking-tight"
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(ANIMATION_CONFIG.about.heading)}
      >
        <span className="text-muted-foreground text-xs font-normal">01</span>
        About
      </motion.h2>
      <motion.p
        className="text-foreground/90 mt-3 text-sm leading-relaxed font-normal text-balance"
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(
          ANIMATION_CONFIG.about.heading +
            ANIMATION_CONFIG.about.paragraphStep * 1,
        )}
      >
        Hi, I’m Bobby — a full-stack AI engineer turning 1 AM ideas into
        production web, mobile, and agentic systems.
      </motion.p>
      <motion.p
        className="text-muted-foreground mt-2.5 text-sm leading-relaxed font-normal"
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(
          ANIMATION_CONFIG.about.heading +
            ANIMATION_CONFIG.about.paragraphStep * 2,
        )}
      >
        I build crisp interfaces with Next.js, React Native, and Motion, backed
        by Express, PostgreSQL, AWS, and autonomous AI agent workflows—focused
        on clean systems that hold up in production.
      </motion.p>
    </section>
  );
};
