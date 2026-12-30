import { CONTACT_EMAIL } from "@/data/contact";
import { education } from "@/data/education";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { socials } from "@/data/social";
import { otherRepos, selectedWork } from "@/data/workIndex";

export const dynamic = "force-static";

const SITE_URL = "https://www.asius.in";

export function GET() {
  const workLines = selectedWork.map(
    (item) =>
      `- [${item.title}](${item.link}): ${item.category} — ${item.summary} (${item.stack}) | [GitHub](https://github.com/asius09/${item.repo})`,
  );

  const repoLines = otherRepos.map(
    ([name, repo]) => `- [${name}](https://github.com/asius09/${repo})`,
  );

  const experienceLines = experience.map((company) => {
    const pos = company.positions[0];
    const url = company.companyDisplay.websiteUrl ?? SITE_URL;
    return `- [${company.companyName}](${url}): ${pos.role}, ${pos.employmentType} (${pos.start} – ${pos.end ?? "Present"}) — ${pos.summary ?? ""}`;
  });

  const educationLines = education.map(
    (edu) => `- ${edu.qualification}, ${edu.institution} (${edu.details})`,
  );

  const socialLines = socials.map(
    (s) => `- [${s.title === "Twitter" ? "X" : s.title}](${s.href})`,
  );

  const body = [
    `# ${profile.name} (asius) — ${profile.role}`,
    "",
    `> I build and ship web, mobile, and AI products — from real-time chat at BabySteps to search and workflow tools.`,
    "",
    `Location: ${profile.location} (${profile.availability} — full-time roles, remote or with relocation)`,
    `- [Website](${SITE_URL})`,
    `- [Resume](${SITE_URL}/resume)`,
    `- [Resume PDF](${SITE_URL}${profile.resumePdf})`,
    "",
    "## Selected Work",
    ...workLines,
    "",
    "## Other Repositories",
    ...repoLines,
    "",
    "## Experience",
    ...experienceLines,
    "",
    "## Education",
    ...educationLines,
    "",
    "## Contact",
    `- [Email](mailto:${CONTACT_EMAIL}) (${CONTACT_EMAIL})`,
    ...socialLines,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
