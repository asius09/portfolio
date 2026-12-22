import { stackGroups } from "@/data/techStack";
import { StackLens } from "./StackLens";
import styles from "./Workbench.module.css";

// Arrange related marks across rows so the color weight stays balanced.
const rows = [
  [
    ["react", "#15232c", "#60dafb"],
    ["claude", "#da7656", "#fff"],
    ["expo", "#f4f4f6", "#121217"],
    ["nodejs", "#396a39", "#fff"],
    ["typescript", "#3178c6", "#fff"],
    ["t3code", "#111113", "#f5f5f5"],
    ["postgres", "#ebf3fc", "#336791"],
    ["python", "#365d83", "#ffdc60"],
    ["git", "#f35436", "#fff"],
    ["vercel", "#141416", "#fff"],
    ["payload", "#f6f4ed", "#171717"],
    ["vitest", "#242726", "#add957"],
  ],
  [
    ["javascript", "#f7df4a", "#191910"],
    ["nextjs", "#141416", "#fff"],
    ["supabase", "#172820", "#47d99e"],
    ["Antigravity", "#fff", "#191919"],
    ["html", "#e6532c", "#fff"],
    ["reactnative", "#d6f5ff", "#126381"],
    ["opencode", "#e6e6e8", "#29292b"],
    ["mongodb", "#11382e", "#5ee28c"],
    ["cursor", "#141416", "#f5f5f5"],
    ["shopify", "#f2f7e6", "#65902c"],
    ["cpp", "#345f9d", "#fff"],
    ["npm", "#ca3535", "#fff"],
    ["github", "#18181b", "#fff"],
  ],
  [
    ["framer", "#fa58ad", "#1c1022"],
    ["awsec2", "#252931", "#ffad37"],
    ["tailwind", "#def6fa", "#078ba1"],
    ["zed", "#131722", "#9eb6ff"],
    ["codex", "#fafafa", "#151515"],
    ["css", "#7046b7", "#fff"],
    ["expressjs", "#1b1b1c", "#fff"],
    ["threejs", "#efeff1", "#161618"],
    ["hono", "#fff2e6", "#eb580d"],
    ["c", "#35465d", "#c6d9f1"],
    ["nginx", "#00854a", "#fff"],
    ["yaml", "#fbf5f5", "#b52c39"],
    ["docker", "#186acd", "#fff"],
  ],
] as const;

const tools = new Map(
  stackGroups.flatMap(({ items }, group) =>
    items.map((item) => [item.key, { ...item, group }] as const),
  ),
);

export function Workbench() {
  return (
    <section
      className="band chapter"
      id="stack-section"
      aria-labelledby="stack-heading"
    >
      <div className="body">
        <header className={styles.header}>
          <h2 id="stack-heading">Tools I build with</h2>
        </header>
        <StackLens>
          {rows.map((tiles, index) => (
            <div key={index} className={styles.track}>
              {[0, 1, 2].map((copy) => (
                <ul
                  key={copy}
                  aria-hidden={copy !== 0}
                  aria-label={"Technology stack, row " + (index + 1)}
                >
                  {tiles.map(([key, background, color]) => {
                    const { icon: Icon, label, group } = tools.get(key)!;
                    return (
                      <li key={key} data-group={group} data-tool={key}>
                        <span
                          role="img"
                          aria-label={label}
                          style={{ background, color }}
                        >
                          <Icon aria-hidden="true" />
                        </span>
                        <span aria-hidden="true">{label}</span>
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          ))}
        </StackLens>
      </div>
    </section>
  );
}
