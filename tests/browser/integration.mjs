// Stage 5e integration checks. Usage: node integration.mjs <baseUrl>
import { launch, ROUTES, SERVICES as SVC, UNAPPROVED, UNAPPROVED_COPY, UNPUBLISHED } from "./shared.mjs";
import { readdirSync } from "node:fs";
import { join } from "node:path";
const base = process.argv[2];
const PROJ = ["earo ai", "script assist", "dr. reddy", "dr reddy", "teamsync", "archverse", "pfizer", "eirgrid"];
const SLUGS = ["earo-ai", "script-assist", "dr-reddys", "teamsync-ai", "archverse", "pfizer", "eirgrid"];
let pass = 0,
  fail = 0;
const notes = [];
const sect = (t) => console.log(`\n== ${t}`);
const check = (n, ok, d = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`);
};
const b = await launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const nonGet = [];
const external = new Set();
const errs = [];
ctx.on("request", (r) => {
  if (r.method() !== "GET") nonGet.push(`${r.method()} ${r.url()}`);
  if (/^https?:/.test(r.url()) && !r.url().startsWith(base)) external.add(r.url());
});
page.on("pageerror", (e) => errs.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errs.push(m.text());
});

sect("routes, metadata, link crawl");
const links = new Map();
const titles = {},
  descs = {};
const assets = new Set();
const bodies = {};
for (const r of ROUTES) {
  const res = await page.goto(base + r, { waitUntil: "load" });
  await page.waitForTimeout(500);
  bodies[r] = await res.text();
  const i = await page.evaluate(() => ({
    t: document.title,
    d: document.querySelector("meta[name=description]")?.content,
    robots: document.querySelector("meta[name=robots]")?.content ?? "",
    canonical: document.querySelector("link[rel=canonical]")?.href ?? "",
    og: document.querySelectorAll('meta[property^="og:"]').length,
    lang: document.documentElement.lang,
    a: [...document.querySelectorAll("a")].map((a) => ({ h: a.getAttribute("href"), t: (a.getAttribute("aria-label") || a.textContent).trim().replace(/\s+/g, " ") })),
    s: [...document.querySelectorAll("script[src],link[href]")].map((e) => e.src || e.href),
  }));
  check(`${r} → 200, titled, described`, res.status() === 200 && !!i.t && !!i.d, i.t);
  const hidden = UNAPPROVED.includes(r);
  check(`${r} robots ${hidden ? "noindex" : "indexable"}`, /noindex/.test(i.robots) === hidden, i.robots || "(none)");
  (titles[i.t] ??= []).push(r);
  (descs[i.d] ??= []).push(r);
  i.s.forEach((x) => assets.add(x));
  if (!i.canonical) notes.push(`no canonical: ${r}`);
  if (!i.og) notes.push(`no og tags: ${r}`);
  for (const a of i.a) {
    if (!links.has(a.h)) links.set(a.h, new Set());
    links.get(a.h).add(r);
    if (!a.t) notes.push(`empty link text on ${r}: ${a.h}`);
  }
}
check(
  "every title unique",
  Object.values(titles).every((x) => x.length === 1),
  JSON.stringify(Object.entries(titles).filter(([, v]) => v.length > 1)),
);
check(
  "every description unique",
  Object.values(descs).every((x) => x.length === 1),
  JSON.stringify(Object.entries(descs).filter(([, v]) => v.length > 1)),
);
const placeholders = [...links.keys()].filter((h) => !h || h === "#" || /^javascript:/.test(h));
check("no empty, '#' or javascript: links", placeholders.length === 0, placeholders.join());
const internal = [...links.keys()].filter((h) => h?.startsWith("/"));
const bad = [];
for (const h of internal) {
  const r = await ctx.request.get(base + h);
  if (r.status() !== 200) bad.push(`${h} ${r.status()} from ${[...links.get(h)].join(",")}`);
}
check(`all ${internal.length} distinct internal destinations return 200`, bad.length === 0, bad.join(" | "));
const badHash = [];
for (const r of ROUTES) {
  await page.goto(base + r);
  badHash.push(
    ...(await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .filter((a) => !document.getElementById(a.getAttribute("href").slice(1)))
        .map((a) => location.pathname + a.getAttribute("href")),
    )),
  );
}
check("every in-page #anchor has a target", badHash.length === 0, badHash.join());
const ext = [...links.keys()].filter((h) => h && !/^[/#]/.test(h));
check("no external, mailto or tel links", ext.length === 0, ext.join());
const orphan = ROUTES.filter((r) => !links.has(r));
check("every route reachable by a link", orphan.length === 0, orphan.join());
check("/system not linked from public pages", !links.has("/system"));
console.log("  destinations: " + internal.sort().join("  "));

sect("sitemap and robots.txt");
const sm = await (await ctx.request.get(base + "/sitemap.xml")).text();
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const want = ROUTES.filter((r) => !UNAPPROVED.includes(r));
check("sitemap = exactly the 15 indexable routes", locs.length === 15 && want.every((w) => locs.includes(w)), `${locs.length} entries`);
check("unapproved pages and /system absent", !locs.some((l) => [...UNAPPROVED, ...UNPUBLISHED, "/system"].some((p) => l === p || l.startsWith(`${p}/`))));
check("no /work/* or /insights/* entries", !locs.some((l) => /^\/(work|insights)\/./.test(l)));
const rb = await (await ctx.request.get(base + "/robots.txt")).text();
check("robots.txt blocks nothing, so crawlers can read every noindex", !/Disallow: \S/.test(rb) && /Allow: \//.test(rb) && /Sitemap:/.test(rb), rb.replace(/\n+/g, " | "));
const sysHtml = await (await ctx.request.get(base + "/system")).text();
check("/system is noindex", /name="robots" content="noindex/.test(sysHtml));

sect("client-side navigation: footer, menu, header");
await page.goto(base + "/", { waitUntil: "load" });
const foot = await page.evaluate(() => [...document.querySelectorAll("footer a")].map((a) => a.getAttribute("href")).filter((h) => h.startsWith("/")));
check("footer has 6 studio + 8 service + privacy + terms + home links", foot.length === 17, String(foot.length));
for (const h of foot) {
  await page.goto(base + (h === "/" ? "/about" : "/"), { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.locator(`footer a[href="${h}"]`).click();
  await page.waitForURL(base + h, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(900);
  const s = await page.evaluate(() => ({ p: location.pathname, y: scrollY, h1: document.querySelector("h1")?.textContent?.slice(0, 40), t: document.title }));
  check(`footer → ${h}`, s.p === h && s.y < 5 && !!s.h1 && !/404/.test(s.t), `h1 "${s.h1}", scrollY ${s.y}`);
}
await page.goto(base + "/about", { waitUntil: "load" });
await page.evaluate(() => scrollTo(0, 1e6));
await page.waitForTimeout(400);
await page.locator('footer a[href="#top"]').click();
await page.waitForTimeout(1800);
check("footer Back to top", (await page.evaluate(() => scrollY)) < 5);
for (const l of ["Home", "About", "Services", "Work", "Approach", "Insights", "Contact"]) {
  await page.goto(base + (l === "About" ? "/work" : "/about"), { waitUntil: "load" });
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.waitForTimeout(1500);
  await page.getByRole("dialog").getByRole("link", { name: l, exact: true }).first().click();
  const t = l === "Home" ? "/" : "/" + l.toLowerCase();
  await page.waitForURL(base + t, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1300);
  check(`menu → ${l}`, new URL(page.url()).pathname === t && (await page.getByRole("dialog").count()) === 0, page.url().replace(base, ""));
}
for (const s of SVC) {
  await page.goto(base + "/about", { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.waitForTimeout(1400);
  await page.getByRole("button", { name: /Show the eight service divisions/ }).click();
  await page.waitForTimeout(800);
  await page.getByRole("dialog").locator(`a[href="/services/${s}"]`).click();
  await page.waitForURL(`${base}/services/${s}`, { timeout: 8000 }).catch(() => {});
  check(`menu submenu → ${s}`, page.url().endsWith(`/services/${s}`));
}
await page.goto(base + "/work", { waitUntil: "load" });
await page.locator('header a[href="/contact"]').click();
await page.waitForURL(base + "/contact");
check("header 'Start a project' → /contact", true);
await page.goBack();
await page.waitForTimeout(800);
check("browser Back returns to the previous page", page.url().endsWith("/work") && (await page.locator("h1").count()) === 1);

sect("preselection by real clicks");
for (const s of SVC) {
  await page.goto(`${base}/services/${s}`, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const link = page.locator(`main a[href="/contact?service=${s}"]`);
  const n = await link.count();
  const plain = await page.locator('main a[href="/contact"]').count();
  await link.last().click();
  await page.waitForURL(`**/contact?service=${s}`);
  await page.waitForTimeout(900);
  const pt = await page.evaluate(() => document.querySelector("input[name=projectType]:checked")?.id);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(700);
  const dv = await page.evaluate(() => [...document.querySelectorAll("input[name=divisions]:checked")].map((e) => e.id));
  check(`${s} → project type and discipline preselected`, pt === `pt-${s}` && dv.join() === `dv-${s}`, `${n} link(s), ${plain} without param; ${pt}; ${dv}`);
}
for (const set of [["branding"], ["technology-ai", "branding"], ["product-design", "media-production", "business-launch"], SVC, []]) {
  await page.goto(base + "/approach", { waitUntil: "load" });
  await page.waitForTimeout(500);
  const boxes = page.locator('fieldset input[type="checkbox"]');
  for (const s of set) {
    await boxes.nth(SVC.indexOf(s)).focus();
    await page.keyboard.press("Space");
  }
  await page.getByRole("link", { name: "Continue to enquiry" }).click();
  await page.waitForURL("**/contact**");
  await page.waitForTimeout(900);
  const pt = await page.evaluate(() => document.querySelector("input[name=projectType]:checked")?.id ?? null);
  const note = await page.evaluate(() => document.body.innerText.includes("Pre-selected"));
  if (!pt) await page.locator('label[for="pt-not-sure"]').click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(700);
  const dv = await page.evaluate(() => [...document.querySelectorAll("input[name=divisions]:checked")].map((e) => e.id.slice(3)));
  check(
    `approach [${set.length}] → contact carries ${set.join("+") || "nothing"}`,
    dv.join() === SVC.filter((s) => set.includes(s)).join() && pt === (set.length === 1 ? `pt-${set[0]}` : null),
    `type ${pt}, note ${note}`,
  );
}

sect("publication gates");
for (const s of [...SLUGS, "dr-reddy-s", "Pfizer", "EARO%20AI"])
  for (const p of ["/work/"]) {
    const r = await ctx.request.get(base + p + s);
    const t = await r.text();
    check(
      `${p}${s} → 404, page text names nothing`,
      r.status() === 404 &&
        !PROJ.some((x) =>
          t
            .replace(/<script[\s\S]*?<\/script>/g, "")
            .toLowerCase()
            .includes(x),
        ),
      String(r.status()),
    );
  }
for (const s of ["designer", "open-application", "draft"]) {
  const r = await ctx.request.get(`${base}/careers/${s}`);
  check(`/careers/${s} → 404`, r.status() === 404, String(r.status()));
}
for (const s of ["hello-world", "design", "technology-ai", "studio-notes", "draft"]) {
  const r = await ctx.request.get(`${base}/insights/${s}`);
  check(`/insights/${s} → 404`, r.status() === 404, String(r.status()));
}

sect("unapproved names in everything served (case-insensitive, incl. slugs)");
const hit = [];
const scan = (w, t) => {
  const l = t.toLowerCase().replace(/&#x27;|&#39;|’/g, "'");
  for (const n of [...PROJ, ...SLUGS]) if (l.includes(n)) hit.push(`${w}: ${n}`);
};
for (const r of [...ROUTES, "/system", "/no-such-page"]) {
  scan(r, bodies[r] ?? (await (await ctx.request.get(base + r)).text()));
  const rsc = await ctx.request.get(base + r, { headers: { RSC: "1" } });
  scan(r + " (RSC)", await rsc.text());
}
const js = new Set([...assets].filter((u) => u.startsWith(base)));
const st = join(import.meta.dirname, "..", "..", ".next", "static");
let nf = 0;
for (const f of readdirSync(st, { recursive: true }))
  if (/\.(js|css|json|map)$/.test(f)) {
    nf++;
    scan(f, await (await ctx.request.get(`${base}/_next/static/${f.replace(/\\/g, "/")}`)).text());
  }
scan("sitemap", sm);
scan("robots", rb);
check(`no names in ${ROUTES.length + 2} pages + RSC payloads and ${nf} static files (+${js.size} linked assets)`, hit.length === 0, hit.slice(0, 8).join(" | "));
const maps = readdirSync(st, { recursive: true }).filter((f) => f.endsWith(".map"));
check("no source maps served", maps.length === 0, String(maps.length));
for (const t of ["take over an existing", "guarantee results"]) check(`held-back FAQ "${t}" not served`, !Object.values(bodies).some((x) => x.includes(t)));

sect("internal files stay private");
for (const f of ["/brand/references/aevryn-brand-board.jpeg", "/brand/references/aevryn-primary-logo-reference.jpeg", "/docs/brand-references/aevryn-brand-board.jpeg"]) {
  const r = await ctx.request.get(base + f);
  check(`${f} → 404`, r.status() === 404, String(r.status()));
}

sect("Careers and Partners are unpublished");
for (const p of UNPUBLISHED) {
  const res = await ctx.request.get(base + p);
  const html = await res.text();
  check(`${p} → 404, noindex, no unapproved copy`, res.status() === 404 && /name="robots" content="noindex/.test(html) && !UNAPPROVED_COPY.test(html), String(res.status()));
  const rsc = await ctx.request.get(base + p, { headers: { RSC: "1" } });
  check(`${p} data payload: no unapproved copy`, !UNAPPROVED_COPY.test(await rsc.text()), String(rsc.status()));
  check(`${p} share image → 404`, (await ctx.request.get(`${base}/og${p}`)).status() === 404);
  check(`${p} linked from no page`, ![...links.keys()].some((h) => h?.startsWith(p)));
}
const copyHits = [];
for (const f of readdirSync(st, { recursive: true }))
  if (/\.(js|css|json)$/.test(f)) {
    const t = await (await ctx.request.get(`${base}/_next/static/${f.replace(/\\/g, "/")}`)).text();
    if (UNAPPROVED_COPY.test(t)) copyHits.push(`${f}: ${t.match(UNAPPROVED_COPY)[0]}`);
  }
for (const [r, t] of Object.entries(bodies)) if (UNAPPROVED_COPY.test(t)) copyHits.push(`${r}: ${t.match(UNAPPROVED_COPY)[0]}`);
check("unapproved copy is in no page and no public script", copyHits.length === 0, copyHits.slice(0, 6).join(" | "));

sect("theme");
await page.goto(base + "/", { waitUntil: "load" });
const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const a0 = await bg();
await page.locator("header button[title]").click();
await page.waitForTimeout(900);
const a1 = await bg();
await page.goto(base + "/about", { waitUntil: "load" });
await page.waitForTimeout(900);
const a2 = await bg();
check("toggle changes theme and persists across pages", a0 !== a1 && a1 === a2, `${a0} → ${a1} → ${a2}`);

sect("network");
check("no non-GET request in the entire run", nonGet.length === 0, nonGet.slice(0, 3).join());
check("no third-party request in the entire run", external.size === 0, [...external].slice(0, 5).join());
check("no console or page errors", errs.length === 0, [...new Set(errs)].slice(0, 5).join(" | "));
const hd = (await ctx.request.get(base + "/contact")).headers();
check("security headers present", !!hd["x-content-type-options"] && !!hd["x-frame-options"] && !!hd["referrer-policy"] && !!hd["permissions-policy"]);
console.log("\nNOTES\n  " + [...new Set(notes)].join("\n  "));
console.log(`\nINTEGRATION — PASS: ${pass}  FAIL: ${fail}`);
await b.close();
