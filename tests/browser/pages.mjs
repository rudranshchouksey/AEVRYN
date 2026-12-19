// Stage 4 page suite. Usage: node pages.mjs <baseUrl> <outDir> <path> [path...]
// Optional per-path interaction checks live in ./page-checks.mjs (exports default map path → async fn).
import { launch } from "./shared.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import extra from "./page-checks.mjs";

const [, , base, outDir, ...paths] = process.argv;
mkdirSync(outDir, { recursive: true });

const PROJECTS = ["EARO AI", "Script Assist", "Dr. Reddy", "TeamSync AI", "Archverse", "Pfizer", "EirGrid"];

const browser = await launch();
const runs = [
  { name: "desktop", scheme: "light", ctx: { viewport: { width: 1440, height: 900 } } },
  { name: "desktop", scheme: "dark", ctx: { viewport: { width: 1440, height: 900 } } },
  { name: "tablet", scheme: "light", ctx: { viewport: { width: 834, height: 1112 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "tablet", scheme: "dark", ctx: { viewport: { width: 834, height: 1112 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "mobile", scheme: "light", reduced: true, ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce" } },
  { name: "mobile", scheme: "light", ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "mobile", scheme: "dark", ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "desktop", scheme: "light", reduced: true, ctx: { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" } },
];
const wait = (p, ms) => p.waitForTimeout(ms);
const results = [];

for (const path of paths) {
  const slug = path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "_");
  for (const run of runs) {
    const tag = `${run.name}-${run.reduced ? "reduced" : run.scheme}`;
    const ctx = await browser.newContext({ ...run.ctx, colorScheme: run.scheme });
    const page = await ctx.newPage();
    const r = { id: `${path} ${tag}`, checks: [], errors: [], notFound: new Set() };
    const check = (n, ok, d = "") => r.checks.push(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`);
    page.on("console", (m) => {
      if (["error", "warning"].includes(m.type())) r.errors.push(`[${m.type()}] ${m.text().slice(0, 220)}`);
    });
    page.on("pageerror", (e) => r.errors.push(`[pageerror] ${e.message.slice(0, 220)}`));
    page.on("response", (res) => {
      if (res.status() === 404) r.notFound.add(new URL(res.url()).pathname);
    });
    const dir = join(outDir, slug, tag);
    mkdirSync(dir, { recursive: true });

    const resp = await page.goto(base + path, { waitUntil: "load" });
    check("HTTP 200", resp.status() === 200, String(resp.status()));
    await page.evaluate(() => document.fonts.ready);
    await wait(page, 2200);

    const st = await page.evaluate((PROJECTS) => {
      const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
      const text = document.body.innerText;
      return {
        h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.replace(/\s+/g, " ").trim()),
        labelled: [...document.querySelectorAll("main section[aria-labelledby]")].every((s) => document.getElementById(s.getAttribute("aria-labelledby"))),
        sections: document.querySelectorAll("main section[aria-labelledby]").length,
        dupIds: ids.filter((x, i) => ids.indexOf(x) !== i),
        crumb: !!document.querySelector('nav[aria-label="Breadcrumb"] [aria-current="page"]'),
        leaked: PROJECTS.filter((n) => text.includes(n) || document.documentElement.innerHTML.includes(n)),
        headingSkips: (() => {
          const hs = [...document.querySelectorAll("main h1, main h2, main h3, main h4")].map((h) => +h.tagName[1]);
          return hs.some((l, i) => i > 0 && l - hs[i - 1] > 1);
        })(),
      };
    }, PROJECTS);
    check("exactly one h1", st.h1.length === 1, st.h1.join(" | "));
    check(`all ${st.sections} sections labelled`, st.labelled && st.sections > 0);
    check("no duplicate ids", st.dupIds.length === 0, st.dupIds.join(","));
    check("no heading level skips", !st.headingSkips);
    check("no unpublished project names rendered", st.leaked.length === 0, st.leaked.join(","));
    if (path !== "/") check("breadcrumb with current page", st.crumb);

    // Walk sections: screenshot each; track overflow
    await page.screenshot({ path: join(dir, "00-opening.png") });
    const count = await page.evaluate(() => document.querySelectorAll("main section[aria-labelledby]").length);
    let maxOverflow = 0;
    for (let i = 1; i < count; i++) {
      await page.evaluate((i) => document.querySelectorAll("main section[aria-labelledby]")[i].scrollIntoView({ block: "start" }), i);
      await wait(page, 1100);
      maxOverflow = Math.max(maxOverflow, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
      const id = await page.evaluate((i) => document.querySelectorAll("main section[aria-labelledby]")[i].getAttribute("aria-labelledby"), i);
      await page.screenshot({ path: join(dir, `${String(i).padStart(2, "0")}-${id.replace(/-title$/, "")}.png`) });
    }
    check("no horizontal overflow", maxOverflow <= 0, `max ${maxOverflow}px`);

    // FAQ: open the first question with the keyboard
    const faq = page.locator("dl dt button").first();
    if (await faq.count()) {
      await faq.scrollIntoViewIfNeeded();
      await faq.focus();
      await page.keyboard.press("Enter");
      await wait(page, 700);
      const f = await page.evaluate(() => {
        const b = document.querySelector("dl dt button");
        const p = document.getElementById(b.getAttribute("aria-controls") || "");
        return { exp: b.getAttribute("aria-expanded"), text: p?.textContent?.length ?? 0 };
      });
      check("FAQ opens via keyboard", f.exp === "true" && f.text > 20, JSON.stringify(f));
      await page.keyboard.press("Enter");
      await wait(page, 500);
      check("FAQ closes via keyboard", (await page.evaluate(() => document.querySelector("dl dt button").getAttribute("aria-expanded"))) === "false");
    }

    if (extra[path]) await extra[path]({ page, check, run, dir, wait });

    // Internal links: service routes must resolve now (not prefetched 404s)
    const svc404 = [...r.notFound];
    check("no request of any kind returned 404", svc404.length === 0, svc404.join(","));

    results.push(r);
    await ctx.close();
  }
}
await browser.close();

let pass = 0,
  fail = 0;
for (const r of results) {
  const fails = r.checks.filter((c) => c.startsWith("FAIL"));
  pass += r.checks.length - fails.length;
  fail += fails.length;
  if (fails.length || r.errors.length) {
    console.log(`\n== ${r.id}`);
    fails.forEach((c) => console.log("  " + c));
    [...new Set(r.errors)].forEach((e) => console.log("  " + e));
  }
}
console.log(`\nTOTAL PASS: ${pass}  FAIL: ${fail}  (${results.length} page×viewport runs)`);
