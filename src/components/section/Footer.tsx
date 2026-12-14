"use client";

import React from "react";
import { motion } from "motion/react";
import {
  fadeInUpInitial,
  fadeInUpAnimate,
  getFadeInUpTransition,
  DEFAULT_VIEWPORT,
} from "@/lib/animations";

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="footer-section"
      className="mt-12 w-full pt-4 pb-8"
      aria-label="Footer"
    >
      <motion.div
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(0.06)}
        className="border-border/40 text-muted-foreground flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center"
      >
        <p className="font-normal">
          © {currentYear}{" "}
          <span className="text-foreground font-medium">Bobby</span>
        </p>
      </motion.div>
    </footer>
  );
};
