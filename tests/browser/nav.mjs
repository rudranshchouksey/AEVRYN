// Stage 2 interaction tests. Usage: node nav.mjs <baseUrl> <outDir>
import { launch } from "./shared.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const [, , base, outDir] = process.argv;
mkdirSync(outDir, { recursive: true });
const browser = await launch();

const vps = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const results = [];
const check = (r, name, ok, detail = "") => r.checks.push(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
const wait = (p, ms) => p.waitForTimeout(ms);

async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 300) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await wait(page, 60);
  }
  await wait(page, 900);
}

for (const [vpName, vp] of Object.entries(vps)) {
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...vp, colorScheme: scheme });
    const page = await ctx.newPage();
    const r = { run: `${vpName}/${scheme}`, checks: [], errors: [] };
    page.on("console", (m) => {
      if (["error", "warning"].includes(m.type())) r.errors.push(`[${m.type()}] ${m.text()}`);
    });
    page.on("pageerror", (e) => r.errors.push(`[pageerror] ${e.message}`));
    r.notFound = new Set();
    page.on("response", (res) => {
      if (res.status() === 404) r.notFound.add(new URL(res.url()).pathname);
    });
    const shot = (n, full = false) => page.screenshot({ path: join(outDir, `${vpName}-${scheme}-${n}.png`), fullPage: full });

    await page.goto(base + "/system", { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await wait(page, 300);
    await shot("01-top");

    // Overflow
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(r, "no horizontal overflow", ov <= 0, `delta ${ov}px`);

    // Header hides on scroll down, returns on scroll up
    await page.mouse.wheel(0, 900);
    await wait(page, 700);
    const hiddenY = await page.evaluate(() => getComputedStyle(document.querySelector("header")).transform);
    await page.mouse.wheel(0, -200);
    await wait(page, 700);
    const shownY = await page.evaluate(() => getComputedStyle(document.querySelector("header")).transform);
    check(r, "header retreats on scroll down", hiddenY !== "none" && hiddenY.includes("-"), hiddenY);
    check(r, "header returns on scroll up", shownY === "none" || /matrix\(1, 0, 0, 1, 0, 0\)/.test(shownY), shownY);
    await page.evaluate(() => window.scrollTo(0, 0));
    await wait(page, 600);

    // Open menu via keyboard
    const menuBtn = page.getByRole("button", { name: "Menu" });
    await menuBtn.focus();
    await page.keyboard.press("Enter");
    await wait(page, 2400);
    await shot("02-menu-open");
    const st = await page.evaluate(() => ({
      dialog: !!document.querySelector('[role="dialog"][aria-modal="true"]'),
      inert: document.getElementById("site-root")?.hasAttribute("inert"),
      focus: document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim(),
      overflow: document.documentElement.style.overflow,
      expanded: document.querySelector('header button[aria-haspopup="dialog"]')?.getAttribute("aria-expanded"),
    }));
    check(r, "dialog opens (role=dialog, aria-modal)", st.dialog);
    check(r, "site behind menu is inert", st.inert === true);
    check(r, "focus moves to Close button", st.focus === "Close menu", st.focus);
    check(r, "page scroll locked", st.overflow === "hidden");

    // Focus trap: Tab many times, focus must stay inside dialog
    let escaped = false;
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement));
      if (!inside) {
        escaped = true;
        break;
      }
    }
    check(r, "Tab focus trapped inside menu (30 presses)", !escaped);
    await page.keyboard.press("Shift+Tab");
    const insideBack = await page.evaluate(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement));
    check(r, "Shift+Tab stays inside menu", insideBack);

    // Services disclosure
    const disc = page.getByRole("button", { name: /Show the eight service divisions/ });
    await disc.focus();
    await page.keyboard.press("Enter");
    await wait(page, 900);
    const sv = await page.evaluate(() => {
      const btn = document.querySelector('button[aria-label*="service divisions"]');
      const id = btn?.getAttribute("aria-controls");
      const list = id ? document.getElementById(id) : null;
      return { expanded: btn?.getAttribute("aria-expanded"), links: list ? list.querySelectorAll("a").length : 0, visible: list ? list.getBoundingClientRect().height > 0 : false };
    });
    check(r, "Services disclosure aria-expanded=true", sv.expanded === "true");
    check(r, "all 8 divisions listed and visible", sv.links === 8 && sv.visible, `${sv.links} links`);
    await shot("03-services-open");

    if (vpName === "desktop") {
      await page.getByRole("dialog").getByRole("link", { name: "About", exact: true }).hover();
      await wait(page, 700);
      await shot("04-hover");
    }

    // Escape closes and returns focus
    await page.keyboard.press("Escape");
    await wait(page, 1300);
    const cl = await page.evaluate(() => ({
      dialog: !!document.querySelector('[role="dialog"]'),
      inert: document.getElementById("site-root")?.hasAttribute("inert"),
      focus: document.activeElement === document.body ? "<body>" : document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim().slice(0, 40),
      overflow: document.documentElement.style.overflow,
    }));
    check(r, "Escape closes menu", !cl.dialog);
    check(r, "inert removed after close", cl.inert === false);
    check(r, "focus returns to Menu button", cl.focus === "Menu", cl.focus);
    check(r, "scroll unlocked", cl.overflow === "");

    // Route change closes menu
    await menuBtn.click();
    await wait(page, 1300);
    await page.getByRole("dialog").getByRole("link", { name: "Home", exact: true }).click();
    await page.waitForURL(base + "/");
    await wait(page, 1300);
    check(r, "menu link navigates and closes menu", !(await page.evaluate(() => !!document.querySelector('[role="dialog"]'))));

    // Footer
    await page.goto(base + "/system", { waitUntil: "load" });
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await wait(page, 1200);
    await shot("05-footer");
    await page.evaluate(() => window.scrollTo(0, 0));
    await wait(page, 400);
    await shot("06-full", true);

    // Skip link appears on first Tab
    await page.goto(base + "/", { waitUntil: "load" });
    await page.keyboard.press("Tab");
    const skip = await page.evaluate(() => ({ text: document.activeElement?.textContent, w: document.activeElement?.getBoundingClientRect().width }));
    check(r, "skip link is first Tab stop and visible", skip.text === "Skip to content" && skip.w > 20, JSON.stringify(skip));
    await shot("07-home");

    results.push(r);
    await ctx.close();
  }
}

