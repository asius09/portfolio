import { useRef, useState } from "react";
import { useInView } from "motion/react";
import {
  IconArrowUpRight,
  IconFileText,
  IconSearch,
} from "@tabler/icons-react";
import { searchPreview } from "@/lib/searchPreview";
import { sound } from "../../lib/sound";
import s from "./Brain.module.css";

const examples = [
  {
    question: "Who can give me repo access?",
    term: "access",
    topic: "Access",
    highlight: "team lead",
  },
  {
    question: "How do I get started?",
    term: "new hire",
    topic: "First day",
    highlight: "mentor",
  },
  {
    question: "What do I check before launch?",
    term: "release",
    topic: "Launch",
    highlight: "smoke tests",
  },
];

function Sketch({ topic }: { topic: string }) {
  return (
    <svg
      aria-hidden="true"
      className={s.sketch}
      data-topic={topic}
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {topic === "Access" ? (
        <>
          <path
            className={s.trail}
            d="M6 69 Q9 30 45 31 C74 32 53 3 35 15 C19 26 46 55 73 44"
          />
          <g className={s.object}>
            <path d="M58 54 C49 31 73 15 91 26 C115 41 96 73 70 65 L36 100 L20 99 L20 85 L29 85 L29 76 L39 76 L39 70 Z" />
            <path d="M77 36 C86 27 96 42 87 48 C79 54 71 43 77 36 Z M33 92 L63 62" />
            <path
              className={s.spark}
              d="M98 17 L104 8 M105 25 L115 21 M87 14 L87 7"
            />
          </g>
        </>
      ) : topic === "First day" ? (
        <>
          <path
            className={s.trail}
            d="M6 98 C46 112 60 77 37 77 C13 77 34 115 72 93 Q86 84 84 62"
          />
          <g className={s.object}>
            <path d="M17 45 L108 14 L80 83 L58 60 L41 71 L42 52 Z M42 52 L108 14 L54 56 L41 71 M54 56 L58 60" />
            <path
              className={s.spark}
              d="M12 22 L23 29 M29 13 L32 23 M9 36 L16 36"
            />
          </g>
        </>
      ) : (
        <>
          <path className={s.trail} d="M8 111 Q18 82 46 78" />
          <g className={s.object}>
            <path d="M36 56 Q58 18 102 14 Q104 51 63 80 Z M39 51 Q24 48 13 68 L39 60 M68 77 Q71 92 50 104 L58 76 M34 66 Q21 75 21 93 Q41 90 49 79" />
            <path d="M70 38 C79 30 90 42 81 50 C72 58 61 46 70 38 Z M44 67 L62 52" />
            <path
              className={s.spark}
              d="M32 16 V34 M23 25 H41 M96 72 V88 M88 80 H104 M57 7 V15 M53 11 H61"
            />
          </g>
        </>
      )}
    </svg>
  );
}

export function Brain() {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.5 });
  const [query, setQuery] = useState(examples[0].question);
  const [index, setIndex] = useState(0);
  const example = examples.find((item) => item.question === query);
  const term = example?.term ?? query.trim();
  const results = term ? searchPreview(term, "Hybrid", false) : [];
  const result = results[index];

  const highlight = example?.highlight ?? term;
  const start =
    result?.body.toLowerCase().indexOf(highlight.toLowerCase()) ?? -1;

  function search(value: string) {
    setQuery(value);
    setIndex(0);
  }

  return (
    <section
      ref={ref}
      data-seen={visible}
      className={s.brain}
      aria-label="Sample team search"
    >
      <label className={s.query}>
        <IconSearch size={20} aria-hidden />
        <input
          type="search"
          aria-label="Search sample documents"
          placeholder="Search your team’s docs"
          value={query}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => search(event.target.value)}
        />
      </label>
      <div className={s.answer} aria-live="polite">
        {result ? (
          <div
            className={s.passage}
            key={result.title}
            data-example={!!example}
          >
            {example && <Sketch topic={example.topic} />}
            <blockquote>
              {start < 0 ? (
                result.body
              ) : (
                <>
                  {result.body.slice(0, start)}
                  <mark>
                    {result.body.slice(start, start + highlight.length)}
                  </mark>
                  {result.body.slice(start + highlight.length)}
                </>
              )}
            </blockquote>
            <div className={s.source}>
              <IconFileText size={16} aria-hidden />
              {result.title}
              {results.length > 1 && !example && (
                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    setIndex((index + 1) % results.length);
                  }}
                >
                  Next · {index + 1}/{results.length}
                </button>
              )}
            </div>
          </div>
        ) : (
          <p>
            {term
              ? "No matching passage. Try “access” or “release”."
              : "Type a keyword or choose a question below."}
          </p>
        )}
      </div>
      <div className={s.examples} role="group" aria-label="Sample questions">
        {examples.map(({ question, topic }, i) => (
          <button
            key={question}
            type="button"
            aria-pressed={question === query}
            onClick={() => {
              sound.tab(i);
              search(question);
            }}
          >
            <IconArrowUpRight size={16} aria-hidden />
            {topic}
          </button>
        ))}
      </div>
    </section>
  );
}
