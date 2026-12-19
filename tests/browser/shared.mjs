// Shared by every browser suite.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

/** Uses the installed Google Chrome. Set BROWSER_CHANNEL (e.g. "msedge") to use another. */
export const launch = () => chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" });

export const SERVICES = ["technology-ai", "product-design", "branding", "creative-advertising", "marketing-growth", "media-production", "talent-partnerships", "business-launch"];
export const ROUTES = ["/", "/services", ...SERVICES.map((s) => `/services/${s}`), "/about", "/approach", "/work", "/insights", "/contact", "/privacy", "/terms"];
/** Public pages that must stay out of search until approved in src/content/approvals.ts. */
export const UNAPPROVED = ["/privacy", "/terms"];
/** Pages that answer 404 until approved. Their forms are tested on a fixture copy (tests/fixtures/run.mjs). */
export const UNPUBLISHED = ["/careers", "/partners"];
/** Phrases that appear only in the unapproved Careers and Partners copy. */
export const UNAPPROVED_COPY =
  /Good work starts|with good|No roles are listed|Introduce yourself|Show us your|link to your CV|Bring what|you do best|Are you a creator\?|What is your specialism|Online applications|partner enquiry/i;

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
export const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

/**
 * Load axe. The paper-grain overlay is hidden first: with it on, axe can't
 * measure text contrast and silently reports "0 violations".
 */
export async function injectAxe(page) {
  await page.addStyleTag({ content: ".paper::before{display:none!important}" });
  await page.addScriptTag({ content: axeSource });
}
