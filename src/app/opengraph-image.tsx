import { ImageResponse } from "next/og";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

export const alt = "Bobby (asius) — Full-Stack AI Engineer";

function loadFont(name: string) {
  return fs.readFileSync(path.join(process.cwd(), "src/app/og-fonts", name));
}

export default async function Image() {
  const png = await sharp(path.join(process.cwd(), "public/surface.webp"))
    .resize(540)
    .png()
    .toBuffer();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f9f9f5",
          color: "#171815",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 64,
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 90,
            lineHeight: 1,
            letterSpacing: "-0.075em",
          }}
        >
          <span
            style={{ fontSize: 25, letterSpacing: "-0.02em", marginBottom: 40 }}
          >
            Bobby · Full-stack AI engineer
          </span>
          <span>Building</span>
          <span style={{ color: "#171815" }}>useful things.</span>
        </div>
        {/* next/og embeds the local artwork directly in the generated PNG. */}
        <img
          alt=""
          src={"data:image/png;base64," + png.toString("base64")}
          width="438"
          height="284"
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Inter",
          data: loadFont("Inter-Bold.woff"),
          weight: 700,
          style: "normal",
        },
      ],
    },
  );
}
