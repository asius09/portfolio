import { fetchGithubContributions } from "@/lib/githubStats";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const data = await fetchGithubContributions();
    return NextResponse.json(data);
  } catch (error) {
    console.error("All GitHub Fetch Strategies Failed:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
