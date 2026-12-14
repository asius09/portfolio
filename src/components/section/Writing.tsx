"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  fadeInUpInitial,
  fadeInUpAnimate,
  getFadeInUpTransition,
  DEFAULT_VIEWPORT,
} from "@/lib/animations";
import { cn } from "@/lib/utils";

interface EngineeringNote {
  title: string;
  tag: string;
  summary: string;
  pattern: string;
}

const NOTES: EngineeringNote[] = [
  {
    title: "Preventing Double-Bookings in Razorpay Webhook Race Conditions",
    tag: "Concurrency",
    summary:
      "Concurrent webhook retries and client redirects can both attempt to confirm the same specialist slot. We acquire an atomic slot lock with a short TTL before order creation, then verify the HMAC signature and idempotency key inside a single database transaction. Duplicate webhooks short-circuit cleanly without mutating booking state.",
    pattern:
      "LOCK(slotId, ttl) -> VERIFY(hmac) -> TX(commit if state === 'locked')",
  },
  {
    title:
      "Zero-Latency Bidirectional YAML ↔ Zustand Sync Without Cursor Jumps",
    tag: "Local-First",
    summary:
      "Naive two-way serialization rewrites the editor buffer on every keystroke and resets caret position. By separating the raw YAML AST source from the normalized Zustand store and gating updates with a source-of-truth flag, form edits and raw YAML edits stay in sync at 0ms network cost. Cursor position is preserved across rapid typing.",
    pattern:
      "if (origin === 'editor') parseAstToStore(doc) else serializeStoreToAst()",
  },
  {
    title:
      "Deterministic AI Pipelines: Replacing Fragile Prompts with Zod State Gates",
    tag: "AI Systems",
    summary:
      "Unconstrained model outputs break downstream UIs when fields are missing or malformed. Every inference step passes through a strict Zod schema gate with bounded retries and a deterministic fallback state. Invalid generations never reach the client render tree.",
    pattern: "infer(input) -> ZodSchema.safeParse(out) -> fallbackOnReject()",
  },
];

export const Writing = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="writing-section"
      aria-labelledby="writing-heading"
      className="mt-12 w-full"
    >
      <motion.h2
        id="writing-heading"
        tabIndex={0}
        className="text-foreground flex items-baseline gap-2.5 text-2xl font-semibold tracking-tight"
        initial={fadeInUpInitial}
        whileInView={fadeInUpAnimate}
        viewport={DEFAULT_VIEWPORT}
        transition={getFadeInUpTransition(0.04)}
      >
        <span className="text-muted-foreground text-xs font-normal">05</span>
        Engineering Notes
      </motion.h2>

      <ul className="mt-5 space-y-1" aria-label="Engineering notes list">
        {NOTES.map((note, idx) => {
          const isOpen = openIndex === idx;
          return (
            <li key={note.title}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className={cn(
                  "-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left transition-colors duration-150",
                  "hover:bg-neutral-100/80 dark:hover:bg-neutral-900/60",
                )}
              >
                <span className="text-foreground text-sm font-medium tracking-tight">
                  {note.title}
                </span>
                <span className="border-border/70 bg-card text-muted-foreground shrink-0 rounded-md border px-2 py-0.5 text-[11px]">
                  {note.tag}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="border-border/60 bg-card/40 my-1.5 space-y-2 rounded-lg border p-3 text-xs leading-relaxed">
                      <p className="text-muted-foreground">{note.summary}</p>
                      <code className="border-border/60 bg-background/80 text-foreground/90 block overflow-x-auto rounded border px-2.5 py-1.5 text-[11px]">
                        {note.pattern}
                      </code>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
