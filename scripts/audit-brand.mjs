#!/usr/bin/env node
/**
 * AEVRYN brand audit. Runs before every build (`prebuild`) and on demand
 * (`npm run audit:brand`). Exits non-zero on any violation.
 *
 * Checks:
 *  1. Only the six approved hex values appear in src/ and public/ (refs and the
 *     official logo SVGs in public/brand/ excluded).
 *  2. No literal rgb()/hsl()/oklch() colours outside tokens.css.
 *  3. src/lib/brand-colors.ts matches the CSS primitives exactly.
 *  4. The tagline is never written differently from the canonical string.
 *  5. Only Fraunces and DM Sans are loaded.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = process.cwd();
const APPROVED = {
  ink: "#211B27",
  ivory: "#F4F0E8",
  lilac: "#C9B8E8",
  persimmon: "#E4775C",
  graphite: "#6A626F",
  violet: "#6B4AE6",
};
const approvedSet = new Set(Object.values(APPROVED).map((h) => h.toUpperCase()));
const TAGLINE = "Made by two. Seen by everyone.";
const TOKENS = join("src", "styles", "tokens.css");
// Official logo artwork, supplied as-is. Its gradient colours are part of the
// approved artwork, not site styling, so the palette check skips these files only.
const LOGO_ARTWORK = new Set(
  [
    "AEVRYN_logo.svg",
    "AEVRYN_symbol.svg",
    "AEVRYN_logo_with_background.svg",
    "AEVRYN_symbol_wordmark_horizontal.svg",
    "AEVRYN_symbol_wordmark_stacked.svg",
  ].map((f) => join("public", "brand", f)),
);
const SKIP_DIRS = new Set(["node_modules", ".next"]);
const EXT = /\.(tsx?|jsx?|mjs|css|svg|json|md|mdx|html)$/;

const violations = [];
const report = (file, line, msg) => violations.push(`${file}:${line}  ${msg}`);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXT.test(name)) out.push(p);
  }
  return out;
}

const files = [...walk(join(root, "src")), ...walk(join(root, "public"))];

for (const abs of files) {
  const file = relative(root, abs);
  const isTokens = file === TOKENS;
  const isBrandCopy = file === join("src", "content", "brand.ts");
  if (LOGO_ARTWORK.has(file)) continue;
  const lines = readFileSync(abs, "utf8").split(/\r?\n/);

  lines.forEach((text, i) => {
    const n = i + 1;
    // 1. hex colours (ignore URL-encoded %23 refs and fragment ids like #top)
    for (const m of text.matchAll(/(?<![\w%&])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
      const hex = `#${m[1]}`.toUpperCase();
      if (!approvedSet.has(hex)) report(file, n, `unapproved colour ${m[0]}`);
    }
    // 2. functional colour literals
    if (!isTokens && /\b(rgba?|hsla?|oklch|oklab|lab|lch)\(\s*[\d.]/.test(text)) {
      report(file, n, "literal colour function — use a token");
    }
    // 4. tagline variants
    if (!isBrandCopy && /made\s+by\s+two/i.test(text) && !text.includes(TAGLINE)) {
      report(file, n, `tagline variant — import brand.tagline instead`);
    }
    // 5. fonts
    const fontImport = text.match(/import\s*\{([^}]+)\}\s*from\s*["']next\/font\/google["']/);
    if (fontImport) {
      const names = fontImport[1].split(",").map((s) => s.trim()).filter(Boolean);
      for (const f of names) if (!["Fraunces", "DM_Sans"].includes(f)) report(file, n, `unapproved font ${f}`);
    }
    if (!isTokens && /font-family\s*:/.test(text) && !/var\(--font-(display|sans)\)/.test(text)) {
      report(file, n, "font-family must use var(--font-display) or var(--font-sans)");
    }
  });
}

// 3. TS mirror matches CSS primitives
const css = readFileSync(join(root, TOKENS), "utf8");
const ts = readFileSync(join(root, "src", "lib", "brand-colors.ts"), "utf8");
for (const [name, hex] of Object.entries(APPROVED)) {
  const cssVal = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  const tsVal = ts.match(new RegExp(`${name}:\\s*"(#[0-9a-fA-F]{6})"`))?.[1];
  if (cssVal?.toUpperCase() !== hex) report(TOKENS, 0, `--color-${name} is ${cssVal}, expected ${hex}`);
  if (tsVal?.toUpperCase() !== hex) report("src/lib/brand-colors.ts", 0, `${name} is ${tsVal}, expected ${hex}`);
}

const rel = (s) => s.split(sep).join("/");
if (violations.length) {
  console.error(`\n✗ AEVRYN brand audit: ${violations.length} violation(s)\n`);
  for (const v of violations) console.error("  " + rel(v));
  console.error("");
  process.exit(1);
}
console.log(`✓ AEVRYN brand audit passed (${files.length} files)`);
