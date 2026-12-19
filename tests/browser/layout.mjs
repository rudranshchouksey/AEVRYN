// Responsive details that were fixed once and must stay fixed:
// the Fig. 01 caption, the About opening phrase, and privacy links that keep
// a part-written enquiry. Usage: node layout.mjs <baseUrl> <outDir>
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { launch } from "./shared.mjs";

const [, , base, outDir] = process.argv;
mkdirSync(outDir, { recursive: true });
const browser = await launch();
let pass = 0;
let fail = 0;
const check = (name, ok, detail = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

for (const width of [320, 390, 600, 768, 834, 1024, 1100, 1279, 1280, 1440, 1920]) {
  const touch = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, isMobile: touch, hasTouch: touch });
  const page = await ctx.newPage();
  const scrollTo = async (y) => {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(120);
  };

  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(2800);
  const gap = () =>
    page.evaluate(() => Math.round(document.querySelector("figcaption").getBoundingClientRect().top - document.querySelector(".hero-paper").getBoundingClientRect().bottom));
  const gaps = [];
  for (const y of [0, 100, 250, 400]) {
    await scrollTo(y);
    gaps.push(await gap());
  }
  // From 1280px up the approved design lets the paper's edge sit behind the caption.
  if (width < 1280) check(`${width}px: Fig. 01 caption clear of the paper while scrolling`, Math.min(...gaps) >= 0, `gap ${gaps.join(", ")}px`);
  else check(`${width}px: approved desktop collage unchanged`, gaps[0] <= 0 && gaps[0] > -25, `gap ${gaps[0]}px`);
  await scrollTo(0);
  await page.screenshot({ path: join(outDir, `home-${width}.png`) });

  await page.goto(base + "/about", { waitUntil: "load" });
  await page.waitForTimeout(2000);
  let inset = Infinity;
  for (let y = 0; y <= 520; y += 40) {
    await scrollTo(y);
    inset = Math.min(
      inset,
      await page.evaluate(() => {
        const box = document.querySelector('[class*="container-type"]');
        const b = box.getBoundingClientRect();
        return Math.min(...[...box.firstElementChild.children].map((e) => e.getBoundingClientRect()).flatMap((e) => [e.left - b.left, b.right - e.right]));
      }),
    );
  }
  check(`${width}px: About phrase never cut off`, inset >= -0.5, `smallest margin ${inset.toFixed(1)}px`);
  await ctx.close();
}

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(base + "/contact?service=branding", { waitUntil: "load" });
await page.waitForTimeout(1000);
const next = async () => {
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(700);
};
await next();
await next();
await page.locator("#f-description").fill("A description long enough to pass the thirty character minimum.");
await next();
await page.locator("#f-name").fill("Kept");
const links = page.locator('main a[href="/privacy"]');
check("two privacy links on Contact", (await links.count()) === 2);
for (let i = 0; i < (await links.count()); i++) {
  check(`privacy link ${i + 1} says it opens a new tab`, /opens in a new tab/.test(await links.nth(i).innerText()));
  await links.nth(i).focus();
  const [tab] = await Promise.all([ctx.waitForEvent("page"), page.keyboard.press("Enter")]);
  await tab.waitForLoadState();
  check(`privacy link ${i + 1} keeps the enquiry`, tab.url().endsWith("/privacy") && (await page.locator("#f-name").inputValue()) === "Kept");
  await tab.close();
}
await browser.close();
console.log(`LAYOUT — PASS: ${pass}  FAIL: ${fail}`);
