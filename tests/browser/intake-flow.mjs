// Careers and Partners forms in preview mode: validation, review, copy, and
// proof that nothing is sent. Usage: node intake-flow.mjs <baseUrl> <outDir>
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { AXE_TAGS, injectAxe, launch } from "./shared.mjs";

const [, , base, outDir] = process.argv;
mkdirSync(outDir, { recursive: true });
let pass = 0;
let fail = 0;
const check = (name, ok, detail = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const NOTE = "I design and build things, and this note is safely over thirty characters.\nSecond line.";
const forms = {
  careers: {
    choice: "discipline",
    first: "technology-ai",
    options: 9,
    linkRequired: true,
    optional: [],
    review: "Review my application",
    finish: "Prepare my application",
    copy: "Copy my application",
    edit: "Edit my application",
    errors: [
      "Choose the discipline closest to your work",
      "Tell us about your work",
      "Enter a link to your CV or portfolio",
      "Enter your name",
      "Enter your email address",
      "Enter your country or region",
    ],
  },
  partners: {
    choice: "specialism",
    first: "film",
    options: 6,
    linkRequired: false,
    optional: ["link", "company"],
    review: "Review my enquiry",
    finish: "Prepare my enquiry",
    copy: "Copy my enquiry",
    edit: "Edit my enquiry",
    errors: ["Choose your specialism", "Tell us how you’d like to collaborate", "Enter your name", "Enter your email address", "Enter your country or region"],
  },
};
const browser = await launch();
const screens = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  narrow: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true },
};

