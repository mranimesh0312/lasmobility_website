import { Bricolage_Grotesque, Inter } from "next/font/google";
import localFont from "next/font/local";

/* The three typefaces the 3D tours were drawn with, declared as the old root
   layout declared them. They live here, in the part of the page that loads
   after the start button, so no other page asks for them. Not preloaded: the
   first screen must not fetch anything for the tour. */

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

// Headlines; the width axis gives the condensed cut.
export const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-display",
  display: "swap",
  preload: false,
});

// Data labels: plates, readings, step names. Self-hosted latin subset.
export const mono = localFont({
  src: "../../../../app/fonts/JetBrainsMono-latin.woff2",
  weight: "400 500",
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

/** Class names that set --font-inter, --font-display and --font-mono on the tour's box. */
export const fontVars = `${inter.variable} ${display.variable} ${mono.variable}`;
