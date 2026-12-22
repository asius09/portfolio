import { animate, scroll } from "motion";
export function followScroll() {
  const cleanups: Array<() => void> = [];
  document.querySelectorAll<HTMLElement>("[data-layer]").forEach((layer, i) => {
    const target = layer.closest("section") || layer;
    const animation = animate(
      layer,
      { translateY: [(1 - i) * 44 + "px", "0px", (i - 1) * 24 + "px"] },
      { ease: "linear" },
    );
    cleanups.push(
      scroll(animation, {
        target,
        offset: ["start end", "center center", "end start"],
      }),
      () => animation.cancel(),
    );
  });
  // Keep the semantic page visible. Only soften the first entrance below the fold.
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (location.hash || entry.boundingClientRect.top < innerHeight * 0.45)
          continue;
        const arrival = entry.target.animate(
          [
            { opacity: 0.55, translate: "0 14px", filter: "blur(3px)" },
            { opacity: 1, translate: "0 0", filter: "blur(0px)" },
          ],
          { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" },
        );
        cleanups.push(() => arrival.cancel());
      }
    });
    for (const target of document.querySelectorAll(
      "#project-section [data-handoff], #babysteps [data-typeset], #experience-heading, #stack-section header, #activity-heading",
    )) {
      if (target.getBoundingClientRect().top >= innerHeight)
        observer.observe(target);
    }
    cleanups.push(() => observer.disconnect());
  }
  document.querySelectorAll<HTMLElement>(".rule").forEach((rule) => {
    const animation = animate(rule, { scaleY: [0, 1] }, { ease: "linear" });
    cleanups.push(
      scroll(animation, { target: rule, offset: ["start end", "end 85%"] }),
      () => animation.cancel(),
    );
  });
  return () => cleanups.forEach((stop) => stop());
}
