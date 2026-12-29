import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import { CONTACT_EMAIL } from "@/data/contact";

export const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://asius.in";
const SITE_TITLE = "Bobby — Full-Stack AI Engineer";
const SITE_DESCRIPTION =
  "Full-stack AI engineer in New Delhi building web, mobile, and AI products — from real-time chat and payment systems at BabySteps to semantic search and workflow tools.";
const PERSON_DESCRIPTION =
  "I build and ship web, mobile, and AI products — from real-time chat at BabySteps to search and workflow tools.";

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: "%s · Bobby",
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  applicationName: "asius.",
  authors: [{ name: "Bobby", url: SITE_URL }],
  creator: "Bobby",
  publisher: "Bobby",
  keywords: [
    "Bobby",
    "asius",
    "Full-Stack AI Engineer",
    "Next.js",
    "TypeScript",
    "React Native",
    "AI Products",
    "WebSockets",
    "New Delhi",
  ],
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "asius.",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: "@_asius",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} bg-background font-app text-foreground antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Google tag (gtag.js) */}
        <Script
          strategy="lazyOnload"
          src="https://www.googletagmanager.com/gtag/js?id=G-9V7SL5J51R"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-9V7SL5J51R');
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (() => {
                if(location.pathname !== '/' || (location.hash && location.hash !== '#top') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const root = document.documentElement;
                root.dataset.opening = 'pending';
                const events = ['scroll','pointerdown','keydown','wheel','touchstart','pagehide'];
                const deadline = setTimeout(release, 2400);
                function release(){
                  delete root.dataset.opening;
                  clearTimeout(deadline);
                  events.forEach(type => window.removeEventListener(type, release));
                  document.removeEventListener('opening-ready',release);
                }
                events.forEach(type => window.addEventListener(type,release,{passive:true}));
                document.addEventListener('opening-ready',release);
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans">
        <ThemeProvider defaultTheme="light" enableSystem>
          {children}
          <Analytics />
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Bobby",
              alternateName: "asius",
              url: SITE_URL,
              jobTitle: "Full-Stack AI Engineer",
              description: PERSON_DESCRIPTION,
              email: CONTACT_EMAIL,
              worksFor: {
                "@type": "Organization",
                name: "Babysteps",
                url: "https://www.babysteps.world",
              },
              knowsAbout: [
                "Full-Stack Engineering",
                "AI Products",
                "TypeScript",
                "Next.js",
                "React Native",
                "PostgreSQL",
                "WebSockets",
              ],
              address: {
                "@type": "PostalAddress",
                addressLocality: "New Delhi",
                addressCountry: "IN",
              },
              sameAs: [
                "https://github.com/asius09",
                "https://www.linkedin.com/in/bobby09/",
                "https://x.com/_asius",
              ],
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "asius.",
              alternateName: "Bobby",
              description: SITE_DESCRIPTION,
              url: SITE_URL,
            }),
          }}
        />
      </body>
    </html>
  );
}
