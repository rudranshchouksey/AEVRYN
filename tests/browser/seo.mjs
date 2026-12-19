// Metadata, canonicals, structured data, sitemap, robots, share images,
// manifest and security headers. Usage: node seo.mjs <baseUrl> <outDir>
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, ROUTES, SERVICES, UNAPPROVED } from "./shared.mjs";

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
const page = await browser.newPage();
const read = async (path) => {
  const res = await page.goto(base + path, { waitUntil: "domcontentloaded" });
  const d = await page.evaluate(() => {
    const all = (s, a = "content") => [...document.querySelectorAll(s)].map((e) => e.getAttribute(a));
    const meta = (k) => all(`meta[property="${k}"],meta[name="${k}"]`);
    return {
      title: document.title,
      description: meta("description"),
      robots: meta("robots"),
      canonical: all("link[rel=canonical]", "href"),
      og: Object.fromEntries(["title", "description", "url", "image", "image:width", "image:height", "image:alt", "type", "site_name", "locale"].map((k) => [k, meta(`og:${k}`)])),
      tw: Object.fromEntries(["card", "title", "description", "image"].map((k) => [k, meta(`twitter:${k}`)])),
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
      h1: document.querySelectorAll("h1").length,
      crumbs: [...document.querySelectorAll('nav[aria-label="Breadcrumb"] li')].map((li) => li.textContent.replace(/^\//, "").trim()),
      manifest: all("link[rel=manifest]", "href"),
      icons: all("link[rel~=icon]", "href"),
    };
  });
  return { ...d, status: res.status(), headers: res.headers() };
};

// Local builds have no public address, so each page names the port it was rendered on. Ignored for localhost only.
const strip = (u) => u.replace(/\/$/, "").replace(/^(http:\/\/localhost):\d+/, "$1");
let origin;
const images = new Set();
for (const route of ROUTES) {
  const d = await read(route);
  origin ??= strip(new URL(d.canonical[0]).origin);
  const url = strip(origin + route);
  const one = (v) => v.length === 1 && !!v[0];
  check(`${route}: exactly one canonical, absolute and correct`, one(d.canonical) && strip(d.canonical[0]) === url, d.canonical.join());
  check(`${route}: every Open Graph tag present once`, Object.values(d.og).every(one));
  check(`${route}: og:url = canonical, og:title = title`, strip(d.og.url[0] ?? "") === url && d.og.title[0] === d.title, d.og.title[0]);
  check(`${route}: descriptions agree`, one(d.description) && d.og.description[0] === d.description[0] && d.tw.description[0] === d.description[0]);
  check(`${route}: X card complete`, d.tw.card[0] === "summary_large_image" && d.tw.image[0] === d.og.image[0] && d.tw.title[0] === d.title);
  const share = { "/": "home", "/privacy": "home", "/terms": "home" }[route] ?? route.split("/").at(-1);
  check(`${route}: uses its own share image`, new URL(d.og.image[0]).pathname === `/og/${share}`, d.og.image[0]);
  images.add(new URL(d.og.image[0]).pathname);

  let ld = [];
  try {
    ld = d.ld.map((t) => JSON.parse(t));
  } catch (e) {
    check(`${route}: structured data parses`, false, e.message);
  }
  check(`${route}: schema.org context on every block`, ld.length > 0 && ld.every((x) => x["@context"] === "https://schema.org"), `${ld.length} block(s)`);
  const graph = ld.flatMap((x) => x["@graph"] ?? [x]);
  const types = graph.map((x) => x["@type"]);
  const org = graph.find((x) => x["@type"] === "Organization");
  const site = graph.find((x) => x["@type"] === "WebSite");
  check(`${route}: Organization and WebSite, linked`, !!org && site?.publisher?.["@id"] === org["@id"]);
  const invented = ["address", "telephone", "email", "foundingDate", "sameAs", "logo", "numberOfEmployees"].filter((k) => graph.some((x) => k in x));
  check(`${route}: no unconfirmed company facts`, invented.length === 0, invented.join());
  check(`${route}: no job or article data without approved content`, !types.some((t) => /JobPosting|Article/.test(t)));
  if (route !== "/") {
    const list = graph.find((x) => x["@type"] === "BreadcrumbList")?.itemListElement ?? [];
    const good =
      list.length === d.crumbs.length && list.every((x, i) => x.position === i + 1 && x.name === d.crumbs[i] && (i === list.length - 1 || strip(x.item ?? "").startsWith(origin)));
    check(`${route}: breadcrumb data matches the visible trail`, good, list.map((x) => x.name).join(" / "));
  }
  if (route.startsWith("/services/")) {
    const s = graph.find((x) => x["@type"] === "Service");
    check(`${route}: Service data points to AEVRYN`, !!s && s.provider?.["@id"] === org["@id"] && strip(s.url ?? url) === url, s?.name);
  }
}

console.log("\n== canonical ignores query parameters");
for (const q of ["/contact?service=branding", "/contact?service=branding,technology-ai&utm_source=x"]) {
  const d = await read(q);
  check(`${q} → /contact`, strip(d.canonical[0]) === `${origin}/contact` && strip(d.og.url[0]) === `${origin}/contact`, d.canonical[0]);
}

console.log("\n== share images");
for (const path of images) {
  const res = await page.request.get(base + path);
  const body = await res.body();
  const png = body.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  const size = png ? `${body.readUInt32BE(16)}x${body.readUInt32BE(20)}` : "not PNG";
  check(
    `${path} is a 1200×630 PNG under 1 MB`,
    res.status() === 200 && /image\/png/.test(res.headers()["content-type"]) && size === "1200x630" && body.length < 1e6,
    `${size}, ${Math.round(body.length / 1024)} KB`,
  );
  writeFileSync(join(outDir, `${path.split("/").at(-1)}.png`), body);
}
check("one image for each page type", images.size === 7 + SERVICES.length, String(images.size));
check("unknown share image → 404", (await page.request.get(`${base}/og/unknown`)).status() === 404);

console.log("\n== sitemap, robots.txt, manifest, error page");
const xml = await (await page.request.get(`${base}/sitemap.xml`)).text();
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => strip(m[1]));
const want = ROUTES.filter((r) => !UNAPPROVED.includes(r)).map((r) => strip(origin + r));
check(
  "sitemap = exactly the indexable canonicals, no duplicates",
  locs.length === want.length && new Set(locs).size === locs.length && want.every((w) => locs.includes(w)),
  `${locs.length} entries`,
);
const robots = await (await page.request.get(`${base}/robots.txt`)).text();
check("robots.txt points to the sitemap on the same origin", strip(robots.match(/Sitemap: (\S+)/)?.[1] ?? "") === `${origin}/sitemap.xml`);
const manifest = await (await page.request.get(`${base}/manifest.webmanifest`)).json();
check("manifest names AEVRYN and its icon loads", manifest.name === "AEVRYN" && (await page.request.get(base + manifest.icons[0].src)).status() === 200);
const missing = await read("/no-such-page");
check("missing page: 404 and noindex", missing.status === 404 && missing.robots.some((r) => /noindex/.test(r)), missing.robots.join());
check(
  "/system: noindex",
  (await read("/system")).robots.some((r) => /noindex/.test(r)),
);

console.log("\n== security headers and policy");
const h = (await read("/")).headers;
const csp = h["content-security-policy"] ?? "";
for (const rule of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", "connect-src 'self'"])
  check(`CSP: ${rule}`, csp.includes(rule));
check("CSP: no eval, no wildcard, no outside host", !/unsafe-eval|\*|https?:/.test(csp), csp.slice(0, 90));
check(
  "X-Frame-Options DENY, nosniff, referrer, permissions, opener",
  h["x-frame-options"] === "DENY" &&
    h["x-content-type-options"] === "nosniff" &&
    !!h["referrer-policy"] &&
    !!h["permissions-policy"] &&
    h["cross-origin-opener-policy"] === "same-origin",
);
check("no server software header", !h["x-powered-by"]);
const blocked = await page.evaluate(async () => {
  const seen = [];
  document.addEventListener("securitypolicyviolation", (e) => seen.push(e.effectiveDirective));
  await fetch("https://example.invalid/").catch(() => {});
  const i = new Image();
  i.src = "https://example.invalid/x.png";
  const s = document.createElement("script");
  s.src = "https://example.invalid/x.js";
  document.head.append(s);
  await new Promise((r) => setTimeout(r, 500));
  return seen;
});
check(
  "browser really blocks outside requests, images and scripts",
  ["connect-src", "img-src", "script-src-elem"].every((d) => blocked.includes(d)),
  blocked.join(),
);
const framed = await browser.newPage();
await framed.route("http://framer.test/", (r) => r.fulfill({ contentType: "text/html", body: `<iframe src="${base}/"></iframe>` }));
await framed.goto("http://framer.test/");
await framed.waitForTimeout(1500);
check(
  "another site cannot frame the page",
  !(await framed
    .frames()[1]
    ?.evaluate(() => !!document.querySelector("header a"))
    .catch(() => false)),
);

await browser.close();
console.log(`SEO — PASS: ${pass}  FAIL: ${fail}`);
