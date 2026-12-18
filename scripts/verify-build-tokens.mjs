#!/usr/bin/env node
/** Post-build: every approved primitive must exist in the compiled CSS. */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), ".next", "static", "chunks");
const css = readdirSync(dir).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
const expected = { ink: "#211b27", ivory: "#f4f0e8", lilac: "#c9b8e8", persimmon: "#e4775c", graphite: "#6a626f", violet: "#6b4ae6" };
const missing = Object.entries(expected).filter(([n, h]) => !css.toLowerCase().includes(`--color-${n}:${h}`));
if (missing.length) {
  console.error(`✗ Compiled CSS is missing brand tokens: ${missing.map(([n]) => n).join(", ")}`);
  process.exit(1);
}
console.log("✓ Compiled CSS contains all six approved brand tokens");
