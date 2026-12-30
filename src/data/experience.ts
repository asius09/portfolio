import { ReactNode } from "react";
import type { IconType } from "react-icons";
import { IoCodeSlashOutline } from "react-icons/io5";

export interface ExperienceBullet {
  content: string;
}

export interface ExperiencePosition {
  icon: ReactNode | IconType;
  role: string;
  summary?: string;
  employmentType:
    | "Full-time"
    | "Part-time"
    | "Internship"
    | "Contract"
    | "Freelance"
    | "Other";
  start: string;
  end?: string;
  status: "active" | "past" | "ongoing";
  bulletPoints: ExperienceBullet[];
}

export interface ExperienceCompany {
  companyName: string;
  companyDisplay: {
    logoUrl?: string;
    websiteUrl?: string;
    displayName?: string;
  };
  status: "active" | "past" | "ongoing";
  techBadges?: string[];
  positions: ExperiencePosition[];
}

export const experience: ExperienceCompany[] = [
  {
    companyName: "BabySteps",
    status: "active",
    companyDisplay: {
      logoUrl: "/babysteps.png",
      websiteUrl: "https://www.babysteps.world",
      displayName: "BabySteps",
    },
    techBadges: [
      "React",
      "React Native",
      "Express",
      "Payload CMS",
      "TypeScript",
      "Monorepo",
      "AWS",
      "Docker",
      "Nginx",
      "CI/CD",
      "Git",
    ],
    positions: [
      {
        icon: IoCodeSlashOutline,
        summary:
          "Shipped iOS and Android apps, built live chat and prevented double bookings on payment retries.",
        role: "Full-Stack AI Engineer",
        employmentType: "Full-time",
        start: "2025-09-15",
        end: "Present",
        status: "active",
        bulletPoints: [
          {
            content:
              "**Payment Concurrency:** Built idempotent Razorpay slot-booking flows preventing race-condition double bookings.",
          },
          {
            content:
              "**Mobile & Admin:** Shipped iOS/Android store builds and non-disruptive specialist review workflows.",
          },
          {
            content:
              "**Real-Time Chat:** Built socket-based chat system for live parent-specialist messaging.",
          },
        ],
      },
    ],
  },
  {
    companyName: "Only2U Fashion",
    status: "past",
    companyDisplay: {
      logoUrl: "/o2u.png",
      websiteUrl: "https://only2u.app",
      displayName: "Only2U",
    },
    techBadges: [
      "React",
      "React Native",
      "TypeScript",
      "Vercel",
      "AWS",
      "Git",
      "Supabase",
      "Framer Motion",
      "Next.js",
      "Tailwind CSS",
      "Shadcn UI",
      "CMS",
      "Cron Jobs",
    ],
    positions: [
      {
        icon: IoCodeSlashOutline,
        summary:
          "Built role-based dashboards for vendors and operations teams and automated Shopify inventory sync.",
        role: "Full-Stack AI Engineer",
        employmentType: "Freelance",
        start: "2026-04-01",
        end: "2026-05-12",
        status: "past",
        bulletPoints: [
          {
            content:
              "**CMS & Analytics:** Built Next.js, Supabase, and PostgreSQL dashboards for vendor and ops teams.",
          },
          {
            content:
              "**Auth & RBAC:** Implemented employee-code, email, and role-based access control across admin flows.",
          },
          {
            content:
              "**Shopify Sync:** Integrated Shopify and inventory services with custom backend cron synchronization.",
          },
        ],
      },
    ],
  },
];