// Reduced motion: menu must still open (fade), no transforms required
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const r = { run: "desktop/reduced-motion", checks: [], errors: [] };
  page.on("pageerror", (e) => r.errors.push(e.message));
  await page.goto(base + "/system", { waitUntil: "load" });
  await page.getByRole("button", { name: "Menu" }).click();
  await wait(page, 400);
  const st = await page.evaluate(() => ({
    dialog: !!document.querySelector('[role="dialog"]'),
    clip: [...document.querySelectorAll('[role="dialog"] > div')].map((d) => getComputedStyle(d).clipPath),
    rollChars: document.querySelectorAll(".menu-roll-char").length,
  }));
  check(r, "menu opens under reduced motion within 400ms", st.dialog);
  check(
    r,
    "no clip-path wipe under reduced motion",
    st.clip.every((c) => c === "none"),
    st.clip.join(" | "),
  );
  check(r, "character roll disabled under reduced motion", st.rollChars === 0);
  await page.screenshot({ path: join(outDir, "desktop-reduced-motion-menu.png") });
  results.push(r);
  await ctx.close();
}

// 404
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + "/no-such-page", { waitUntil: "load" });
  await page.screenshot({ path: join(outDir, "desktop-light-404.png") });
  await ctx.close();
}

await browser.close();
let P = 0,
  F = 0;
for (const r of results) {
  console.log(`\n== ${r.run}`);
  r.checks.forEach((c) => console.log("  " + c));
  for (const c of r.checks)
    if (c.startsWith("PASS")) P++;
    else F++;
  console.log(`  console/page errors: ${r.errors.length ? "\n    " + r.errors.join("\n    ") : "none"}`);
}

console.log(`\nNAV — PASS: ${P}  FAIL: ${F}`);
