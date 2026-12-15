"use client";
import { motion } from "motion/react";
import { IconArrowRight } from "@tabler/icons-react";
import {
  ANIMATION_CONFIG,
  fadeInUpInitial,
  fadeInUpAnimate,
  getFadeInUpTransition,
  DEFAULT_VIEWPORT,
} from "@/lib/animations";

const TELEMETRY_ITEMS = [
  {
    metric: "0 → 2 Mobile Stores",
    detail: "Production iOS App Store & Google Play releases",
  },
  {
    metric: "Idempotent Checkout",
    detail: "Zero double-bookings on Razorpay slot webhooks",
  },
  {
    metric: "Real-Time Systems",
    detail: "Socket-based live chat for parent-specialist messaging",
  },
] as const;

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
        Telemetry &amp; Proof of Work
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
        Full-stack AI engineer building payment-critical APIs, mobile apps, and
        local-first tools that survive real traffic.
      </motion.p>

      <motion.div
        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(
          ANIMATION_CONFIG.about.heading +
            ANIMATION_CONFIG.about.paragraphStep * 2,
        )}
      >
        {TELEMETRY_ITEMS.map((item) => (
          <div
            key={item.metric}
            className="border-border/70 bg-card/40 hover:border-border rounded-xl border p-3.5 transition-colors duration-150 dark:border-neutral-800/80 dark:hover:border-neutral-700"
          >
            <p className="text-foreground flex items-center gap-1 text-sm font-semibold tracking-tight">
              {item.metric === "0 → 2 Mobile Stores" ? (
                <>
                  <span>0</span>
                  <IconArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>2 Mobile Stores</span>
                </>
              ) : (
                item.metric
              )}
            </p>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
              {item.detail}
            </p>
          </div>
        ))}
      </motion.div>
    </section>
  );
};
