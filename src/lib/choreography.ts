import { animate, scroll } from "motion";
export const tween = { duration: 0.58, ease: [0.22, 0.7, 0.18, 1] as const };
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
  const work = document.getElementById("project-section");
  if (work) {
    const masks = Array.from(work.querySelectorAll<HTMLElement>("[data-mask]"));
    const reveal = animate(
      masks,
      { clipPath: ["inset(0 0 24% 0)", "inset(0 0 0% 0)"] },
      { ease: "linear" },
    );
    cleanups.push(
      scroll(reveal, { target: work, offset: ["start end", "center end"] }),
      () => reveal.cancel(),
    );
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
