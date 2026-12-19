// Shared helpers for page-checks: keyboard-operable swipe galleries and measured contrast.
export async function galleryKeyboard({ page, check, run, wait }, sectionId) {
  const native = !(run.name === "desktop" && !run.reduced);
  if (!native) return; // pinned mode scrolls with the page itself
  const region = page.locator(`section[aria-labelledby="${sectionId}"] [role="region"][tabindex="0"]`);
  check("swipe gallery is a focusable, labelled region", (await region.count()) === 1 && !!(await region.getAttribute("aria-label")));
  await region.scrollIntoViewIfNeeded();
  // Reach it with Tab from the element just before it
  await page.evaluate((id) => {
    const s = document.querySelector(`section[aria-labelledby="${id}"]`);
    s.setAttribute("tabindex", "-1");
    s.focus();
  }, sectionId);
  let reached = false;
  for (let i = 0; i < 25 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await page.evaluate((id) => document.activeElement?.matches(`section[aria-labelledby="${id}"] [role="region"]`), sectionId);
  }
  check("swipe gallery reachable with Tab", reached);
  const before = await region.evaluate((el) => el.scrollLeft);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await wait(page, 600);
  const after = await region.evaluate((el) => el.scrollLeft);
  check("swipe gallery scrolls with arrow keys", after > before, `${before} → ${after}`);
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check("focused gallery shows a visible focus ring", ring !== "none", ring);
}

const lum = (rgb) => {
  const [r, g, b] = rgb
    .match(/[\d.]+/g)
    .slice(0, 3)
    .map((v) => {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export async function persimmonContrast({ page, check }) {
  const samples = await page.evaluate(() => {
    const sec = document.querySelector("section.surface-persimmon");
    if (!sec) return null;
    const bg = getComputedStyle(sec).backgroundColor;
    return { bg, texts: [...sec.querySelectorAll(".eyebrow, p, h2, h3")].slice(0, 30).map((el) => ({ c: getComputedStyle(el).color, t: el.textContent.trim().slice(0, 24) })) };
  });
  if (!samples) return check("persimmon chapter present", false);
  const toRgb = (c) => (c.startsWith("rgb") ? c : null);
  const bgL = lum(samples.bg);
  let worst = 99,
    worstText = "";
  for (const s of samples.texts) {
    const rgb = toRgb(s.c);
    if (!rgb) continue;
    const L = lum(rgb);
    const r = (Math.max(L, bgL) + 0.05) / (Math.min(L, bgL) + 0.05);
    if (r < worst) {
      worst = r;
      worstText = s.t;
    }
  }
  check("Persimmon chapter text ≥ 4.5:1 (WCAG AA)", worst >= 4.5, `worst ${worst.toFixed(2)}:1 ("${worstText}")`);
}
