import type { Metadata } from "next";
import {
  Zain,
  Inter,
  Schibsted_Grotesk,
  Geist,
  Geist_Mono,
  Caveat,
  Outfit,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import { CONTACT_EMAIL } from "@/data/contact";

export const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const zain = Zain({
  variable: "--font-asius",
  subsets: ["latin"],
  weight: ["200", "300", "400", "700", "800", "900"],
  display: "swap",
  preload: false,
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

const mono = Geist_Mono({ variable: "--geist-mono", subsets: ["latin"] });
const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Bobby - Full Stack Developer",
    template: "%s | Bobby",
  },
  description:
    "Bobby, full-stack AI engineer in New Delhi. Explore production mobile apps, payment systems and local-first software.",
  metadataBase: new URL("https://asius.in"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://asius.in",
    siteName: "Bobby",
    title: "Bobby - Full Stack Developer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bobby - Full Stack Developer",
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
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
  alternates: {
    canonical: "https://asius.in",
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
      data-font="geist"
      className={`${mono.variable} ${geist.variable} ${inter.variable} ${schibsted.variable} ${caveat.variable} ${zain.variable} ${outfit.variable} bg-background font-app text-foreground antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Google tag (gtag.js) */}
        <script
          async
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
                if (location.pathname !== '/' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const root = document.documentElement;
                root.dataset.opening = 'pending';
                const restore = history.scrollRestoration;
                history.scrollRestoration = 'manual';
                const fallback = setTimeout(release, 8000);
                const interrupts = ['pointerdown', 'wheel', 'keydown', 'touchstart', 'pagehide'];
                interrupts.forEach(type => window.addEventListener(type, release, {passive:true}));
                function release() {
                  clearTimeout(fallback);
                  interrupts.forEach(type => window.removeEventListener(type, release));
                  delete root.dataset.opening;
                  history.scrollRestoration = restore;
                  document.removeEventListener('opening-ready', release);
                }
                document.addEventListener('opening-ready', release);
              })();
              try {
                let font = localStorage.getItem('app-font');
                if (!font) {
                  font = 'geist';
                  localStorage.setItem('app-font', font);
                }
                document.documentElement.setAttribute('data-font', font);
              } catch (e) {}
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
              url: "https://asius.in",
              jobTitle: "Full Stack Developer",
              email: CONTACT_EMAIL,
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
              name: "Bobby",
              url: "https://asius.in",
            }),
          }}
        />
      </body>
    </html>
  );
}
