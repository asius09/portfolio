// Coordinates match the seated pose and dock in Footer.module.css.
export function fishing(
  ctx: CanvasRenderingContext2D,
  ripple: (x: number, y: number, t: number) => void,
) {
  let bite = -Infinity,
    next = 0,
    depth = 0.87,
    spot: number | undefined;
  let floatX = 0;
  function cast(x?: number, y = 0.87, press = false) {
    const now = performance.now();
    if (!press && now - bite < 1500 && (spot === undefined || x !== undefined))
      return;
    bite = now;
    next = now + 8500 + Math.random() * 7000;
    spot = x;
    depth = y;
  }
  function draw(
    w: number,
    h: number,
    dark: boolean,
    now: number,
    still: boolean,
    angler: HTMLElement,
  ) {
    if (!next) next = now + 4300;
    if (!still && now >= next) cast(0.4 + Math.random() * 0.26);
    const size = Math.min(76, Math.max(52, h * 0.19)),
      seat = w * 0.245,
      base = h * 0.912;
    // A free jump elsewhere on the lake should never tug the line.
    const t = still ? -1 : (now - bite) / 1000;
    const hooked = spot === undefined && t >= 0 && t < 1.65;
    const dip = hooked ? Math.sin(Math.PI * Math.min(1, t / 0.4)) ** 2 : 0;
    const release = Math.max(0, t - 0.29);
    const recoil = hooked ? Math.sin(release * 10) * Math.exp(-release * 4) : 0;
    const breath = still ? 0 : Math.sin(now * 0.0018);
    const lean = breath * 0.45 - 3.2 * dip + 6 * recoil;
    angler.style.setProperty("--lean", lean.toFixed(2) + "deg");
    // Handle tip at (219, 187) in the 256 × 360 sprite, skewed about 94% height.
    const hand =
      seat + size * (0.253 - 0.421 * Math.tan((lean * Math.PI) / 180));
    const grip = base - 0.5 - size * 0.481;
    const reach = Math.min(w * 0.24, size * 2.14);
    floatX = seat + size * 0.25 + reach;
    const floatY =
      h * 0.895 + (still ? 0 : Math.sin(now * 0.003) * 1.2 + dip * 5);
    const tipY =
      grip - size * (0.83 - 0.35 * dip + 0.42 * recoil + breath * 0.012);
    const tipX =
      hand +
      Math.sqrt(
        Math.max(0, reach ** 2 + (0.83 * size) ** 2 - (tipY - grip) ** 2),
      ) -
      size * 0.14 * dip;
    const anglerOpacity = parseFloat(
      angler.style.opacity || getComputedStyle(angler).opacity || "1",
    );
    ctx.save();
    // Extend the pier to the frame edge when the left bank is cropped out.
    const start = Math.max(0, w * 0.122 - Math.max(0, 3 * h - w) * 0.758);
    ctx.fillStyle = dark ? "#080d0c" : "#49362b";
    for (const x of [seat, seat + size * 0.54])
      ctx.fillRect(x, base, 4, h * 0.077);
    ctx.fillRect(start, base, seat - start + size * 0.72, 6);
    ctx.fillStyle = dark ? "#78807a" : "#bd976d";
    ctx.fillRect(start, base, seat - start + size * 0.72, 1.5);
    ctx.fillStyle = "#0005";
    for (let x = seat + size * 0.72 - 10; x > start; x -= 10)
      ctx.fillRect(x, base, 0.8, 5);
    if (anglerOpacity <= 0.02) {
      ctx.restore();
      return;
    }
    ctx.globalAlpha = anglerOpacity;
    ctx.fillStyle = "#0004";
    ctx.beginPath();
    ctx.ellipse(seat, base + 1, size * 0.41, 2.8, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = dark ? "#a7a995" : "#514731";
    ctx.lineWidth = 1.28;
    ctx.beginPath();
    ctx.moveTo(hand - 2, grip + 2);
    ctx.quadraticCurveTo(
      hand + reach * 0.43,
      tipY - size * (0.015 + dip * 0.43),
      tipX,
      tipY,
    );
    ctx.stroke();
    ctx.globalAlpha = 0.53 * anglerOpacity;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(
      floatX + 3 * (1 - dip),
      tipY + size * 0.43,
      floatX,
      floatY,
    );
    ctx.stroke();
    ctx.globalAlpha = anglerOpacity;
    ctx.fillStyle = "#c84c38";
    ctx.beginPath();
    ctx.ellipse(floatX, floatY, 2.6, 4, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillRect(floatX - 2.6, floatY, 5.2, 1.9);
    if (hooked && t < 0.32) ripple(floatX, floatY, bite);
    const p = (t - 0.32) / 0.72;
    if (p >= 0 && p <= 1.48) {
      const x = spot === undefined ? floatX : w * spot;
      const distance = (x > w / 2 ? -1 : 1) * Math.min(w * 0.14, 78),
        height = Math.min(48, h * 0.135),
        water = h * (spot === undefined ? 0.895 : depth);
      const start = x;
      ripple(start, water, bite + 320);
      if (p >= 1) {
        ripple(start + distance, water, bite + 1040);
        const age = (p - 1) / 0.48;
        ctx.fillStyle = dark ? "#d9e8df" : "#fff";
        ctx.globalAlpha = 1 - age;
        for (let i = -4; i <= 4; i++) {
          const rise = 4 * age * (1 - age) * (9 + 7 * Math.cos(i * 4));
          ctx.beginPath();
          ctx.arc(start + distance + i * age * 5, water - rise, 1, 0, 7);
          ctx.fill();
        }
        ctx.restore();
        return;
      }
      ctx.translate(start + p * distance, water - 4 * height * p * (1 - p));
      ctx.rotate(Math.atan2(4 * height * (2 * p - 1), distance));
      ctx.fillStyle = dark ? "#9eb8b0" : "#355c53";
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 3.6, 0, 0, 7);
      ctx.moveTo(-6, 0);
      ctx.lineTo(-13, -4);
      ctx.lineTo(-12, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#dee8dc";
      ctx.beginPath();
      ctx.ellipse(1, 1.6, 7, 1.25, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#101918";
      ctx.fillRect(5, -1.6, 1.5, 1.5);
    }
    ctx.restore();
  }
  return {
    draw,
    cast,
    tapWater(x: number, y: number, press: boolean) {
      cast(x, y, press);
    },
  };
}
