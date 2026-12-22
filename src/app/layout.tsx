import Script from "next/script";
import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: {
    default: "Bobby - Full-Stack AI Engineer",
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
    title: "Bobby - Full-Stack AI Engineer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bobby - Full-Stack AI Engineer",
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
              url: "https://asius.in",
              jobTitle: "Full-Stack AI Engineer",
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
