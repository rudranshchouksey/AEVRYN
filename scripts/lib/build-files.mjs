/**
 * Locate production build output, wherever the toolchain put it.
 * Local Turbopack builds write CSS to .next/static/chunks; other
 * environments (e.g. Vercel's build image) may use a different layout, so
 * we search the whole production output recursively instead of hard-coding
 * a folder. Development (.next/dev) and cache folders are excluded.
 */
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set(["cache", "dev", "node_modules", "types"]);

export function buildRoots(root = process.cwd()) {
  return [join(root, ".next"), join(root, ".vercel", "output")].filter((p) => existsSync(p));
}

export function findBuildFiles(pattern, root = process.cwd()) {
  const out = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      if (SKIP.has(name)) continue;
      const p = join(dir, name);
      let st;
      try {
        st = statSync(p);
      } catch {
        continue;
      }
      if (st.isDirectory()) walk(p);
      else if (pattern.test(name)) out.push(p);
    }
  };
  buildRoots(root).forEach(walk);
  return out;
}
