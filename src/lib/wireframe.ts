// Measure actual laid-out line fragments, including wraps and inline spans.
// Keep geometry reads out of the animation loop.
export function textLines(element: Element) {
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const lines: {
    left: number;
    right: number;
    bottom: number;
    height: number;
  }[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (!rect.width || !rect.height) continue;
      const line = lines.find(
        (item) => Math.abs(item.bottom - rect.bottom) < 3,
      );
      if (line) {
        line.left = Math.min(line.left, rect.left);
        line.right = Math.max(line.right, rect.right);
      } else
        lines.push({
          left: rect.left,
          right: rect.right,
          bottom: rect.bottom,
          height: rect.height,
        });
    }
  }
  return lines;
}

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);

// Draw dimensions outside the scaled frame so the digits remain crisp.
export function ruler(parent: HTMLElement, left: number, top: number) {
  const node = document.createElement("div");
  node.className = "swarm-ruler";
  node.style.left = left + "px";
  node.style.top = top + "px";
  const measure = document.createElement("span");
  node.append(measure);
  parent.append(node);
  let last = "";
  return {
    node,
    update(width: number, height: number, opacity: number) {
      node.style.opacity = String(width < 108 ? 0 : clamp(opacity));
      node.style.transform = `translateX(${width / 2}px)`;
      const size = `${Math.round(width)} × ${Math.round(height)}`;
      if (size !== last) {
        measure.textContent = size;
        last = size;
      }
    },
  };
}
