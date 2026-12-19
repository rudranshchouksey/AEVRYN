import { DM_Sans, Fraunces } from "next/font/google";

/**
 * Brand typefaces. Exposed as CSS variables consumed by --font-display / --font-sans
 * in src/styles/tokens.css. Never apply these to the logo — logo artwork is
 * independent of website typography.
 */
export const fraunces = Fraunces({
  subsets: ["latin"],
  style: "normal",
  axes: ["opsz"],
  display: "swap",
  variable: "--font-fraunces",
});

/** Same family. Only the italic emphasis uses the SOFT axis, so only the italic file carries it. */
export const frauncesItalic = Fraunces({
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz", "SOFT"],
  display: "swap",
  variable: "--font-fraunces-italic",
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  style: "normal",
  axes: ["opsz"],
  display: "swap",
  variable: "--font-dm-sans",
});

/**
 * Same family, so italic text picks it up automatically. Not preloaded: it is
 * used for a few small notes far from any page opening.
 */
export const dmSansItalic = DM_Sans({
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz"],
  display: "swap",
  preload: false,
  variable: "--font-dm-sans-italic",
});
