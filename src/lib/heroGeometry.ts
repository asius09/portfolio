import { textLines } from "./wireframe";

export type Point = [number, number];

export function measureHero(root: HTMLElement) {
  const frame = root.getBoundingClientRect();
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left - frame.left,
      y: r.top - frame.top,
      w: r.width,
      h: r.height,
    };
  };
  const get = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const region = (selector: string) => {
    const node = get(selector);
    const lines = textLines(node).map(({ left, right, bottom, height }) => ({
      x: left - frame.left,
      y: bottom - frame.top,
      width: right - left,
      height,
    }));
    return { node, ...box(node), lines };
  };
  const title = region("h1"),
    copy = region(".pitch p"),
    work = region(".hero-actions"),
    corner = region(".peel-control");
  const { width: w, height: h } = frame;
  return {
    root,
    get,
    w,
    h,
    box,
    title,
    copy,
    work,
    corner,
    regions: [title, copy, work, corner, region(".hero-kicker")],
  };
}
export type HeroGeometry = ReturnType<typeof measureHero>;
