import { parseGithubCalendar } from "@/lib/githubCalendar";
import { NextResponse } from "next/server";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN!;
const USERNAME = "asius09";

const graphqlQuery = `
  query($userName:String!) {
    user(login: $userName) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
    }
  }
`;

export async function GET() {
  try {
    if (GITHUB_TOKEN) {
      try {
        const gqlRes = await fetch("https://api.github.com/graphql", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${GITHUB_TOKEN}`,
            "Content-Type": "application/json",
            "User-Agent": "NextJS-Portfolio",
          },
          body: JSON.stringify({
            query: graphqlQuery,
            variables: { userName: USERNAME },
          }),
          next: { revalidate: 3600 },
        });

        if (gqlRes.ok) {
          const { data } = await gqlRes.json();
          if (
            data?.user?.contributionsCollection?.contributionCalendar?.weeks
              ?.length
          ) {
            const calendar =
              data.user.contributionsCollection.contributionCalendar;
            interface GQLDay {
              date: string;
              contributionCount: number;
            }
            interface GQLWeek {
              contributionDays: GQLDay[];
            }

            // Flatten the weeks/days into a single contributions array
            const contributions = calendar.weeks.flatMap((w: GQLWeek) =>
              w.contributionDays.map((d: GQLDay) => ({
                date: d.date,
                count: d.contributionCount,
              })),
            );
            return NextResponse.json({
              contributions,
              totalContributions: calendar.totalContributions,
              source: "graphql",
            });
          }
        }
      } catch (gqlError) {
        console.error(
          "GraphQL Fetch Failed, falling back to scraping:",
          gqlError,
        );
      }
    }

    const scrapeRes = await fetch(
      `https://github.com/users/${USERNAME}/contributions`,
      {
        next: { revalidate: 3600 },
        headers: { "User-Agent": "NextJS-Portfolio" },
      },
    );

    if (!scrapeRes.ok) throw new Error("Failed to fetch from GitHub");

    const contributions = parseGithubCalendar(await scrapeRes.text());
    return NextResponse.json({
      contributions,
      totalContributions: contributions.reduce((acc, c) => acc + c.count, 0),
      source: "scraping",
    });
  } catch (error) {
    console.error("All GitHub Fetch Strategies Failed:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
