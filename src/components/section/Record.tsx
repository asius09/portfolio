import { Detail } from "./Detail";
import { education } from "@/data/education";
import { experience } from "@/data/experience";
import styles from "./Record.module.css";

const month = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function Period({ date }: { date?: string }) {
  if (!date || date === "Present") return <>Present</>;
  return <time dateTime={date}>{month.format(new Date(date))}</time>;
}

function Layers() {
  return (
    <svg className={styles.layers} viewBox="0 0 230 162" aria-hidden="true">
      <defs>
        <radialGradient id="sheet-shadow" cx=".42" cy=".38" r=".58">
          <stop stopColor="currentColor" stopOpacity=".25" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      {[74, 37, 0].map((y) => (
        <g data-layer={y} key={y}>
          <g transform={`translate(0 ${y})`}>
            <path
              d="M2 50 115 1 228 36 115 86Z"
              fill="var(--paper)"
              fillOpacity=".73"
              stroke="currentColor"
              strokeOpacity=".32"
              strokeWidth=".52"
            />
            {y === 0 ? (
              Array.from({ length: 25 }, (_, i) => {
                const row = Math.floor(i / 5),
                  col = i % 5;
                return (
                  <circle
                    key={i}
                    cx={115 + 19 * (col - row)}
                    cy={14 + 6 * col + 8.5 * row}
                    r=".62"
                    fill="currentColor"
                    opacity=".78"
                  />
                );
              })
            ) : (
              <path d="M2 50 115 1 228 36 115 86Z" fill="url(#sheet-shadow)" />
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}

export function CareerRecord() {
  return (
    <section
      className="band"
      id="experience-section"
      aria-labelledby="experience-heading"
    >
      <h2 className="index" id="experience-heading">
        Experience
      </h2>
      <div className={styles.record}>
        <div data-typeset className={styles.timeline}>
          {experience.map(
            ({ companyName, companyDisplay, positions, techBadges }) =>
              positions.map(
                ({
                  start,
                  end,
                  role,
                  summary,
                  employmentType,
                  bulletPoints,
                }) => (
                  <div className={styles.job} key={companyName + start}>
                    <Detail
                      id={`role-${start}`}
                      title={companyName}
                      trigger={
                        <>
                          <span className={styles.date}>
                            <Period date={start} /> — <Period date={end} />
                          </span>
                          <span>
                            <span className={styles.role}>{companyName}</span>
                            {role} · {employmentType}
                            {summary && (
                              <span className={styles.scope}>{summary}</span>
                            )}
                          </span>
                        </>
                      }
                    >
                      <div className={styles.notes}>
                        <ul>
                          {bulletPoints.map(({ content }) => (
                            <li key={content}>
                              {content.replace(/^\*\*.*?\*\*\s*/, "")}
                            </li>
                          ))}
                        </ul>
                        <p>{techBadges?.join(", ")}</p>
                        <a href={companyDisplay.websiteUrl}>
                          Visit {companyName} <span aria-hidden>↗</span>
                        </a>
                      </div>
                    </Detail>
                  </div>
                ),
              ),
          )}
          <div id="education-section" className={styles.job}>
            <Detail
              id="education-notes"
              title="Education"
              trigger={
                <>
                  <span className={styles.date}>Education</span>
                  <span>
                    <span className={styles.role}>IGNOU</span>
                    Computer Applications · Final year
                  </span>
                </>
              }
            >
              <div className={styles.notes}>
                {education.map(({ institution, qualification, details }) => (
                  <p key={institution}>
                    {institution}
                    <br />
                    {qualification} · {details}
                  </p>
                ))}
              </div>
            </Detail>
          </div>
        </div>
        <Layers />
      </div>
    </section>
  );
}
