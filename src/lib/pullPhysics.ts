// Distances in CSS pixels, time in seconds. Positive travel is up and left.
export const takeoff = 1.82,
  release = 2.5,
  touchdown = 3.18;
const halfFlight = release - takeoff;

export function foldAxis(w: number, h: number, automatic: boolean) {
  const angle = automatic
    ? Math.atan2(h * 0.5, Math.min(w * 0.64, h * 0.66))
    : Math.atan2(w, h);
  const nx = Math.cos(angle),
    ny = Math.sin(angle);
  const reach =
    Math.min(w * nx, h * ny) * (automatic ? 0.96 : w < h ? 0.84 : 0.69);
  return { angle, nx, ny, reach };
}

export function jump(t: number, w: number, h: number) {
  const a = Math.max(0, Math.min(t - takeoff, 2 * halfFlight));
  const distance = Math.min(w * 0.3, h * 0.4);
  const height = Math.min(h * 0.55, w * 0.58);
  // While attached, the arm brakes horizontal travel. After detaching
  // momentum carries him back to the rail without midair steering.
  const speed = distance / halfFlight;
  const left =
    a < halfFlight
      ? speed * a * (3 - (2 * a) / halfFlight)
      : speed * (2 * halfFlight - a);
  // Kinetic friction arrests the landing, then a short step restores stance.
  const slide = Math.max(0, Math.min(1, (t - touchdown) / 0.14));
  const recover = Math.max(0, Math.min(1, (t - touchdown - 0.14) / 0.25));
  const skid =
    speed *
    0.14 *
    (slide - 0.5 * slide * slide) *
    (1 - recover * recover * (3 - 2 * recover));
  const gravity = (2 * height) / (halfFlight * halfFlight);
  return {
    left: left - skid,
    up: gravity * a * (halfFlight - a / 2),
    airborne: (a * (2 * halfFlight - a)) / (halfFlight * halfFlight),
  };
}

// Integrate at 240 Hz independently of the display refresh rate. The rubber
// can pull but cannot push. The crease resists opening, then rebounds on contact.
export function createPull(w: number, h: number, seat: number, size: number) {
  const { nx, ny, reach } = foldAxis(w, h, true);
  const limit = reach * (2 - Math.PI * 0.155);
  const dt = 1 / 240;
  let tick = 0,
    travel = 0,
    velocity = 0;
  return (seconds: number) => {
    const target = Math.round((Math.min(seconds, touchdown) - 1.48) / dt);
    while (tick < target) {
      const t = 1.48 + ++tick * dt;
      const { left, up } = jump(t, w, h);
      const dx = w - seat + left - 13 * size,
        dy = h - up - 54 * size;
      const preload = Math.min(1, (t - 1.48) / (takeoff - 1.48));
      const slack =
        (1 - preload * preload) * ((w - seat) * nx + h * ny) + size * 32;
      const extension = dx * nx + dy * ny - travel - slack;
      const tension = t < release ? Math.max(0, extension) * 220 : 0;
      const stiffness = t < release ? 62 : 120;
      velocity += (tension - stiffness * travel - 12 * velocity) * dt;
      travel += velocity * dt;
      if (travel < 0) {
        travel = 0;
        velocity *= -0.23;
      }
      if (travel > limit) {
        travel = limit;
        velocity = Math.min(0, velocity);
      }
    }
    return seconds >= touchdown ? 0 : travel / limit;
  };
}
