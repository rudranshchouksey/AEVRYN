#!/usr/bin/env node
/** Post-build: every approved primitive must exist in the compiled CSS. */
import { readFileSync } from "node:fs";
import { findBuildFiles } from "./lib/build-files.mjs";

const files = findBuildFiles(/\.css$/);
if (!files.length) {
  console.error("✗ verify-build-tokens: no compiled CSS found in the build output (.next). Did the build run?");
  process.exit(1);
}
const css = files.map((f) => readFileSync(f, "utf8")).join("\n").toLowerCase();
const expected = { ink: "#211b27", ivory: "#f4f0e8", lilac: "#c9b8e8", persimmon: "#e4775c", graphite: "#6a626f", violet: "#6b4ae6" };
const missing = Object.entries(expected).filter(([n, h]) => !css.includes(`--color-${n}:${h}`));
if (missing.length) {
  console.error(`✗ Compiled CSS is missing brand tokens: ${missing.map(([n]) => n).join(", ")}`);
  process.exit(1);
}
console.log(`✓ Compiled CSS contains all six approved brand tokens (${files.length} stylesheet${files.length > 1 ? "s" : ""} checked)`);
