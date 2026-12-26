import type { NextRequest } from "next/server";
import { renderOgImage } from "@/lib/og";

export const runtime = "nodejs";

function sanitizeParam(
  value: string | null,
  maxLength: number,
): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim().slice(0, maxLength);
  return trimmed.length > 0 ? trimmed : undefined;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const title = sanitizeParam(searchParams.get("title"), 80);
  const subtitle = sanitizeParam(searchParams.get("subtitle"), 120);
  const slugPath = sanitizeParam(searchParams.get("path"), 64);

  return renderOgImage({ title, subtitle, slugPath });
}
