#!/usr/bin/env node
/**
 * Lists content held back from the public site, for AEVRYN's review:
 *  - FAQ answers marked `confirmed: false`
 *  - projects missing from `approved` in projects.ts
 * Local only — nothing here is published.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "src/content/services-pages");
let count = 0;
console.log("\nFAQ answers awaiting confirmation (not rendered):\n");
for (const f of readdirSync(dir).filter((n) => n.endsWith(".ts"))) {
  const src = readFileSync(join(dir, f), "utf8");
  for (const m of src.matchAll(/q:\s*"([^"]+)",\s*a:\s*"([^"]+)",[^}]*?confirmed:\s*false/gs)) {
    count++;
    console.log(`  [${f.replace(".ts", "")}] ${m[1]}\n    → ${m[2]}\n`);
  }
}
if (!count) console.log("  none\n");

const projects = readFileSync(join(process.cwd(), "src/content/projects.ts"), "utf8");
const names = JSON.parse(projects.match(/const names = (\[[^\]]*\])/)[1]);
const approved = JSON.parse(projects.match(/const approved\s*=\s*(\[[^\]]*\])/)?.[1] ?? "[]");
const hidden = names.filter((n) => !approved.includes(n));
console.log(`Projects not approved for public use (hidden): ${hidden.join(", ") || "none"}\n`);
