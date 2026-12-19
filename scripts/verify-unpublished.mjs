#!/usr/bin/env node
/**
 * Post-build guard: no project lacking public-use approval may appear in the
 * generated site — prerendered HTML, RSC payloads or client JS.
 * Reads the register from src/content/projects.ts. Fails if it finds nothing
 * to scan (a guard that checks nothing must not pass).
 */
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { findBuildFiles } from "./lib/build-files.mjs";

const root = process.cwd();
const src = readFileSync(join(root, "src/content/projects.ts"), "utf8");
const names = JSON.parse(src.match(/const names = (\[[^\]]*\])/)[1]);
// The same list that decides what pages render. If it can't be read, nothing counts as approved.
const approvedMatch = src.match(/const approved\s*=\s*(\[[^\]]*\])/);
const approved = new Set(approvedMatch ? JSON.parse(approvedMatch[1]) : []);
const unpublished = names.filter((n) => !approved.has(n));

/*
 * Scope = everything a visitor can receive:
 *   - prerendered pages and RSC payloads (.html / .rsc / .body / .meta), and
 *   - all client JavaScript and static assets (.next/static, .vercel/output/static).
 * Out of scope: server-side code (.next/server/**.js, Vercel functions). It
 * contains the internal register (src/content/projects.ts) — which filters
 * names out at render time — but runs only on the server and is never served.
 */
const isServerCode = (f) => /[\\/](server|functions)[\\/]/.test(f) && /\.(js|json)$/.test(f);
const files = findBuildFiles(/\.(html|rsc|js|body|meta|txt|json|css)$/).filter((f) => !isServerCode(f));
const pages = files.filter((f) => /\.(html|rsc)$/.test(f));
if (!pages.length) {
  console.error("✗ verify-unpublished: no prerendered pages found in the build output — nothing was checked.");
  process.exit(1);
}

const hits = [];
for (const f of files) {
  const text = readFileSync(f, "utf8");
  for (const n of unpublished) {
    const variants = [n, n.replace(/'/g, "&#x27;"), n.replace(/'/g, "\u0027"), n.replace(/'/g, "&#39;")];
    if (variants.some((v) => text.includes(v))) hits.push(`${relative(root, f)}  contains "${n}"`);
  }
}
if (hits.length) {
  console.error(`\n✗ Unpublished project names found in the build (${hits.length}):\n  ${hits.join("\n  ")}\n`);
  process.exit(1);
}
const clientJs = files.filter((f) => /[\\/]static[\\/].*\.js$/.test(f)).length;
console.log(`✓ No unpublished project names in public output (${unpublished.length} protected · ${pages.length} pages + ${clientJs} client scripts, ${files.length} files scanned)`);
