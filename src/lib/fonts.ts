import { DM_Sans, Fraunces } from "next/font/google";

/**
 * Brand typefaces. Exposed as CSS variables consumed by --font-display / --font-sans
 * in src/styles/tokens.css. Never apply these to the logo — logo artwork is
 * independent of website typography.
 */
export const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  display: "swap",
  variable: "--font-fraunces",
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-dm-sans",
});
