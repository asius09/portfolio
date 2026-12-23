import { education } from "@/data/education";
import { experience } from "@/data/experience";
import { RecordTimeline, type CompanyRecordItem } from "./RecordTimeline";
import styles from "./Record.module.css";

const month = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatPeriod(date?: string) {
  if (!date || date === "Present") return "Present";
  return month.format(new Date(date));
}

function formatTenure(start: string, end?: string) {
  const from = new Date(start);
  const until = end && end !== "Present" ? new Date(end) : new Date();
  const months =
    (until.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    until.getUTCMonth() -
    from.getUTCMonth() -
    Number(until.getUTCDate() < from.getUTCDate());
  const years = Math.floor(months / 12),
    rest = months % 12;
  return months < 2
    ? Math.round((until.getTime() - from.getTime()) / 604800000) + " weeks"
    : [years && years + " yr", rest && rest + " mo"].filter(Boolean).join(" ");
}

const SITE_PREVIEWS: Record<string, string> = {
  Babysteps: "/babysteps-site.webp",
  "Only2U Fashion": "/o2u-project.webp",
};

export function CareerRecord() {
  const companies: CompanyRecordItem[] = experience.flatMap(
    ({ companyName, companyDisplay, positions }) =>
      positions.map(({ start, end, role, employmentType, summary }) => ({
        id: companyName + start,
        companyName,
        websiteUrl: companyDisplay.websiteUrl,
        domain: companyDisplay.websiteUrl?.replace(/^https?:\/\/(www\.)?/, ""),
        logoUrl: companyDisplay.logoUrl,
        siteShot: SITE_PREVIEWS[companyName],
        role,
        employmentType,
        tenure: formatTenure(start, end),
        start,
        startLabel: formatPeriod(start),
        end,
        endLabel: formatPeriod(end),
        summary,
      })),
  );

  return (
    <section
      className="band"
      id="experience-section"
      aria-labelledby="experience-heading"
    >
      <h2 className="index" id="experience-heading">
        Where I’ve worked
      </h2>
      <div className={styles.record}>
        <RecordTimeline
          companies={companies}
          education={{
            qualification: education[0].qualification.replace(
              /\s*\(BCA\)$/,
              "",
            ),
          }}
        />
      </div>
    </section>
  );
}
