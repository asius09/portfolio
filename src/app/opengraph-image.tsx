import { OG_SIZE, renderOgImage } from "@/lib/og";

export const runtime = "nodejs";

export const alt = "asius — Bobby, Full-Stack AI Engineer";

export const size = OG_SIZE;

export const contentType = "image/png";

export default async function Image() {
  return renderOgImage();
}
