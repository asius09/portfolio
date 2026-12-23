import sharp from "sharp";
const width = 1280,
  height = 830;
const data = Buffer.alloc(width * height);
let seed = 1041;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let y = 0; y < height; y++)
  for (let x = 0; x < width; x++) {
    const u = x / width,
      v = y / height;
    const d = v - (1.01 - 1.25 * u + 0.57 * u * u);
    const bloom = Math.exp(-3 * u - 1.9 * (1 - v));
    const grain =
      (random() + random() + random() - 1.5) * (13 + 18 * v) +
      (random() > 0.993 ? random() * 65 : 0);
    const value =
      d > 0
        ? 11 + 230 * Math.exp(-4.4 * u - 1.7 * d) + 32 * Math.exp(-18 * d)
        : 12 + 204 * bloom + 36 * Math.exp(7 * d);
    data[y * width + x] = Math.min(
      255,
      Math.max(0, value + grain + 155 * Math.exp(-Math.abs(d) * 370)),
    );
  }
await sharp(data, { raw: { width, height, channels: 1 } })
  .webp({ quality: 91 })
  .toFile("public/surface.webp");
