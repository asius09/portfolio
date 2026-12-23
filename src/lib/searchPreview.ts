// Sample chunks and related terms stand in for the API's document index and embeddings.
const documents = [
  {
    title: "Engineering handbook",
    body: "Request repository access from your team lead.",
    terms: "permissions onboarding github access",
    restricted: false,
  },
  {
    title: "Release checklist",
    body: "Verify staging access and run smoke tests.",
    terms: "deploy release testing",
    restricted: false,
  },
  {
    title: "Infrastructure runbook",
    body: "Production credentials require approval from an on-call engineer.",
    terms: "access permissions deploy",
    restricted: true,
  },
  {
    title: "Onboarding guide",
    body: "Meet your mentor and set up your laptop.",
    terms: "onboarding setup new hire",
    restricted: false,
  },
];
export type SearchMode = "Hybrid" | "Keyword" | "Vector";
export function searchPreview(
  query: string,
  mode: SearchMode,
  engineer: boolean,
) {
  const term = query.trim().toLowerCase();
  const visible = documents.filter((doc) => engineer || !doc.restricted);
  const keywords = visible.filter((doc) =>
    (doc.title + " " + doc.body).toLowerCase().includes(term),
  );
  const related = visible.filter((doc) => doc.terms.includes(term));
  return visible
    .map((doc) => {
      const keyword = mode === "Vector" ? 0 : keywords.indexOf(doc) + 1;
      const vector = mode === "Keyword" ? 0 : related.indexOf(doc) + 1;
      // Same reciprocal rank fusion constant as Company Brain.
      const score =
        (keyword ? 1 / (60 + keyword) : 0) + (vector ? 1 / (60 + vector) : 0);
      return { ...doc, keyword, vector, score };
    })
    .filter((doc) => doc.score > 0)
    .sort((a, b) => b.score - a.score);
}
