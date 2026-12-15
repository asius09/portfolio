import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

export const alt = "Bobby (asius) — Full-Stack AI Engineer";

function loadFont(name: string) {
  return fs.readFileSync(path.join(process.cwd(), "src/app/og-fonts", name));
}

export default async function Image() {
  const zain = loadFont("zain-700.ttf");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a0a",
          color: "#ffffff",
          fontFamily: "Zain",
          fontSize: 320,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineHeight: 0.8,
        }}
      >
        asius
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Zain", data: zain, weight: 700, style: "normal" }],
    },
  );
}
