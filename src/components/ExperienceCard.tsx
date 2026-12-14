import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExperienceCompany } from "@/data/experience";
import Image from "next/image";
import Link from "next/link";
import { cn, formatDuration, formatDate } from "@/lib/utils";
function formatDateRange(start: string, end?: string) {
  if (!start) return "";
  const s = formatDate(start, { showDate: false });
  let formattedEnd = "";
  if (end) {
    formattedEnd =
      end === "Present" ? "Present" : formatDate(end, { showDate: false });
  }
  return formattedEnd ? `${s}-${formattedEnd}` : s;
}

export const ExperienceCard = (company: ExperienceCompany) => {
  const { companyName, companyDisplay, positions } = company;
  const logoUrl = companyDisplay.logoUrl || "/chatgpt.png";
  const companyUrl = companyDisplay.websiteUrl;
  const [open, setOpen] = useState(company.status === "active");
  const [showAllTech, setShowAllTech] = useState(false);
  const firstPosition = positions[0];
  const visibleTech =
    company.techBadges && !showAllTech
      ? company.techBadges.slice(0, 5)
      : company.techBadges;
  const hiddenTechCount = company.techBadges
    ? Math.max(0, company.techBadges.length - 5)
    : 0;

  return (
    <div className={cn("w-full", "mb-2")}>
      <div
        className={cn(
          "w-full",
          "flex",
          "items-center",
          "gap-2",
          "rounded-lg",
          "hover:bg-neutral-100/80 dark:hover:bg-neutral-900/60",
          "transition-colors",
          "-mx-2 px-2 py-2",
          "cursor-pointer",
        )}
        onClick={() => setOpen((o) => !o)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
        aria-expanded={open}
        aria-controls={`exp-details-${companyName.replace(/\s+/g, "")}`}
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <span className="border-border/60 relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-neutral-100 dark:bg-neutral-900">
          <Image
            src={logoUrl}
            alt={companyDisplay.displayName || companyName}
            fill
            sizes="32px"
            className={cn("rounded-lg", "h-full w-full object-contain p-0.5")}
          />
        </span>
        <span
          className={cn(
            "flex-1",
            "min-w-0 text-left",
            "flex flex-row items-center",
          )}
        >
          <Link
            className={cn(
              "block",
              "text-lg",
              "font-semibold",
              "text-foreground",
              "truncate",
              "underline-offset-4 hover:text-blue-600 hover:underline dark:hover:text-blue-400",
              "transition-colors",
              "cursor-pointer",
            )}
            href={companyUrl ?? "/"}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            {companyDisplay.displayName || companyName}
          </Link>
          {company.status === "active" && (
            <span
              className={cn("ml-3", "inline-flex", "items-center")}
              title="Currently active"
            >
              <span className={cn("relative", "flex", "size-1.5")}>
                <span
                  className={cn(
                    "animate-ping",
                    "absolute",
                    "inline-flex",
                    "h-full",
                    "w-full",
                    "rounded-full",
                    "bg-sky-400",
                    "opacity-50",
                  )}
                ></span>
                <span
                  className={cn(
                    "relative",
                    "inline-flex",
                    "size-1.5",
                    "rounded-full",
                    "bg-sky-400",
                  )}
                ></span>
              </span>
            </span>
          )}
        </span>
      </div>
      <div className={cn("w-full", "flex", "items-start", "gap-1")}>
        <span className="border-border/60 bg-card text-foreground mt-2 flex size-6 shrink-0 items-center justify-center rounded-md border shadow-xs">
          {typeof firstPosition.icon === "function" ? (
            <firstPosition.icon
              className="text-foreground/70 size-3"
              strokeWidth={1.5}
            />
          ) : (
            firstPosition.icon
          )}
        </span>
        <button
          className={cn(
            "w-full",
            "flex",
            "items-start",
            "gap-2",
            "focus:outline-none",
            "justify-between",
            "rounded-lg",
            "hover:bg-neutral-100/80 dark:hover:bg-neutral-900/60",
            "transition-colors",
            "p-2",
            "h-full min-h-0 cursor-pointer",
          )}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={`exp-details-${companyName.replace(/\s+/g, "")}`}
          style={{ WebkitTapHighlightColor: "transparent" }}
          type="button"
        >
          <span className="flex-start flex flex-col">
            <p
              className={cn(
                "text-base",
                "text-foreground",
                "text-left",
                "font-medium",
              )}
            >
              {firstPosition.role}
            </p>
            <span className={cn("text-sm", "text-foreground/60", "text-left")}>
              {firstPosition.employmentType} |
              {firstPosition.start && (
                <span className="ml-2">
                  {formatDateRange(firstPosition.start, firstPosition.end)}{" "}
                  <span className="text-[10px] font-medium tracking-tight">
                    (
                    {formatDuration(
                      firstPosition.start,
                      firstPosition.end === "Present"
                        ? new Date().toISOString()
                        : firstPosition.end,
                    )}
                    )
                  </span>
                </span>
              )}
            </span>
          </span>

          <span
            aria-hidden="true"
            className="text-muted-foreground flex shrink-0 items-center gap-1.5 text-xs"
          >
            <span>{open ? "Hide" : "Highlights"}</span>
            <svg
              width="16"
              height="16"
              className={`transition-transform duration-200 ease-out ${open ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M7 10l5 5 5-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`exp-details-${companyName.replace(/\s+/g, "")}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-1 pr-2 pb-1 pl-6">
              {positions.map((position, idx) => (
                <section key={idx} className="mb-2" aria-label={position.role}>
                  {position.bulletPoints.length > 0 && (
                    <ul
                      className={cn(
                        "mt-0.5",
                        "ml-4",
                        "marker:text-foreground/50 list-disc",
                        "text-sm",
                        "space-y-2",
                        "text-muted-foreground",
                        "tracking-wide",
                      )}
                    >
                      {position.bulletPoints.map((bp, i) => (
                        <li key={i}>
                          {bp.content
                            .split(/(\[.+?\]\(.+?\))|(\*\*.+?\*\*)/g)
                            .map((part, j) => {
                              if (!part) return null;
                              const linkMatch =
                                part.match(/\[(.+?)\]\((.+?)\)/);
                              if (linkMatch) {
                                return (
                                  <Link
                                    key={j}
                                    href={linkMatch[2]}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={cn(
                                      "font-semibold transition-all duration-200 hover:underline hover:underline-offset-2",
                                    )}
                                  >
                                    {linkMatch[1]}
                                  </Link>
                                );
                              }

                              // Handle Bold: **text**
                              const boldMatch = part.match(/\*\*(.+?)\*\*/);
                              if (boldMatch) {
                                return (
                                  <strong
                                    key={j}
                                    className="text-foreground font-bold"
                                  >
                                    {boldMatch[1]}
                                  </strong>
                                );
                              }

                              return part;
                            })}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {visibleTech && visibleTech.length > 0 && (
        <div
          className={cn("mt-1.5 flex flex-wrap items-center gap-1.5 pl-6.5")}
        >
          {visibleTech.map((tech, i) => (
            <span
              key={tech + i}
              className={cn(
                "bg-card",
                "text-mute-foreground",
                "rounded-md",
                "px-2",
                "py-0.5",
                "text-[11px]",
                "border",
                "border-border/80",
              )}
            >
              {tech}
            </span>
          ))}
          {hiddenTechCount > 0 && (
            <button
              type="button"
              onClick={() => setShowAllTech((v) => !v)}
              className="text-muted-foreground hover:text-foreground cursor-pointer rounded-md px-2 py-0.5 text-[11px] transition-colors hover:underline"
            >
              {showAllTech ? "Show less" : `+${hiddenTechCount} more`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
