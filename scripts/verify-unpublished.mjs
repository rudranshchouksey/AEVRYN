#!/usr/bin/env node
/**
 * Post-build guard: no project that lacks publicUseConfirmed may appear in
 * the generated site — prerendered HTML, RSC payloads or client JS chunks.
 * Reads the register from src/content/projects.ts (names + confirmation flags).
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const src = readFileSync(join(root, "src/content/projects.ts"), "utf8");
const names = JSON.parse(src.match(/const names = (\[[^\]]*\])/)[1].replace(/'/g, "'"));
// Projects default to unconfirmed. An explicit approval list may be added later:
//   const approved = ["Name", ...]  (in projects.ts) — honoured here.
const approvedMatch = src.match(/const approved\s*=\s*(\[[^\]]*\])/);
const approved = new Set(approvedMatch ? JSON.parse(approvedMatch[1]) : []);
const unpublished = names.filter((n) => !approved.has(n));

const scanDirs = [join(root, ".next/server/app"), join(root, ".next/static/chunks")];
const exts = /\.(html|rsc|js|body|meta)$/;
const hits = [];

function walk(dir) {
  let entries = [];
  try { entries = readdirSync(dir); } catch { return; }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (exts.test(name)) {
      const text = readFileSync(p, "utf8");
      for (const n of unpublished) {
        const variants = [n, n.replace(/'/g, "&#x27;"), n.replace(/'/g, "\u0027"), n.replace(/'/g, "&#39;")];
        if (variants.some((v) => text.includes(v))) hits.push(`${p.replace(root, ".")}  contains "${n}"`);
      }
    }
  }
}
scanDirs.forEach(walk);

if (hits.length) {
  console.error(`\n✗ Unpublished project names found in the build (${hits.length}):\n  ${hits.join("\n  ")}\n`);
  process.exit(1);
}
console.log(`✓ No unpublished project names in the build (${unpublished.length} protected)`);
