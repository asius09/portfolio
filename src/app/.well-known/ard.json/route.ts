export const dynamic = "force-static";

const manifest = {
  entries: [
    {
      identifier: "urn:air:www.asius.in:llms:portfolio",
      displayName: "Bobby (asius) — Full-Stack AI Engineer",
      description:
        "I build and ship web, mobile, and AI products — from real-time chat at BabySteps to search and workflow tools.",
      type: "text/plain",
      url: "https://www.asius.in/llms.txt",
      representativeQueries: [
        "Who is Bobby (asius)?",
        "What projects has Bobby built?",
        "How to contact Bobby for full-stack AI engineering roles?",
      ],
    },
  ],
};

export function GET() {
  return Response.json(manifest, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
