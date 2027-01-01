import dynamic from "next/dynamic";
import "@/lib/transitions/motion.css";
import { AppHeader } from "@/components/section/AppHeader";
import { Hero } from "@/components/section/Hero";
import { Footer } from "@/components/section/Footer";
import { Recognition } from "@/components/section/Recognition";
import "./portfolio.css";

const Work = dynamic(() =>
  import("@/components/section/Work").then((mod) => mod.Work),
);
const Booking = dynamic(() =>
  import("@/components/section/Booking").then((mod) => mod.Booking),
);
const CareerRecord = dynamic(() =>
  import("@/components/section/Record").then((mod) => mod.CareerRecord),
);
const Workbench = dynamic(() =>
  import("@/components/section/Workbench").then((mod) => mod.Workbench),
);
const ContributionLandscape = dynamic(() =>
  import("@/components/github-contributions/ContributionLandscape").then(
    (mod) => mod.ContributionLandscape,
  ),
);
const LuffyWalker = dynamic(() =>
  import("@/components/section/LuffyWalker").then((mod) => mod.LuffyWalker),
);
const FaviconSync = dynamic(() =>
  import("@/components/ui/FaviconSync").then((mod) => mod.FaviconSync),
);
// Refresh the elapsed time for ongoing roles.
export const revalidate = 86400;
export default function Home() {
  return (
    <div id="top">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <AppHeader />
      <main id="main">
        <Hero />
        <Work />
        <Booking />
        <CareerRecord />
        <Workbench />
        <Recognition />
        <section
          className="band chapter"
          id="github-contributions-section"
          aria-labelledby="activity-heading"
        >
          <div className="body">
            <ContributionLandscape />
          </div>
        </section>
      </main>
      <Footer />
      <LuffyWalker />
      <FaviconSync />
    </div>
  );
}
