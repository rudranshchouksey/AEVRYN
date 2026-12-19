// Stage 3 homepage tests. Usage: node home.mjs <baseUrl> <outDir>
import { launch } from "./shared.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const [, , base, outDir] = process.argv;
mkdirSync(outDir, { recursive: true });
const browser = await launch();

const runs = [
  { name: "desktop", scheme: "light", ctx: { viewport: { width: 1440, height: 900 } } },
  { name: "desktop", scheme: "dark", ctx: { viewport: { width: 1440, height: 900 } } },
  { name: "tablet", scheme: "light", ctx: { viewport: { width: 834, height: 1112 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "mobile", scheme: "light", ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "mobile", scheme: "dark", ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: "desktop", scheme: "light", reduced: true, ctx: { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" } },
];
const SECTIONS = ["hero-title", "philosophy-title", "capabilities-title", "work-title", "approach-title", "founders-title", "invitation-title"];
const TAGLINE = "Made by two. Seen by everyone.";
const wait = (p, ms) => p.waitForTimeout(ms);
const out = [];

for (const run of runs) {
  const tag = `${run.name}-${run.reduced ? "reduced" : run.scheme}`;
  const ctx = await browser.newContext({ ...run.ctx, colorScheme: run.scheme });
  const page = await ctx.newPage();
  const r = { tag, checks: [], errors: [] };
  const check = (n, ok, d = "") => r.checks.push(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`);
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) r.errors.push(`[${m.type()}] ${m.text().slice(0, 240)}`);
  });
  page.on("pageerror", (e) => r.errors.push(`[pageerror] ${e.message}`));
  const shot = (n, full = false) => page.screenshot({ path: join(outDir, `${tag}-${n}.png`), fullPage: full });

  await page.goto(base + "/", { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await wait(page, 2600);

  // Structure
  const st = await page.evaluate(() => ({
    h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()),
    h2: [...document.querySelectorAll("main h2")].map((h) => h.textContent.trim().replace(/\s+/g, " ")),
    heroText: document.querySelector('section[aria-labelledby="hero-title"]')?.textContent ?? "",
    placeholders: document.querySelectorAll("[data-placeholder]").length,
    labelled: [...document.querySelectorAll("main section[aria-labelledby]")].every((s) => document.getElementById(s.getAttribute("aria-labelledby"))),
    dupIds: (() => {
      const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
      return ids.filter((x, i) => ids.indexOf(x) !== i);
    })(),
  }));
  check("exactly one h1 with approved headline", st.h1.length === 1 && st.h1[0].replace(/\s+/g, " ") === "An idea is only the beginning.", JSON.stringify(st.h1));
  check("hero shows exact tagline", st.heroText.includes(TAGLINE));
  check("7 labelled sections, all labels resolve", st.labelled);
  check("no duplicate ids", st.dupIds.length === 0, st.dupIds.join(","));
  check("all placeholders labelled as placeholders", st.placeholders === 3, `${st.placeholders} placeholders`);
  if (run.name === "desktop" && run.scheme === "light" && !run.reduced) r.outline = st.h2;

  // Header controls per breakpoint
  const hdr = await page.evaluate(() => {
    const vis = (el) => !!el && el.getBoundingClientRect().width > 0;
    const h = document.querySelector("header");
    return { cta: vis([...h.querySelectorAll("a")].find((a) => a.textContent.includes("Start a project"))), toggle: vis(h.querySelector("button[title]")) };
  });
  if (run.name === "mobile") check("phone header shows only wordmark + Menu", !hdr.cta && !hdr.toggle, JSON.stringify(hdr));
  else check("header shows Start a project + theme toggle", hdr.cta && hdr.toggle, JSON.stringify(hdr));

  // Hero
  await shot("01-hero");

  // Walk every section; screenshot; check overflow along the way
  let maxOverflow = 0;
  for (const [i, id] of SECTIONS.entries()) {
    if (i === 0) continue;
    await page.evaluate((id) => document.getElementById(id).closest("section").scrollIntoView({ block: "start" }), id);
    await wait(page, 1300);
    maxOverflow = Math.max(maxOverflow, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
    await shot(`0${i + 1}-${id.replace("-title", "")}`);
  }
  check("no horizontal page overflow at any section", maxOverflow <= 0, `max ${maxOverflow}px`);

  // Philosophy frame widen: open fully once scrolled in (motion) / never clipped (reduced)
  const clip = await page.evaluate(() => getComputedStyle(document.querySelector('section[aria-labelledby="philosophy-title"]')).clipPath);
  check(
    run.reduced ? "philosophy unclipped under reduced motion" : "philosophy frame fully open when scrolled past",
    run.reduced ? /^(none|inset\(0%( 0%)*( round 0px)?\))$/.test(clip) : /inset\(0(px|%)?( 0(px|%)?)*( round 0px)?\)|none/.test(clip),
    clip,
  );

  // Capabilities interaction
  const desktopUI = run.name === "desktop";
  await page.evaluate(() => document.getElementById("capabilities-title").closest("section").scrollIntoView());
  await wait(page, 600);
  if (desktopUI) {
    const tabs = page.getByRole("tab");
    check("8 service tabs", (await tabs.count()) === 8);
    await tabs.first().focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await wait(page, 700);
    const sel = await page.evaluate(() => ({
      selected: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
      panel: document.getElementById("svc-panel")?.textContent,
      focus: document.activeElement?.getAttribute("role"),
    }));
    check("ArrowDown moves selection + focus (roving tabs)", /Branding/.test(sel.selected ?? "") && sel.focus === "tab", sel.selected);
    check("panel shows selected division + link", /A name is a promise/.test(sel.panel ?? "") && /Explore Branding/.test(sel.panel ?? ""));
    await page.getByRole("tab", { name: /Media & Content/ }).hover();
    await wait(page, 900);
    const hov = await page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.textContent);
    check("hover selects division", /Media/.test(hov ?? ""), hov);
    await page.locator("#svc-panel").scrollIntoViewIfNeeded();
    await shot("03b-capabilities-interaction");
  } else {
    const btns = page.locator("ol.lg\\:hidden > li > h3 > button");
    check("8 accordion chapters", (await btns.count()) === 8);
    await btns.nth(3).click();
    await wait(page, 800);
    const acc = await page.evaluate(() => [...document.querySelectorAll("ol.lg\\:hidden > li > h3 > button")].map((b) => b.getAttribute("aria-expanded")));
    check("tapping a chapter opens it and closes the previous", acc.filter((x) => x === "true").length === 1 && acc[3] === "true", acc.join(","));
    await btns.nth(3).scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -80));
    await wait(page, 300);
    await shot("03b-capabilities-interaction");
  }

  // Gallery
  await page.evaluate(() => document.getElementById("work-title").closest("section").scrollIntoView());
  await wait(page, 700);
  const gallery = await page.locator('ul[aria-label="Selected projects"]').count();
  if (!gallery) {
    const t = await page.evaluate(() => {
      const s = document.querySelector('section[aria-labelledby="work-title"]');
      return { t: s.innerText, a: [...s.querySelectorAll("a")].map((a) => a.getAttribute("href")).join(), img: s.querySelectorAll("img,[data-placeholder]").length };
    });
    check(
      "no approved projects → exact pending message, no cards or imagery",
      t.t.includes("Case studies are taking shape. More of our work will be revealed soon.") && t.a === "/services" && t.img === 0,
      JSON.stringify(t.a),
    );
  }
  const pinned = await page.evaluate(() => !!document.querySelector('section[aria-labelledby="work-title"] .sticky'));
  const expectPinned = !!gallery && run.name === "desktop" && !run.reduced;
  if (gallery) check(`gallery mode = ${expectPinned ? "pinned" : "native swipe"}`, pinned === expectPinned);
  if (pinned) {
    const sec = await page.evaluate(() => {
      const s = document.querySelector('section[aria-labelledby="work-title"]');
      return { top: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight };
    });
    await page.evaluate((y) => window.scrollTo(0, y), sec.top + (sec.h - 900) * 0.55);
    await wait(page, 900);
    const tx = await page.evaluate(() => getComputedStyle(document.querySelector('ul[aria-label="Selected projects"]')).transform);
    check("vertical scroll translates the track", tx !== "none" && !/, 0, 0\)$/.test(tx), tx);
    await shot("04b-work-midscroll");
    // Keyboard reaches the last card and brings it into view
    await page.locator('ul[aria-label="Selected projects"] a').last().focus();
    await wait(page, 800);
    const vis = await page.evaluate(() => {
      const b = document.activeElement.getBoundingClientRect();
      return { l: Math.round(b.left), r: Math.round(b.right), w: innerWidth };
    });
    check("focused last card is scrolled on-screen", vis.l >= 0 && vis.r <= vis.w + 1, JSON.stringify(vis));
  } else if (gallery) {
    const sc = page.locator('ul[aria-label="Selected projects"]');
    const before = await sc.evaluate((el) => el.scrollLeft);
    await page.getByRole("button", { name: "Next projects" }).click();
    await wait(page, 900);
    const after = await sc.evaluate((el) => el.scrollLeft);
    const prevDisabled = before === 0;
    check("Next button scrolls the gallery", after > before, `${before} → ${after}`);
    check("Previous disabled at start", prevDisabled);
    await shot("04b-work-swiped");
  }

  // Approach: active step advances with scroll
  await page.evaluate(() => {
    const ol = document.querySelector('section[aria-labelledby="approach-title"] ol');
    window.scrollTo(0, ol.getBoundingClientRect().top + scrollY + ol.offsetHeight * 0.65 - innerHeight * 0.6);
  });
  await wait(page, 900);
  const step = await page.evaluate(() => document.querySelector('[aria-current="step"] h3')?.textContent);
  check("approach marks current step as you scroll", !!step && step !== "Discover", step);
  await shot("05b-approach-progress");

  // Founders portraits actually reveal (mask wipe completes) once scrolled to
  for (const i of [0, 1]) {
    await page.evaluate((i) => document.querySelectorAll('section[aria-labelledby="founders-title"] article')[i].scrollIntoView({ block: "center" }), i);
    await wait(page, 1900);
  }
  const portraitClips = await page.evaluate(() =>
    [...document.querySelectorAll('section[aria-labelledby="founders-title"] article [role="img"]')].map((img) => {
      let el = img;
      while (el && !el.matches("article")) {
        const c = getComputedStyle(el).clipPath;
        if (c !== "none" && !/^inset\(0(%|px)( 0(%|px))*\)$/.test(c)) return c;
        el = el.parentElement;
      }
      return "open";
    }),
  );
  check(
    "founder portraits fully revealed after scrolling",
    portraitClips.every((c) => c === "open"),
    portraitClips.join(" | "),
  );
  await page.evaluate(() => document.querySelectorAll('section[aria-labelledby="founders-title"] article')[0].scrollIntoView({ block: "start" }));
  await wait(page, 500);
  await shot("06b-founders-portraits");

  // Founders + invitation content
  const fd = await page.evaluate(() => ({
    portraits: [...document.querySelectorAll('section[aria-labelledby="founders-title"] [role="img"]')].map((e) => e.getAttribute("aria-label")),
    cta: document.querySelector('section[aria-labelledby="invitation-title"] a')?.textContent?.trim(),
    footerStatement: /deserves to be/.test(document.querySelector("footer")?.textContent ?? ""),
  }));
  check("two labelled portrait placeholders", fd.portraits.length === 2 && fd.portraits.every((l) => l.includes("placeholder")));
  check("invitation CTA is 'Start a project'", fd.cta === "Start a project", fd.cta);
  check("closing statement not duplicated in footer", !fd.footerStatement);

  // Full page
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(page, 500);
  if (!pinned) await shot("00-fullpage", true);

  out.push(r);
  await ctx.close();
}
await browser.close();

let P = 0,
  F = 0;
for (const r of out) {
  console.log(`\n== ${r.tag}`);
  r.checks.forEach((c) => console.log("  " + c));
  for (const c of r.checks)
    if (c.startsWith("PASS")) P++;
    else F++;
  console.log(`  errors (excl. 404 prefetch): ${r.errors.length ? "\n    " + [...new Set(r.errors)].join("\n    ") : "none"}`);
  if (r.outline) console.log("  h2 outline: " + r.outline.join(" | "));
}

console.log(`\nHOME — PASS: ${P}  FAIL: ${F}`);
