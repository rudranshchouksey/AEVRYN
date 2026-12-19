// Read-only check of a deployed site: forms in preview, nothing sent, no test
// data or credentials in anything served. Usage: node live-check.mjs <url> <outDir>
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { launch, ROUTES, UNAPPROVED_COPY, UNAPPROVED, UNPUBLISHED } from "./shared.mjs";

const [, , base, outDir] = process.argv;
mkdirSync(outDir, { recursive: true });
let pass = 0;
let fail = 0;
const check = (name, ok, detail = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const sent = [];
const outside = new Set();
const errors = [];
const texts = new Map();
await ctx.route("**/*", (route) => {
  // Belt and braces: a request that could change anything is recorded AND stopped.
  if (route.request().method() === "GET") return route.continue();
  sent.push(`${route.request().method()} ${route.request().url()}`);
  return route.abort();
});
ctx.on("response", async (r) => {
  if (!r.url().startsWith(base)) return void outside.add(r.url());
  if (/html|javascript|json|css|x-component|xml/.test(r.headers()["content-type"] ?? "")) texts.set(r.url(), await r.text().catch(() => ""));
});
const page = await ctx.newPage();
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
for (const r of ROUTES) {
  const res = await page.goto(base + r, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const noindex = await page.evaluate(() => /noindex/.test(document.querySelector("meta[name=robots]")?.content ?? ""));
  check(`${r} → 200, ${UNAPPROVED.includes(r) ? "noindex" : "indexable"}`, res.status() === 200 && noindex === UNAPPROVED.includes(r));
}
const bad =
  /FIXTURE|fixture\.person|Live Test|live\.test@|form\.test@|127\.0\.0\.|mock-?webhook|ENQUIRY_WEBHOOK|FORMS_SIGNING|UPSTASH|x-aevryn-signature|aevryn:(rate|sent)|hooks\.example\.com|EARO AI|Script Assist|Dr\. Reddy|TeamSync|Archverse|Pfizer|EirGrid/;
const hits = [...texts].filter(([, t]) => bad.test(t)).map(([u, t]) => `${u}: ${t.match(bad)[0]}`);
check(`no test data, setting name, secret or unapproved client name in ${texts.size} served files`, texts.size > 40 && hits.length === 0, hits.slice(0, 5).join(" | "));
for (const f of ["/.env", "/.env.example", "/docs/live-forms.md", "/tests/fixtures/run.mjs", "/brand/references/aevryn-brand-board.jpeg"])
  check(`${f} → 404`, (await ctx.request.get(base + f)).status() === 404);

const finish = async (path, steps) => {
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(1000);
  check(`${path}: preview notice shown`, /nothing will be sent/.test(await page.locator("form").innerText()));
  await steps();
  await page.locator("form h3", { hasText: "Nothing has been sent." }).waitFor({ timeout: 8000 });
  check(`${path}: completing it ends in "Nothing has been sent."`, true);
  await page.locator("form").screenshot({ path: join(outDir, `live${path.replace("/", "-")}.png`) });
};
const go = async () => {
  await page.locator('form button[type="submit"]').click();
  await page.waitForTimeout(600);
};
await finish("/contact", async () => {
  await page.locator('label[for="pt-branding"]').click();
  await go();
  await go();
  await page.locator("#f-description").fill("Preview check only. This text never leaves the browser.");
  await go();
  for (const [k, v] of [
    ["name", "Preview"],
    ["email", "preview@example.com"],
    ["country", "India"],
  ])
    await page.locator(`#f-${k}`).fill(v);
  await go();
  await go();
});
for (const p of UNPUBLISHED) {
  const res = await ctx.request.get(base + p);
  check(`${p} → 404 with no unapproved copy`, res.status() === 404 && !UNAPPROVED_COPY.test(await res.text()), String(res.status()));
}
check("nothing was sent: no request other than GET was attempted", sent.length === 0, sent.join());
check("no third-party request", outside.size === 0, [...outside].slice(0, 3).join());
check("no console or page errors", errors.length === 0, [...new Set(errors)].slice(0, 3).join(" | "));
await browser.close();
console.log(`LIVE SITE — PASS: ${pass}  FAIL: ${fail}`);
process.exit(fail ? 1 : 0);
