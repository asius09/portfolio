import type { Metadata } from "next";
import Home from "@/app/page";

const TITLE = "GitHub Activity · asius09";
const DESCRIPTION =
  "Live GitHub contributions, commit terrain, and open-source work by Bobby (@asius09).";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/github",
  },
  openGraph: {
    type: "website",
    url: "/github",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function GithubPage() {
  return <Home />;
}
