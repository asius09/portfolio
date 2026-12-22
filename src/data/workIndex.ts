export interface ProjectShot {
  src: string;
  alt: string;
  label: string;
  width: number;
  height: number;
}

export interface ProjectEntry {
  id: string;
  title: string;
  category: string;
  repo: string;
  summary: string;
  stack: string;
  link: string;
  action: string;
  kind: "interactive" | "mobile" | "web";
  shots: ProjectShot[];
}

export const selectedWork: ProjectEntry[] = [
  {
    id: "company-brain",
    title: "Company Brain",
    category: "Team search",
    repo: "company-brain",
    summary:
      "Hybrid semantic and keyword search that surfaces exact answers without hunting through docs.",
    stack: "TypeScript · PostgreSQL · pgvector",
    link: "https://github.com/asius09/company-brain/blob/master/company-brain/apps/api/src/search.ts",
    action: "Read code",
    kind: "interactive",
    shots: [],
  },
  {
    id: "outta",
    title: "Outta",
    category: "Mobile travel planner",
    repo: "travel-planner",
    summary:
      "iOS and Android trip planner that keeps a running budget as you add stops to your itinerary.",
    stack: "React Native · Hono · PostgreSQL",
    link: "https://raw.githubusercontent.com/asius09/travel-planner/main/apps/mobile/assets/screens/19_demo_walkthrough.mp4",
    action: "Walkthrough",
    kind: "mobile",
    shots: [
      {
        src: "/outta-0.webp",
        alt: "Outta explore screen",
        label: "Explore",
        width: 540,
        height: 1169,
      },
      {
        src: "/outta-1.webp",
        alt: "Outta destination overview for Banff National Park",
        label: "Banff National Park",
        width: 540,
        height: 1169,
      },
      {
        src: "/outta-highlights.webp",
        alt: "Outta highlights and estimated budget breakdown",
        label: "Highlights & budget",
        width: 540,
        height: 1169,
      },
      {
        src: "/outta-saved.webp",
        alt: "Outta saved stop inside a trip",
        label: "Banff saved",
        width: 540,
        height: 1169,
      },
      {
        src: "/outta-2.webp",
        alt: "Outta day-by-day trip itinerary",
        label: "My trip",
        width: 540,
        height: 1169,
      },
    ],
  },
  {
    id: "stylesnap-ai",
    title: "StyleSnap AI",
    category: "AI visual styling",
    repo: "stylesnap-ai",
    summary:
      "Low-latency image restyling pipeline transforming portraits across curated visual styles.",
    stack: "Next.js · Supabase · Motion",
    link: "https://stylesnap-ai.vercel.app/",
    action: "Live demo",
    kind: "web",
    shots: [
      {
        src: "/stylesnap-site.webp",
        alt: "StyleSnap AI live web interface",
        label: "stylesnap-ai.vercel.app",
        width: 1024,
        height: 576,
      },
    ],
  },
];

export const otherRepos = [
  ["Resume Zero", "resume-zero"],
  ["Finari", "finari"],
  ["Delhi Monitor", "delhi-protest-monitor"],
  ["Reelmatic", "tech-landing-page"],
];
