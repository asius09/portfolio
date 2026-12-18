import { Detail } from "./Detail";
import Image from "next/image";
import { projects } from "@/data/project";
import { WorkControls } from "./WorkControls";
import styles from "./Work.module.css";

const annotations: Record<
  string,
  { id: string; subtitle: string; copy: string; alt: string }
> = {
  BabySteps: {
    id: "babysteps",
    subtitle:
      "A place for parents to book appointments and chat with specialists.",
    copy: "Parents need to know their appointment is booked, even if a payment retries. I built the Razorpay flow to prevent double bookings and shipped the iOS and Android apps.",
    alt: "BabySteps homepage with resources by parenting stage",
  },
  "StyleSnap AI": {
    id: "stylesnap",
    subtitle:
      "An AI photo editor that turns a phone upload into a styled image.",
    copy: "I connected a mobile photo uploader to an AI styling API so people can preview a photo, pick a style and generate a new image.",
    alt: "StyleSnap AI photo upload area and style generation instructions",
  },
  "Resume Zero": {
    id: "resume-zero",
    subtitle: "A local résumé editor with live previews and PDF export.",
    copy: "I built a résumé editor that keeps YAML and form fields in sync. Write in either view, check the layout as you type and export a PDF.",
    alt: "Resume Zero form alongside the live résumé preview",
  },
};

export function Work() {
  const items = projects.map((project) => {
    const title = project.name.split(":")[0];
    const note = annotations[title];
    return {
      project,
      title,
      note,
      id: note?.id ?? title.toLowerCase().replaceAll(" ", "-"),
    };
  });
  return (
    <section
      id="project-section"
      className="band"
      aria-labelledby="projects-heading"
      tabIndex={-1}
    >
      <h2 className="index" id="projects-heading">
        Selected work
      </h2>
      <WorkControls items={items.map(({ title, id }) => ({ title, id }))}>
        {items.map(
          ({
            project: { image, live, github, features, stacks, description },
            title,
            note,
            id,
          }) => (
            <article key={id} className={styles.project} aria-label={title}>
              <label data-mask className={styles.visual}>
                <input
                  type="checkbox"
                  className="sr-only"
                  aria-label={`Show original ${title} screenshot`}
                />
                <Image
                  src={image}
                  loading="eager"
                  fetchPriority={id === "babysteps" ? "auto" : "low"}
                  width={1024}
                  height={576}
                  alt={note?.alt ?? title}
                  sizes="(max-width: 700px) 90vw, (max-width: 1720px) 41vw, 700px"
                />
              </label>
              <div data-typeset className={styles.notes}>
                <h3>{title}</h3>
                <p>{note?.subtitle ?? description}</p>
                <div className={styles.actions}>
                  <a
                    href={live}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View project – ${title}`}
                  >
                    View project <span aria-hidden>↗</span>
                  </a>
                  <Detail
                    id={id + "-notes"}
                    title={title}
                    trigger={
                      <>
                        Build notes<span className="sr-only"> for {title}</span>
                      </>
                    }
                  >
                    <p>{note?.copy ?? description}</p>
                    {github && (
                      <a href={github} target="_blank" rel="noreferrer">
                        GitHub <span aria-hidden>↗</span>
                      </a>
                    )}
                    <ul>
                      {features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <p>{stacks.map(({ label }) => label).join(" · ")}</p>
                  </Detail>
                </div>
              </div>
            </article>
          ),
        )}
      </WorkControls>
    </section>
  );
}
