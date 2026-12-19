// axe (WCAG 2.2 A/AA + best practice, contrast included) on every route, every
// tab state, and header contrast. Usage: node accessibility.mjs <baseUrl>
import { AXE_TAGS, ROUTES, injectAxe, launch } from "./shared.mjs";

const base = process.argv[2];
const browser = await launch();
let pass = 0;
let fail = 0;
let measured = 0;
const check = (name, problems) => {
  if (problems.length) {
    fail++;
    console.log(`  FAIL ${name}`);
    problems.slice(0, 6).forEach((p) => console.log(`       ${p}`));
  } else pass++;
};
const describe = (v, n) => {
  const d = n.any?.[0]?.data;
  return `${v.id}: ${n.target.join(" ").slice(0, 110)}${d?.contrastRatio ? ` — ${d.fgColor} on ${d.bgColor} ${d.contrastRatio}:1` : ""}`;
};
const screens = { desktop: { viewport: { width: 1440, height: 900 } }, mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };

for (const [screen, options] of Object.entries(screens)) {
  for (const colorScheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...options, colorScheme, reducedMotion: "reduce" });
    for (const route of [...ROUTES, "/no-such-page"]) {
      const page = await ctx.newPage();
      const tag = `${route} ${screen}-${colorScheme}`;
      await page.goto(base + route, { waitUntil: "load" });
      await page.waitForTimeout(700);

      // Header text against the pixels actually behind it.
      const shot = (await page.screenshot({ clip: { x: options.viewport.width / 2 - 20, y: 20, width: 4, height: 4 } })).toString("base64");
      const ratio = await page.evaluate(async (png) => {
        const img = new Image();
        img.src = `data:image/png;base64,${png}`;
        await img.decode();
        const c = document.createElement("canvas").getContext("2d");
        c.drawImage(img, 0, 0);
        const lum = (rgb) => {
          const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const fg = lum(
          getComputedStyle(document.querySelector("header a"))
            .color.match(/[\d.]+/g)
            .slice(0, 3)
            .map(Number),
        );
        const bg = lum([...c.getImageData(1, 1, 1, 1).data].slice(0, 3));
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      }, shot);
      check(`${tag} header contrast`, ratio >= 4.5 ? [] : [`${ratio.toFixed(2)}:1`]);

      // Scroll through so scroll-revealed content reaches its final state.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.evaluate((v) => scrollTo(0, v), y);
        await page.waitForTimeout(50);
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(600);
      await injectAxe(page);
      const res = await page.evaluate((values) => window.axe.run(document, { runOnly: { type: "tag", values } }), AXE_TAGS);
      measured += res.passes.find((r) => r.id === "color-contrast")?.nodes.length ?? 0;
      check(
        `${tag} axe`,
        res.violations.flatMap((v) => v.nodes.map((n) => describe(v, n))),
      );

      const tabs = screen === "desktop" ? page.getByRole("tab") : null;
      for (let i = 0; tabs && i < (await tabs.count()); i++) {
        await tabs.nth(i).click();
        await page.waitForTimeout(900);
        const t = await page.evaluate(() => window.axe.run({ include: [["[role=tabpanel]"]] }, { runOnly: ["color-contrast"] }));
        check(
          `${tag} tab ${i + 1} contrast`,
          t.violations.flatMap((v) => v.nodes.map((n) => describe(v, n))),
        );
      }
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();
// A contrast audit that measured nothing must not pass.
check("text contrast was really measured", measured > 5000 ? [] : [`only ${measured} elements`]);
console.log(`ACCESSIBILITY (${measured} text elements measured) — PASS: ${pass}  FAIL: ${fail}`);
