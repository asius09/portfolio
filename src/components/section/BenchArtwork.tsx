import styles from "./Workbench.module.css";

// Sample each silhouette on the same grid. Density controls glyph weight.
function cursor(x: number, y: number) {
  const u = x + 68,
    v = y + 85;
  if (
    v >= 0 &&
    v <= 146 &&
    u >= v * 0.14 &&
    u <= v * 1.19 &&
    (v < 96 || u < 66 - (v - 96) * 0.9)
  ) {
    return 0.95 - u / 215;
  }
  if (v > 90 && v < 188 && Math.abs(u - 58 - (v - 90) * 0.55) < 16) return 0.84;
  const radius = Math.hypot(u, v);
  return radius > 23 && radius < 52 && Math.cos(8 * Math.atan2(v, u)) > 0.76
    ? 0.68
    : 0;
}

function database(x: number, y: number) {
  if (Math.abs(x) > 96) return 0;
  const rim = 32 * Math.sqrt(1 - (x / 96) ** 2);
  for (const top of [28, -22, -72]) {
    const offset = y - top;
    if (offset > rim + 41) return 0;
    if (offset >= rim + 6) {
      if (x > 44 && x < 74 && Math.abs(offset - rim - 23) < 6) return 0.02;
      return 0.45 + 0.49 * (0.5 + 0.5 * Math.cos((x + 45) / 28));
    }
  }
  return Math.hypot(x / 96, (y + 72) / 32) <= 1
    ? 0.55 + (0.4 * (x + 96)) / 192
    : 0;
}

const points = [
  [-37, -48],
  [4, -19],
  [-56, 4],
  [-12, 19],
  [6, -60],
];
function search(x: number, y: number) {
  const r = Math.hypot(x + 24, y + 24);
  if (r >= 68 && r < 90) return 0.65 + (0.32 * (x + 115)) / 180;
  if (x + y > 72 && x + y < 213 && Math.abs(x - y) < 27) return 0.95;
  for (const [i, [px, py]] of points.entries()) {
    if (Math.hypot(x - px, y - py) < 12) return 1;
    const [qx, qy] = points[(i + 1) % points.length];
    const dx = qx - px,
      dy = qy - py;
    const t = Math.max(
      0,
      Math.min(1, ((x - px) * dx + (y - py) * dy) / (dx * dx + dy * dy)),
    );
    if (Math.hypot(x - px - t * dx, y - py - t * dy) < 3.5) return 0.43;
  }
  return 0;
}

const figures = [cursor, database, search];
const glyphs = ".:;+*=ox%8#@";
export function BenchArtwork({ index }: { index: number }) {
  const sample = figures[index];
  return (
    <svg viewBox="-180 -150 360 300" className={styles.art} aria-hidden="true">
      {Array.from({ length: 37 }, (_, row) => {
        const y = (row - 18) * 8;
        const positions: number[] = [];
        let line = "";
        for (let column = -24; column <= 24; column++) {
          const x = column * 7;
          const density = sample(x, y);
          if (!density) continue;
          const grain =
            (((column + 24) * 37 +
              row * 71 +
              row * row * 19 +
              column * column * 11) %
              101) /
            101;
          const weight = Math.min(
            0.99,
            Math.max(0, density + (grain - 0.5) * 0.53),
          );
          line += glyphs[Math.floor(weight * glyphs.length)];
          positions.push(x);
        }
        if (!line) return null;
        return (
          <text
            key={row}
            x={positions.join(" ")}
            y={y + 3}
            opacity={0.72 + 0.26 * Math.cos((y + 38) / 65)}
            style={{ animationDelay: row * 12 + "ms" }}
          >
            {line}
          </text>
        );
      })}
    </svg>
  );
}
