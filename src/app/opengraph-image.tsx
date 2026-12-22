import { ImageResponse } from "next/og";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

export const alt = "asius — Bobby, Full-Stack AI Engineer";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

function loadFont(name: string) {
  return fs.readFileSync(path.join(process.cwd(), "src/app/og-fonts", name));
}

export default async function Image() {
  const bgPng = await sharp(path.join(process.cwd(), "public/lake-night.webp"))
    .resize(1890, 630, { fit: "fill" })
    .extract({ left: 607, top: 0, width: 1200, height: 630 })
    .png()
    .toBuffer();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          backgroundColor: "#0a1624",
          fontFamily: "Outfit",
        }}
      >
        <img
          alt=""
          src={"data:image/png;base64," + bgPng.toString("base64")}
          width={1200}
          height={630}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            backgroundImage:
              "radial-gradient(circle at 50% 50%, rgba(6, 12, 22, 0.28) 0%, rgba(6, 12, 22, 0.08) 55%, rgba(4, 9, 16, 0.28) 100%)",
            display: "flex",
          }}
        />

        <span
          style={{
            position: "relative",
            fontSize: 108,
            fontWeight: 600,
            letterSpacing: "-0.064em",
            color: "rgba(245, 245, 247, 0.88)",
            textShadow: "0 4px 28px rgba(4, 10, 20, 0.55)",
          }}
        >
          asius.
        </span>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Outfit",
          data: loadFont("Outfit-SemiBold.ttf"),
          weight: 600,
          style: "normal",
        },
      ],
    },
  );
}
