import type { ReactNode, CSSProperties } from "react";

export function Detail({
  id,
  title,
  trigger,
  children,
}: {
  id: string;
  title: string;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const anchor = "--" + id;
  return (
    <>
      <button
        type="button"
        style={{ anchorName: anchor } as CSSProperties}
        popoverTarget={id}
      >
        {trigger}
      </button>
      <aside
        className="detail-sheet"
        style={{ positionAnchor: anchor } as CSSProperties}
        id={id}
        popover="auto"
        aria-label={title}
      >
        <header>
          <strong>{title}</strong>
          <button
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-label={`Close ${title}`}
          >
            ×
          </button>
        </header>
        {children}
      </aside>
    </>
  );
}
