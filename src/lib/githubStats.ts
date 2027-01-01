import { parseGithubCalendar } from "@/lib/githubCalendar";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
export const GITHUB_USERNAME = "asius09";

export interface ContributionDay {
  date: string;
  count: number;
}

export interface GithubContributionsResult {
  contributions: ContributionDay[];
  totalContributions: number;
  source: "graphql" | "scraping" | "fallback";
}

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

export async function fetchGithubContributions(): Promise<GithubContributionsResult> {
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
          variables: { userName: GITHUB_USERNAME },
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

          const contributions = calendar.weeks.flatMap((w: GQLWeek) =>
            w.contributionDays.map((d: GQLDay) => ({
              date: d.date,
              count: d.contributionCount,
            })),
          );
          return {
            contributions,
            totalContributions: calendar.totalContributions,
            source: "graphql",
          };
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
    `https://github.com/users/${GITHUB_USERNAME}/contributions`,
    {
      next: { revalidate: 3600 },
      headers: { "User-Agent": "NextJS-Portfolio" },
    },
  );

  if (!scrapeRes.ok) throw new Error("Failed to fetch from GitHub");

  const contributions = parseGithubCalendar(await scrapeRes.text());
  return {
    contributions,
    totalContributions: contributions.reduce((acc, c) => acc + c.count, 0),
    source: "scraping",
  };
}
