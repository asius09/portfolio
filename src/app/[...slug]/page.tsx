import type { Metadata } from "next";
import Home from "@/app/page";

interface DynamicPageProps {
  params: Promise<{ slug: string[] }>;
}

const KNOWN_ROUTES: Record<string, { title: string; subtitle: string }> = {
  work: {
    title: "Selected Work",
    subtitle: "Web, mobile, and AI products shipped end to end.",
  },
  projects: {
    title: "Selected Work",
    subtitle: "Web, mobile, and AI products shipped end to end.",
  },
  babysteps: {
    title: "Live Chat at BabySteps",
    subtitle: "Real-time Socket.IO messaging, presence, and delivery receipts.",
  },
  experience: {
    title: "Career Record",
    subtitle: "Engineering roles across full-stack, mobile, and AI systems.",
  },
  record: {
    title: "Career Record",
    subtitle: "Engineering roles across full-stack, mobile, and AI systems.",
  },
  stack: {
    title: "Tools & Stack",
    subtitle: "TypeScript, Next.js, React Native, Node.js, Postgres, and AI.",
  },
  contributions: {
    title: "GitHub Contributions",
    subtitle: "Interactive 3D terrain and commit activity for asius09.",
  },
  contact: {
    title: "Let’s Work Together",
    subtitle: "Open to full-time roles, remote or with relocation.",
  },
};

function formatSlugTitle(segments: string[]): string {
  const raw = segments
    .map((s) => decodeURIComponent(s))
    .join(" / ")
    .replace(/[-_]+/g, " ")
    .trim();

  if (!raw) return "asius.";
  return raw.replace(/\b\w/g, (char) => char.toUpperCase());
}

function resolveRouteCopy(segments: string[]) {
  const normalized = segments.map((s) => s.toLowerCase()).join("/");
  const first = segments[0]?.toLowerCase() ?? "";
  const preset = KNOWN_ROUTES[normalized] ?? KNOWN_ROUTES[first];

  const title = preset?.title ?? formatSlugTitle(segments);
  const subtitle =
    preset?.subtitle ??
    "Bobby — Full-Stack AI Engineer building web, mobile, and AI products.";
  const slugPath = "/" + segments.map((s) => decodeURIComponent(s)).join("/");

  return { title, subtitle, slugPath };
}

export async function generateMetadata({
  params,
}: DynamicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { title, subtitle, slugPath } = resolveRouteCopy(slug);

  const ogSearch = new URLSearchParams({
    title,
    subtitle,
    path: slugPath,
  });
  const ogImageUrl = `/api/og?${ogSearch.toString()}`;

  return {
    title,
    description: subtitle,
    alternates: {
      canonical: slugPath,
    },
    openGraph: {
      type: "website",
      url: slugPath,
      title: `${title} · Bobby`,
      description: subtitle,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${title} — asius.`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Bobby`,
      description: subtitle,
      images: [ogImageUrl],
    },
  };
}

export default function DynamicSlugPage() {
  return <Home />;
}
