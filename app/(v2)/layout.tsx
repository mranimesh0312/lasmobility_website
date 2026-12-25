import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "@/styles/v2/tokens.css";
import "@/styles/v2/base.css";
import DemoProvider from "@/components/shell/DemoContext";
import Footer from "@/components/shell/Footer";
import Header from "@/components/shell/Header";
import MobileBar from "@/components/shell/MobileBar";
import { COMPANY } from "@/data/company";
import { SITE } from "@/data/site";

/* Archivo, self-hosted: one variable file, weights 400 to 800, widths 100 to
   116. Headings use the wide end; body text stays at normal width. */
const archivo = localFont({
  src: "../fonts/Archivo-v2.woff2",
  weight: "400 800",
  style: "normal",
  display: "swap",
  variable: "--font-archivo",
  adjustFontFallback: false,
  declarations: [{ prop: "font-stretch", value: "100% 116%" }],
});

/* The rupee sign only; fetched when a page prints one. */
const rupee = localFont({
  src: "../fonts/Archivo-v2-rupee.woff2",
  weight: "400 800",
  style: "normal",
  display: "swap",
  variable: "--font-archivo-rupee",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+20B9" }],
});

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
  themeColor: "#0f2329",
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

export default function V2Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${rupee.variable}`}>
      <body data-tone="night">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <DemoProvider>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <MobileBar />
        </DemoProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISATION) }} />
      </body>
    </html>
  );
}
