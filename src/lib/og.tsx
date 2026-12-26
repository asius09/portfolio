import { ImageResponse } from "next/og";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import type { GithubOgSummary } from "@/lib/githubStats";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

export interface OgImageOptions {
  title?: string;
  subtitle?: string;
  slugPath?: string;
}

function loadFont(name: string) {
  return fs.readFileSync(path.join(process.cwd(), "src/app/og-fonts", name));
}

let cachedBgDataUrl: string | null = null;

async function getBackgroundDataUrl(): Promise<string> {
  if (cachedBgDataUrl) return cachedBgDataUrl;
  const bgPng = await sharp(path.join(process.cwd(), "public/lake-night.webp"))
    .resize(1890, 630, { fit: "fill" })
    .extract({ left: 607, top: 0, width: 1200, height: 630 })
    .png()
    .toBuffer();
  cachedBgDataUrl = "data:image/png;base64," + bgPng.toString("base64");
  return cachedBgDataUrl;
}

function titleFontSize(text: string): number {
  if (text.length <= 16) return 88;
  if (text.length <= 28) return 70;
  if (text.length <= 44) return 56;
  return 46;
}

export async function renderOgImage(
  options: OgImageOptions = {},
): Promise<ImageResponse> {
  const bgSrc = await getBackgroundDataUrl();
  const title = options.title?.trim();
  const subtitle = options.subtitle?.trim();
  const slugPath = options.slugPath?.trim();
  const isDynamic = Boolean(title || slugPath);

  const fonts: NonNullable<
    ConstructorParameters<typeof ImageResponse>[1]
  >["fonts"] = [
    {
      name: "Outfit",
      data: loadFont("Outfit-SemiBold.ttf"),
      weight: 600,
      style: "normal",
    },
  ];

  if (isDynamic) {
    fonts.push({
      name: "IBM Plex Mono",
      data: loadFont("ibm-plex-mono-500.ttf"),
      weight: 500,
      style: "normal",
    });
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: isDynamic ? "flex-start" : "center",
        justifyContent: isDynamic ? "space-between" : "center",
        padding: isDynamic ? "64px 72px" : 0,
        position: "relative",
        backgroundColor: "#0a1624",
        fontFamily: "Outfit",
      }}
    >
      <img
        alt=""
        src={bgSrc}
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
          backgroundImage: isDynamic
            ? "linear-gradient(180deg, rgba(6, 12, 22, 0.45) 0%, rgba(6, 12, 22, 0.34) 55%, rgba(4, 9, 16, 0.62) 100%)"
            : "radial-gradient(circle at 50% 50%, rgba(6, 12, 22, 0.28) 0%, rgba(6, 12, 22, 0.08) 55%, rgba(4, 9, 16, 0.28) 100%)",
          display: "flex",
        }}
      />

      {isDynamic ? (
        <>
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: "IBM Plex Mono",
              fontSize: 22,
              fontWeight: 500,
              color: "rgba(245, 245, 247, 0.78)",
              backgroundColor: "rgba(10, 22, 36, 0.55)",
              border: "1px solid rgba(245, 245, 247, 0.16)",
              borderRadius: 999,
              padding: "8px 20px",
            }}
          >
            <span>{`asius.in${slugPath ? (slugPath.startsWith("/") ? slugPath : `/${slugPath}`) : ""}`}</span>
          </div>

          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              maxWidth: 1020,
            }}
          >
            <span
              style={{
                fontSize: titleFontSize(title || "asius."),
                fontWeight: 600,
                lineHeight: 1.05,
                letterSpacing: "-0.045em",
                color: "rgba(245, 245, 247, 0.95)",
                textShadow: "0 4px 28px rgba(4, 10, 20, 0.6)",
              }}
            >
              {title || "asius."}
            </span>
            {subtitle ? (
              <span
                style={{
                  fontSize: 30,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  letterSpacing: "-0.02em",
                  color: "rgba(245, 245, 247, 0.72)",
                  textShadow: "0 2px 16px rgba(4, 10, 20, 0.55)",
                }}
              >
                {subtitle}
              </span>
            ) : null}
          </div>

          <div
            style={{
              position: "relative",
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                fontFamily: "IBM Plex Mono",
                fontSize: 20,
                fontWeight: 500,
                color: "rgba(245, 245, 247, 0.6)",
              }}
            >
              Bobby — Full-Stack AI Engineer
            </span>
            <span
              style={{
                fontSize: 40,
                fontWeight: 600,
                letterSpacing: "-0.064em",
                color: "rgba(245, 245, 247, 0.88)",
                textShadow: "0 4px 20px rgba(4, 10, 20, 0.55)",
              }}
            >
              asius.
            </span>
          </div>
        </>
      ) : (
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
      )}
    </div>,
    {
      ...OG_SIZE,
      fonts,
    },
  );
}

