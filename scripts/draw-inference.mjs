// Render the individual strands of a torus knot in depth order.
// Pre-rasterizing avoids running the point field in the browser.
import sharp from "sharp";
const points = [];
const tau = 2 * Math.PI;
for (let i = 0; i < 440; i++) {
  const t = (tau * i) / 440;
  for (let j = 0; j < 38; j++) {
    const a = (tau * j) / 38 + 2 * t;
    const r = 68 + 26 * Math.cos(3 * t) + 24 * Math.cos(a);
    const x = r * Math.cos(2 * t),
      y = r * Math.sin(2 * t),
      z = 42 * Math.sin(3 * t) + 24 * Math.sin(a);
    const v = y * 0.72 - z * 0.694,
      d = y * 0.694 + z * 0.72;
    points.push({
      x: 130 + x * 0.94 + v * 0.34,
      y: 130 + v * 0.94 - x * 0.34,
      d,
    });
  }
}
const ink = points
  .sort((a, b) => a.d - b.d)
  .map(({ x, y, d }) => {
    const p = (d + 125) / 250;
    return `<circle cx="${x}" cy="${y}" r="${0.42 + 0.85 * p}" opacity="${0.18 + 0.82 * p}"/>`;
  })
  .join("");
await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="800" height="800"><g fill="#0d1010">${ink}</g></svg>`,
  ),
)
  .webp({ lossless: true })
  .toFile("public/inference.webp");
