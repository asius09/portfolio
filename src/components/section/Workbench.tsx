import { BenchArtwork } from "./BenchArtwork";
import { stackGroups } from "@/data/techStack";
import { BenchControls } from "./BenchControls";
import styles from "./Workbench.module.css";

const tools = stackGroups.flatMap((group) => group.items);
const services = new Set(["nextjs", "vercel", "supabase"]);
const keysFor = (name: string) =>
  stackGroups
    .find((group) => group.title === name)!
    .items.map((item) => item.key);
const capabilities = [
  {
    title: "Interface",
    keys: [...keysFor("Frontend & Mobile"), "nextjs"],
    purpose: "Upload a photo, preview it and choose a style.",
  },
  {
    title: "Systems",
    keys: [...keysFor("Backend & Cloud"), "supabase", "vercel"],
    purpose: "Send the photo and selected style to the styling API.",
  },
  {
    title: "Intelligence",
    keys: keysFor("AI & Workflows").filter((key) => !services.has(key)),
    purpose: "The model returns a styled version of the photo.",
  },
];

export function Workbench() {
  return (
    <section
      className="band chapter"
      id="stack-section"
      aria-labelledby="stack-heading"
    >
      <div className="index">Toolkit</div>
      <div className="body">
        <header className={styles.header}>
          <h2 id="stack-heading">
            Different tools. <br />
            One connected system.
          </h2>
          <p className="lead">
            From the first interaction to the infrastructure behind it.
          </p>
        </header>
        <div className={styles.bench}>
          {capabilities.map(({ title, keys, purpose }, index) => (
            <BenchControls
              key={title}
              title={title}
              index={index}
              purpose={purpose}
              tools={
                <ul
                  key={title}
                  aria-label={
                    title === "Intelligence"
                      ? "AI development tools"
                      : title + " tools"
                  }
                >
                  {keys.map((key) => {
                    const {
                      label,
                      icon: Mark,
                      className,
                    } = tools.find((tool) => tool.key === key)!;
                    return (
                      <li key={key}>
                        <span aria-hidden="true" className={className}>
                          <Mark />
                        </span>
                        {label}
                      </li>
                    );
                  })}
                </ul>
              }
            >
              <BenchArtwork index={index} />
            </BenchControls>
          ))}
        </div>
      </div>
    </section>
  );
}
