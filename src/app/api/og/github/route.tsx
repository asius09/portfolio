import { fetchGithubOgSummary } from "@/lib/githubStats";
import { renderGithubOgImage } from "@/lib/og";

export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET() {
  const summary = await fetchGithubOgSummary();
  return renderGithubOgImage(summary);
}
