import { fetchGithubOgSummary } from "@/lib/githubStats";
import { OG_SIZE, renderGithubOgImage } from "@/lib/og";

export const runtime = "nodejs";
export const revalidate = 3600;

export const alt = "GitHub contributions for asius09";

export const size = OG_SIZE;

export const contentType = "image/png";

export default async function Image() {
  const summary = await fetchGithubOgSummary();
  return renderGithubOgImage(summary);
}
