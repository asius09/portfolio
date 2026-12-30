import { IconMapPin } from "@tabler/icons-react";
import { HeroShortcut } from "./HeroShortcut";
import { profile } from "@/data/profile";
import { Sequence } from "./Sequence";

export function Hero() {
  return (
    <section className="band intro" aria-labelledby="hero-heading">
      <HeroShortcut />
      <div className="blueprint">
        <div className="guides" aria-hidden>
          <div className="h-rule" />
          <div className="v-rule" />
          <div className="h-rule bottom" />
          <div className="v-rule right" />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="pitch" id="personal-details">
          <div className="hero-kicker">
            <span>
              <IconMapPin size={15} aria-hidden />
              {profile.location}
            </span>
            <span className="hero-availability">{profile.availability}</span>
          </div>
          <h1 id="hero-heading">
            <span className="hero-name">I’m {profile.name}.</span>
            <span className="second-line hero-role">{profile.role}</span>
          </h1>
          <p className="lede">
            I build and ship web, mobile, and AI products — from real-time chat
            at <strong>BabySteps</strong> to search and workflow tools.
          </p>
          <div className="hero-actions">
            <a
              className="cta cta-primary"
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume{" "}
              <svg
                aria-hidden
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path
                  d="M7 13L15 5M15 5H9M15 5V11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a
              className="cta cta-secondary"
              href={`mailto:${profile.email}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Email{" "}
              <svg
                aria-hidden
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="2" y="4" width="16" height="12" rx="2" />
                <path d="m3 5 7 6 7-6" />
              </svg>
            </a>
          </div>
        </div>
        <noscript>
          <style>{".intro .peel-control { display: none }"}</style>
        </noscript>
        <button
          type="button"
          className="peel-control"
          aria-label="Pull corner to reveal construction guides"
        >
          <span className="sr-only">Pull corner</span>
        </button>
        <div className="registration-dots" aria-hidden="true">
          {Array.from({ length: 4 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <Sequence />
      </div>
    </section>
  );
}