for (const [kind, f] of Object.entries(forms)) {
  for (const [screen, options] of Object.entries(screens)) {
    console.log(`\n== ${kind} ${screen}`);
    const ctx = await browser.newContext({ ...options, colorScheme: screen === "mobile" ? "dark" : "light" });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin });
    const page = await ctx.newPage();
    const sent = [];
    const errors = [];
    ctx.on("request", (r) => r.method() !== "GET" && sent.push(`${r.method()} ${r.url()}`));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const $ = (key) => page.locator(`#${kind}-${key}`);
    const submit = async () => {
      await page.locator('form button[type="submit"]').click();
      await page.waitForTimeout(350);
    };
    const summary = () => page.locator("form [role=group] a").allInnerTexts();
    const active = () =>
      page.evaluate(() => ({ id: document.activeElement.id, text: document.activeElement.textContent.slice(0, 60), by: document.activeElement.getAttribute("aria-labelledby") }));
    const shot = async (name) => {
      await page.locator("form").screenshot({ path: join(outDir, `${kind}-${screen}-${name}.png`) });
    };
    const axe = async (state) => {
      // Measure settled text: headings that just scrolled into view may still be fading in.
      await page.locator("#form-title").scrollIntoViewIfNeeded();
      await page.waitForTimeout(1500);
      const settled = () => page.evaluate(() => [...document.querySelectorAll("main [data-reveal]")].every((e) => ((o) => o < 0.01 || o === 1)(+getComputedStyle(e).opacity)));
      for (let i = 0; i < 20 && !(await settled()); i++) await page.waitForTimeout(150);
      check(`text has finished appearing, ${state}`, await settled());
      await injectAxe(page);
      const res = await page.evaluate((values) => window.axe.run("main", { runOnly: { type: "tag", values } }), AXE_TAGS);
      const n = res.passes.find((r) => r.id === "color-contrast")?.nodes.length ?? 0;
      check(`axe, ${state}`, res.violations.length === 0 && n > 10, res.violations.map((v) => `${v.id}: ${v.nodes[0].target}`).join(" | ") || `${n} text elements measured`);
    };
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

    await page.goto(`${base}/${kind}`, { waitUntil: "load" });
    await page.locator("form").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    if (screen === "desktop") await page.screenshot({ path: join(outDir, `${kind}-page.png`), fullPage: true });
    check("preview notice visible", await page.locator(`#${kind}-preview-notice`).isVisible(), await page.locator(`#${kind}-preview-notice`).innerText());
    check("legal text still marked as awaited", /awaiting approved legal content/.test(await page.locator("form").innerText()));
    check(`${f.options} choices`, (await page.locator("form input[type=radio]").count()) === f.options);
    check("no file upload", (await page.locator("input[type=file]").count()) === 0);
    const trap = await page.evaluate((id) => {
      const i = document.getElementById(id);
      return { tab: i.tabIndex, hidden: !!i.closest("[aria-hidden=true]"), right: i.getBoundingClientRect().right };
    }, `${kind}-website`);
    check("spam trap hidden from people, keyboard and assistive tech", trap.tab === -1 && trap.hidden && trap.right < 0);

    await submit();
    check("empty form: every required field listed, in order", (await summary()).join("|") === f.errors.join("|"), (await summary()).join(" | "));
    check("focus moves to the error summary", (await active()).by === `${kind}-errors`);
    check(
      "invalid fields marked and described",
      await page.evaluate((id) => {
        const e = document.getElementById(id);
        return e.getAttribute("aria-invalid") === "true" && e.getAttribute("aria-describedby").includes(`${id}-error`) && !!document.getElementById(`${id}-error`);
      }, `${kind}-name`),
    );
    for (const key of f.optional) check(`${key} is optional and labelled so`, /optional/.test(await page.locator(`label[for="${kind}-${key}"]`).innerText()));
    await axe("with errors");
    await shot("errors");
    await page.locator("form [role=group] a", { hasText: "Enter your name" }).click();
    check("summary link focuses its field", (await active()).id === `${kind}-name`);
    await page.locator("form [role=group] a").first().click();
    check("summary link focuses the first choice", (await active()).id === `${kind}-${f.choice}-${f.first}`);

    // Values that must be refused
    await page.keyboard.press("Space");
    check("choice selectable by keyboard", await $(`${f.choice}-${f.first}`).isChecked());
    await $("name").fill("   ");
    await $("country").fill("India");
    await $("note").fill("Too short");
    for (const bad of ["plain", "a@b", "a b@c.com", "@c.com"]) {
      await $("email").fill(bad);
      await $("link").fill("https://example.com/cv");
      await submit();
      check(
        `email "${bad}" refused`,
        (await summary()).some((t) => /correct format/.test(t)),
      );
    }
    check("short note and blank name refused", (await summary()).some((t) => /at least 30/.test(t)) && (await summary()).includes("Enter your name"));
    for (const bad of ["example.com", "javascript:alert(1)", "data:text/html,x", "ftp://example.com/cv", "https://localhost", "https://user:pw@example.com"]) {
      await $("link").fill(bad);
      await submit();
      check(
        `link "${bad}" refused`,
        (await summary()).some((t) => /full web address/.test(t)),
      );
    }
    check("length limits on the fields", (await $("name").getAttribute("maxlength")) === "120" && (await $("note").getAttribute("maxlength")) === "2000");

    // Valid entry, with hostile text that must stay text
    const name = '<img src=x onerror="window.__xss=1"> Test';
    await $("name").fill(name);
    await $("email").fill("form.test@example.com");
    await $("note").fill(NOTE);
    if (f.linkRequired) await $("link").fill("https://example.com/portfolio");
    else await $("link").fill("");
    check("typing clears the field's error", (await $("name").getAttribute("aria-invalid")) === null);
    await $("country").focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(400);
    check("Enter submits; focus moves to the review heading", (await active()).text === f.review);
    const review = await page.locator("form dl").innerText();
    check(
      "review shows every answer; empty optionals say 'Not given'",
      review.includes(name) && review.includes("Second line.") && (review.match(/Not given/g)?.length ?? 0) === f.optional.length,
    );
    check("entered HTML is shown as text, never run", !(await page.evaluate(() => window.__xss)) && (await page.locator("form dl img").count()) === 0);
    await axe("review");
    await shot("review");
    await page.getByRole("button", { name: /^Change\s*: Email address$/ }).click();
    await page.waitForTimeout(300);
    check("Change returns to that field, answers kept", (await active()).id === `${kind}-email` && (await $("name").inputValue()) === name);
    await submit();
    check("button says prepare, not send", (await page.locator('form button[type="submit"]').innerText()).includes(f.finish));
    await submit();
    check("result: 'Nothing has been sent.', focused", (await active()).text === "Nothing has been sent.");
    check(
      "no success message",
      !/has been sent\.$|been received|thank/i.test((await page.locator("form h3").allInnerTexts()).filter((t) => t !== "Nothing has been sent.").join()),
    );
    await page.getByRole("button", { name: f.copy }).click();
    await page.waitForTimeout(300);
    const clip = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");
    check(
      "copy: complete, marked 'not sent', announced",
      clip.includes("(not sent)") && clip.includes(NOTE) && clip.includes("form.test@example.com") && /Copied/.test(await page.locator("form [role=status]").innerText()),
    );
    await axe("result");
    await shot("result");
    await page.getByRole("button", { name: f.edit }).click();
    await page.waitForTimeout(300);
    check("edit returns to the form with answers kept", (await $("email").inputValue()) === "form.test@example.com");
    const [tab] = await Promise.all([ctx.waitForEvent("page"), page.locator('form a[href="/privacy"]').click()]);
    await tab.close();
    check("privacy link opens a new tab; answers kept", (await $("note").inputValue()) === NOTE);
    check("no sideways scrolling", (await overflow()) <= 0, `${await overflow()}px`);
    const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));
    check("nothing typed is stored in the browser", !stored.includes("form.test"), stored.slice(0, 80));
    check("NOTHING was sent: no request other than GET", sent.length === 0, sent.join());
    check("no typed text in any address", !page.url().includes("?"));
    check("no console errors", errors.length === 0, [...new Set(errors)].slice(0, 3).join(" | "));
    await ctx.close();
  }
}
await browser.close();
console.log(`INTAKE — PASS: ${pass}  FAIL: ${fail}`);
