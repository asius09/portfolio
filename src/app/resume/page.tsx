import type { Metadata } from "next";
import { ResumeViewer } from "@/components/section/ResumeViewer";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Bobby — Full-Stack AI Engineer in New Delhi building web, mobile, and AI products.",
  alternates: {
    canonical: "/resume",
  },
};

export default function ResumePage() {
  return <ResumeViewer />;
}
