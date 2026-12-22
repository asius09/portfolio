"use client";

import Image from "next/image";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { IconArrowUpRight } from "@tabler/icons-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import styles from "./Record.module.css";

export interface CompanyRecordItem {
  id: string;
  companyName: string;
  websiteUrl?: string;
  domain?: string;
  logoUrl?: string;
  siteShot?: string;
  role: string;
  employmentType: string;
  tenure: string;
  start: string;
  startLabel: string;
  end?: string;
  endLabel: string;
  summary?: string;
}

export interface EducationRecordItem {
  qualification: string;
}

const SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;
const CARD_SPRING = { stiffness: 320, damping: 28, mass: 0.55 };
const TILT_SPRING = { stiffness: 260, damping: 24, mass: 0.6 };

export function RecordTimeline({
  companies,
  education,
}: {
  companies: CompanyRecordItem[];
  education: EducationRecordItem;
}) {
  const reduced = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [hoverCapable, setHoverCapable] = useState(false);
  const [activeCompany, setActiveCompany] = useState<number | null>(null);

  const cardX = useSpring(0, CARD_SPRING);
  const cardY = useSpring(0, CARD_SPRING);
  const tiltX = useSpring(0, TILT_SPRING);
  const tiltY = useSpring(0, TILT_SPRING);

  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 801px)",
    );
    const update = () => {
      setHoverCapable(media.matches);
      if (!media.matches) setActiveCompany(null);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const positionCard = useCallback(
    (clientX: number, clientY: number, rowEl: HTMLElement, snap: boolean) => {
      const container = listRef.current;
      if (!container) return;
      const bounds = container.getBoundingClientRect();
      const rowBounds = rowEl.getBoundingClientRect();
      const cardW = Math.min(390, Math.max(300, bounds.width * 0.36));
      const cardH = 264;

      const rawX = Math.max(bounds.width * 0.48, clientX - bounds.left + 28);
      const clampedX = Math.max(16, Math.min(bounds.width - cardW - 12, rawX));
      const rawY = clientY - bounds.top - cardH * 0.52;
      const clampedY = Math.max(
        -16,
        Math.min(bounds.height - cardH + 16, rawY),
      );

      const relX = (clientX - rowBounds.left) / Math.max(1, rowBounds.width);
      const relY = (clientY - rowBounds.top) / Math.max(1, rowBounds.height);

      if (reduced || snap) {
        cardX.jump(clampedX);
        cardY.jump(clampedY);
        tiltX.jump(0);
        tiltY.jump(0);
      } else {
        cardX.set(clampedX);
        cardY.set(clampedY);
        tiltY.set((relX - 0.5) * 5);
        tiltX.set((0.5 - relY) * 4);
      }

      if (cardRef.current) {
        cardRef.current.style.setProperty(
          "--mx",
          `${(relX * 100).toFixed(1)}%`,
        );
        cardRef.current.style.setProperty(
          "--my",
          `${(relY * 100).toFixed(1)}%`,
        );
      }

      rowEl.style.setProperty("--rx", `${(relX * 100).toFixed(1)}%`);
      rowEl.style.setProperty("--ry", `${(relY * 100).toFixed(1)}%`);
    },
    [cardX, cardY, reduced, tiltX, tiltY],
  );

  const handleCompanyEnter = useCallback(
    (index: number, e: PointerEvent<HTMLElement>) => {
      if (!hoverCapable || e.pointerType !== "mouse") return;
      const wasClosed = activeCompany === null;
      setActiveCompany(index);
      positionCard(e.clientX, e.clientY, e.currentTarget, wasClosed);
    },
    [activeCompany, hoverCapable, positionCard],
  );

  const handleCompanyMove = useCallback(
    (index: number, e: PointerEvent<HTMLElement>) => {
      if (!hoverCapable || e.pointerType !== "mouse") return;
      if (activeCompany !== index) setActiveCompany(index);
      positionCard(e.clientX, e.clientY, e.currentTarget, false);
    },
    [activeCompany, hoverCapable, positionCard],
  );

  const handleCompanyFocus = useCallback(
    (index: number, e: FocusEvent<HTMLElement>) => {
      if (!hoverCapable || !e.target.matches(":focus-visible")) return;
      const bounds = listRef.current?.getBoundingClientRect();
      const rowBounds = e.currentTarget.getBoundingClientRect();
      if (!bounds) return;
      setActiveCompany(index);
      positionCard(
        bounds.right - 220,
        rowBounds.top + rowBounds.height / 2,
        e.currentTarget,
        true,
      );
    },
    [hoverCapable, positionCard],
  );

  const clearHover = useCallback(() => {
    setActiveCompany(null);
  }, []);

  const handleListBlur = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setActiveCompany(null);
    }
  }, []);

  const currentCompany =
    activeCompany !== null ? companies[activeCompany] : null;

  return (
    <LazyMotion features={domAnimation}>
      <div
        ref={listRef}
        data-typeset
        className={styles.timeline}
        onPointerLeave={clearHover}
        onBlur={handleListBlur}
      >
        {companies.map((item, idx) => (
          <div
            className={styles.job}
            key={item.id}
            data-company="true"
            data-active={activeCompany === idx}
            onPointerEnter={(e) => handleCompanyEnter(idx, e)}
            onPointerMove={(e) => handleCompanyMove(idx, e)}
            onFocus={(e) => handleCompanyFocus(idx, e)}
          >
            <div className={styles.date}>
              <strong className={styles.tenure}>{item.tenure}</strong>
              <time dateTime={item.start}>{item.startLabel}</time> —{" "}
              {!item.end || item.end === "Present" ? (
                <>Present</>
              ) : (
                <time dateTime={item.end}>{item.endLabel}</time>
              )}
            </div>
            <div>
              <h3 className={styles.role}>
                <a
                  href={item.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.companyName + " (opens in a new tab)"}
                >
                  {item.companyName}
                  <IconArrowUpRight size={16} aria-hidden />
                </a>
              </h3>
              {item.role} · {item.employmentType}
              {item.summary && <p className={styles.scope}>{item.summary}</p>}
            </div>
          </div>
        ))}

        <div
          className={styles.job}
          id="education-section"
          data-company="false"
          onPointerEnter={clearHover}
        >
          <div className={styles.date}>Education</div>
          <div>
            <h3 className={styles.role}>IGNOU</h3>
            {education.qualification} · Final year
          </div>
        </div>

        {hoverCapable && (
          <AnimatePresence>
            {currentCompany && currentCompany.siteShot && (
              <m.div
                ref={cardRef}
                aria-hidden="true"
                className={styles.floatingCard}
                style={{
                  x: cardX,
                  y: cardY,
                  rotateX: tiltX,
                  rotateY: tiltY,
                }}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.94, filter: "blur(8px)" }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                  filter: "blur(0px)",
                  transition: {
                    duration: reduced ? 0.01 : 0.22,
                    ease: SMOOTH_OUT,
                  },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.96,
                  filter: reduced ? "blur(0px)" : "blur(8px)",
                  transition: {
                    duration: reduced ? 0.01 : 0.15,
                    ease: SMOOTH_OUT,
                  },
                }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <m.div
                    key={currentCompany.id}
                    className={styles.cardBody}
                    initial={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.97, filter: "blur(6px)" }
                    }
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 1.02, filter: "blur(6px)" }
                    }
                    transition={{
                      duration: reduced ? 0.01 : 0.2,
                      ease: SMOOTH_OUT,
                    }}
                  >
                    <div className={styles.siteFrame}>
                      <Image
                        src={currentCompany.siteShot}
                        alt=""
                        width={1024}
                        height={576}
                        sizes="380px"
                        priority
                      />
                    </div>
                    <div className={styles.cardFoot}>
                      {currentCompany.logoUrl && (
                        <span className={styles.cardLogo}>
                          <Image
                            src={currentCompany.logoUrl}
                            alt=""
                            width={18}
                            height={18}
                          />
                        </span>
                      )}
                      <strong>{currentCompany.companyName}</strong>
                      <span>{currentCompany.domain}</span>
                    </div>
                  </m.div>
                </AnimatePresence>
                <div className={styles.cursorSheen} aria-hidden="true" />
              </m.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </LazyMotion>
  );
}
