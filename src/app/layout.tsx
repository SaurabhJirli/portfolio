/// <reference types="react" />
import React from "react";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "@/styles/global.css";
import Footer from "@/components/global/Footer";
import ViewportBottomFade from "@/components/global/ViewportBottomFade";
import SiteHeader from "@/components/global/SiteHeader";
import SkipLink from "@/components/global/SkipLink";
import {
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_TITLE,
  SITE_URL,
  SITE_X_HANDLE,
} from "@/lib/site";

/**
 * Fonts are self-hosted by next/font: the files are downloaded at build time,
 * inlined as `@font-face` with metric-adjusted fallbacks, and served from the
 * same origin. No request is made to fonts.googleapis.com at runtime.
 *
 * Instrument Serif publishes a single weight (400) in both roman and italic —
 * italic is what carries the editorial voice on display type, so both styles
 * are requested.
 *
 * The `variable` names below are the ones bound to `--font-sans`,
 * `--font-display` and `--font-mono` in `src/styles/global.css`.
 */
const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

/**
 * Blocking, pre-paint theme script.
 *
 * Applies the persisted `dark` class before first paint so there is no flash of
 * the wrong theme. It also tags the platform so the command trigger can render
 * `⌘K` on macOS and `Ctrl K` everywhere else (see the `[.os-macos_&]`
 * arbitrary variant in Phase 1).
 *
 * `layout.tsx` sets `suppressHydrationWarning` on <html>, so mutating the class
 * list here does not cause a hydration mismatch.
 */
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme:dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;

const platformScript = `(function(){try{document.documentElement.classList.add(/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent)?"os-macos":"os-other")}catch(e){}})();`;

export const metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    type: "website",
    images: [
      {
        url: SITE_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: SITE_X_HANDLE,
    creator: SITE_X_HANDLE,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`antialiased ${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: platformScript }} />
      </head>
      <body className="flex flex-col min-h-[100dvh] bg-canvas text-text-primary" suppressHydrationWarning>
        <div className="grain-overlay" aria-hidden="true" />
        <SkipLink />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="relative grow focus:outline-none overflow-x-clip">
          {children}
        </main>
        <Footer />
        {/* Viewport-fixed bottom fade. Mounted here, as a SIBLING of <Footer /> and
            not inside it, so the Footer is untouched and the effect belongs to the
            page presentation rather than the footer design. */}
        <ViewportBottomFade />
      </body>
    </html>
  );
}
