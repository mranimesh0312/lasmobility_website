import type { Metadata, Viewport } from "next";
import { Suspense, type ReactNode } from "react";
import { preload } from "react-dom";
import "@/styles/v2/tokens.css";
import "@/styles/v2/base.css";
import DemoProvider from "@/components/shell/DemoContext";
import Footer from "@/components/shell/Footer";
import Header from "@/components/shell/Header";
import MobileBar from "@/components/shell/MobileBar";
import { COMPANY } from "@/data/company";
import { SITE } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}: ${SITE.tagline.toLowerCase()}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_IN",
    images: [{ url: "/og/las-mobility.png", width: 1200, height: 630, alt: "LAS Mobility: fleet tracking and rental management" }],
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/brand/las-mark.svg", type: "image/svg+xml" },
      { url: "/brand/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#191C21",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const ORGANISATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  legalName: COMPANY.legalName,
  url: SITE.url,
  logo: `${SITE.url}/brand/las-mark.svg`,
  email: COMPANY.email,
  telephone: COMPANY.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Sector-70A, Palra",
    addressLocality: "Gurugram",
    addressRegion: "Haryana",
    postalCode: "122101",
    addressCountry: "IN",
  },
  sameAs: [COMPANY.linkedin, COMPANY.instagram.split("?")[0], COMPANY.facebook.split("?")[0]],
};

/* Runs before the first paint, as it did on the old site: a visitor who chose
   the light mode gets it straight away, with no flash of the dark one. The
   key and the attribute are the old site's, so an earlier choice still holds. */
const THEME_SCRIPT = `try{if(localStorage.getItem("las-theme")==="light"){document.documentElement.setAttribute("data-theme","light")}}catch(e){}`;

export default function V2Layout({ children }: { children: ReactNode }) {
  // The one text font, asked for before the styles that name it have arrived.
  preload("/fonts/Archivo-v2.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Sections below the first screen are sent as parts that a few lines of
            inline script put in place. With scripts switched off, this shows
            them where they are, so the whole page can still be read. */}
        <noscript>
          <style>{`div[hidden][id^="S:"]{display:block!important}`}</style>
        </noscript>
      </head>
      <body data-tone="night">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <DemoProvider>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          {/* Made interactive in a turn of its own, after what is on screen. */}
          <Suspense>
            <Footer />
          </Suspense>
          <MobileBar />
        </DemoProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISATION) }} />
      </body>
    </html>
  );
}