function contributionColor(count: number, maxCount: number): string {
  if (count <= 0) return "rgba(245, 245, 247, 0.1)";
  const ratio = count / Math.max(1, maxCount);
  if (ratio <= 0.25) return "#0e4429";
  if (ratio <= 0.5) return "#006d32";
  if (ratio <= 0.75) return "#26a641";
  return "#39d353";
}

export async function renderGithubOgImage(
  summary: GithubOgSummary,
): Promise<ImageResponse> {
  const bgSrc = await getBackgroundDataUrl();
  const maxCount = summary.contributions.reduce(
    (max, day) => (day.count > max ? day.count : max),
    1,
  );
  const formattedTotal = summary.totalContributions.toLocaleString("en-US");
  const metaParts = [`${summary.activeDays} active days`];
  if (summary.publicRepos !== null) {
    metaParts.push(`${summary.publicRepos} public repos`);
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 68px",
        position: "relative",
        backgroundColor: "#0a1624",
        fontFamily: "Outfit",
      }}
    >
      <img
        alt=""
        src={bgSrc}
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
            "linear-gradient(180deg, rgba(6, 12, 22, 0.52) 0%, rgba(6, 12, 22, 0.44) 55%, rgba(4, 9, 16, 0.74) 100%)",
          display: "flex",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontFamily: "IBM Plex Mono",
            fontSize: 22,
            fontWeight: 500,
            color: "rgba(245, 245, 247, 0.85)",
            backgroundColor: "rgba(10, 22, 36, 0.62)",
            border: "1px solid rgba(245, 245, 247, 0.18)",
            borderRadius: 999,
            padding: "8px 20px",
          }}
        >
          <span>{`github.com/${summary.username}`}</span>
        </div>

        <span
          style={{
            fontSize: 38,
            fontWeight: 600,
            letterSpacing: "-0.064em",
            color: "rgba(245, 245, 247, 0.9)",
            textShadow: "0 4px 20px rgba(4, 10, 20, 0.55)",
          }}
        >
          asius.
        </span>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <span
          style={{
            fontSize: 74,
            fontWeight: 600,
            lineHeight: 1.02,
            letterSpacing: "-0.048em",
            color: "rgba(245, 245, 247, 0.96)",
            textShadow: "0 4px 28px rgba(4, 10, 20, 0.65)",
          }}
        >
          {`${formattedTotal} contributions`}
        </span>
        <span
          style={{
            fontFamily: "IBM Plex Mono",
            fontSize: 22,
            fontWeight: 500,
            color: "rgba(245, 245, 247, 0.72)",
          }}
        >
          {`last 12 months · ${metaParts.join(" · ")}`}
        </span>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          gap: 4,
          padding: "16px 18px",
          borderRadius: 16,
          backgroundColor: "rgba(8, 16, 28, 0.68)",
          border: "1px solid rgba(245, 245, 247, 0.14)",
        }}
      >
        {summary.weeks.map((week, wIdx) => (
          <div
            key={wIdx}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            {week.map((day, dIdx) => (
              <div
                key={dIdx}
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: 3,
                  backgroundColor: contributionColor(day.count, maxCount),
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        {
          name: "Outfit",
          data: loadFont("Outfit-SemiBold.ttf"),
          weight: 600,
          style: "normal",
        },
        {
          name: "IBM Plex Mono",
          data: loadFont("ibm-plex-mono-500.ttf"),
          weight: 500,
          style: "normal",
        },
      ],
    },
  );
}
