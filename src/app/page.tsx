import { ContributionLandscape } from "@/components/github-contributions/ContributionLandscape";
import { Booking } from "@/components/section/Booking";
import { AppHeader } from "@/components/section/AppHeader";
import { Hero } from "@/components/section/Hero";
import { Work } from "@/components/section/Work";
import { Workbench } from "@/components/section/Workbench";
import { CareerRecord } from "@/components/section/Record";
import { Footer } from "@/components/section/Footer";
import "./portfolio.css";
export default function Home() {
  return (
    <div id="top">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <AppHeader />
      <main id="main">
        <Hero />
        <section
          className="band chapter"
          id="github-contributions-section"
          aria-labelledby="activity-heading"
        >
          <div className="index">GitHub</div>
          <div className="body">
            <ContributionLandscape />
          </div>
        </section>
        <CareerRecord />
        <Workbench />
        <Work />
        <Booking />
      </main>
      <Footer />
    </div>
  );
}
