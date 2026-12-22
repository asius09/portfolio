import "@/lib/transitions/motion.css";
import { ContributionLandscape } from "@/components/github-contributions/ContributionLandscape";
import { Booking } from "@/components/section/Booking";
import { AppHeader } from "@/components/section/AppHeader";
import { Hero } from "@/components/section/Hero";
import { Work } from "@/components/section/Work";
import { Workbench } from "@/components/section/Workbench";
import { CareerRecord } from "@/components/section/Record";
import { Footer } from "@/components/section/Footer";
import { LuffyWalker } from "@/components/section/LuffyWalker";
import { FaviconSync } from "@/components/ui/FaviconSync";
import "./portfolio.css";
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
