// Stage 5d — end-to-end Contact flow. Usage: node contact-flow.mjs <base> <outDir>
import { launch, injectAxe } from "./shared.mjs";
import { mkdirSync } from "node:fs";
const [, , base, outDir] = process.argv;
mkdirSync(outDir, { recursive: true });

const NOTICE = "Online enquiries aren't connected yet — nothing will be sent.";
const NEXT =
  "We'll review the details of your enquiry to understand your goals, the scope of your project and the disciplines it may need. From there, we'll work out the right way to move forward.";
const DESC = "We are launching a new product and need a brand identity, a website and a launch campaign that tells one story.";
const EMAIL = "flow.test@example.com";

const runs = [
  { name: "desktop-light", ctx: { viewport: { width: 1440, height: 900 } }, scheme: "light" },
  { name: "desktop-dark", ctx: { viewport: { width: 1440, height: 900 } }, scheme: "dark" },
  { name: "tablet-light", ctx: { viewport: { width: 834, height: 1112 }, isMobile: true, hasTouch: true }, scheme: "light" },
  { name: "mobile-light", ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, scheme: "light" },
  { name: "mobile-dark", ctx: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, scheme: "dark" },
  { name: "desktop-reduced", ctx: { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }, scheme: "light" },
];

const b = await launch();
let pass = 0,
  fail = 0;
const axeTotals = {};

for (const run of runs) {
  const ctx = await b.newContext({ ...run.ctx, colorScheme: run.scheme });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  const page = await ctx.newPage();
  const lines = [];
  const check = (n, ok, d = "") => {
    if (ok) pass++;
    else fail++;
    lines.push(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`);
  };
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404")) errs.push(m.text().slice(0, 200));
  });
  const posts = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || (r.postData() ?? "").includes(EMAIL) || r.url().includes(encodeURIComponent(EMAIL))) posts.push(`${r.method()} ${r.url()}`);
  });
  const wait = (ms) => page.waitForTimeout(ms);
  const active = () =>
    page.evaluate(() => ({
      id: document.activeElement?.id,
      tag: document.activeElement?.tagName,
      text: document.activeElement?.textContent?.trim().slice(0, 60),
      aria: document.activeElement?.getAttribute("aria-labelledby"),
    }));
  const shot = (n) => page.screenshot({ path: `${outDir}/${run.name}-${n}.png` });
  const axe = async (state) => {
    await injectAxe(page);
    const res = await page.evaluate(
      async () => await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } }),
    );
    for (const v of res.violations) {
      const k = `${v.id} [${v.impact}] @${state}`;
      axeTotals[k] = (axeTotals[k] ?? []).concat(
        `${run.name}: ${v.nodes
          .slice(0, 2)
          .map((n) => n.target.join(" "))
          .join(" | ")}`,
      );
    }
    check(`axe clean @ ${state}`, res.violations.length === 0, res.violations.map((v) => v.id).join(","));
  };
  const tabTo = async (predicate, max = 40) => {
    for (let i = 0; i < max; i++) {
      await page.keyboard.press("Tab");
      if (await page.evaluate(predicate)) return true;
    }
    return false;
  };
  const continueByKeyboard = async (label = "Continue") => {
    const ok = await tabTo(new Function(`return document.activeElement?.tagName === "BUTTON" && document.activeElement.textContent.includes(${JSON.stringify(label)})`));
    if (ok) await page.keyboard.press("Enter");
    await wait(700);
    return ok;
  };

  await page.goto(base + "/contact", { waitUntil: "load" });
  await wait(1800);

  // 1. Honest content
  const st = await page.evaluate(() => ({
    notice: document.getElementById("preview-notice")?.textContent?.trim(),
    body: document.body.innerText,
    mailto: document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]').length,
    hp: (() => {
      const i = document.getElementById("f-website");
      return i ? { tab: i.tabIndex, hidden: !!i.closest('[aria-hidden="true"]'), left: i.getBoundingClientRect().left } : null;
    })(),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  check("preview notice is the exact approved text", st.notice === NOTICE, st.notice);
  check("'What happens next' is the exact approved text", st.body.includes(NEXT));
  check("no mailto/tel links", st.mailto === 0);
  check("no email address or phone number shown", !/[\w.+-]+@[\w-]+\.[\w.]+/.test(st.body) && !/\+?\d[\d\s-]{8,}\d/.test(st.body));
  check("honeypot present, aria-hidden, not tabbable, off-screen", !!st.hp && st.hp.tab === -1 && st.hp.hidden && st.hp.left < 0, JSON.stringify(st.hp));
  check("no horizontal overflow", st.overflow <= 0, String(st.overflow));
  await shot("01-step-project");
  await axe("step 1");

  // 2. Validation on step 1
  await page.getByRole("button", { name: "Continue" }).click();
  await wait(500);
  let a = await active();
  const s1 = await page.evaluate(() => ({
    summary: document.querySelector('[aria-labelledby="error-summary-title"]')?.textContent ?? "",
    invalid: document.querySelector('input[name="projectType"]')?.getAttribute("aria-invalid"),
  }));
  check("empty step → error summary receives focus", a.aria === "error-summary-title", JSON.stringify(a));
  check("summary names the problem; radios marked invalid", s1.summary.includes("Choose what you’d like help with") && s1.invalid === "true");
  await shot("02-error-summary");
  await axe("error summary");
  await page.locator('[aria-labelledby="error-summary-title"] a').first().click();
  a = await active();
  check("summary link moves focus to the field", a.id === "pt-technology-ai", a.id);

  // 3. Keyboard: arrow selects radio, Tab+Enter continues
  await page.keyboard.press("ArrowDown");
  await wait(200);
  const chosen = await page.evaluate(() => document.querySelector('input[name="projectType"]:checked')?.id);
  check("ArrowDown selects the next option", chosen === "pt-product-design", chosen);
  check("error summary clears once the question is answered", await page.evaluate(() => !document.querySelector('[aria-labelledby="error-summary-title"]')));
  check("Tab reaches Continue; Enter advances", await continueByKeyboard());
  a = await active();
  check("step 2 heading receives focus", a.tag === "H2" && a.text.includes("Which disciplines"), JSON.stringify(a));

  // 4. Checkbox by Space
  await page.locator("#dv-branding").focus();
  await page.keyboard.press("Space");
  await wait(200);
  check("Space toggles a discipline", await page.locator("#dv-branding").isChecked());
  check("continue to step 3", await continueByKeyboard());

  // 5. The idea — empty, short, then valid; focus never stolen while typing
  await page.getByRole("button", { name: "Continue" }).click();
  await wait(500);
  check(
    "empty description → 'Tell us about the idea'",
    (await page.evaluate(() => document.body.innerText)).includes("Tell us about the idea\n") ||
      (await page.locator('[aria-labelledby="error-summary-title"]').innerText()).includes("Tell us about the idea"),
  );
  await page.locator("#f-description").focus();
  await page.keyboard.type("Too short");
  check("focus stays in the field while typing (no focus theft)", (await active()).id === "f-description");
  await page.getByRole("button", { name: "Continue" }).click();
  await wait(500);
  const s5 = await page.evaluate(() => ({
    s: document.querySelector('[aria-labelledby="error-summary-title"]')?.textContent ?? "",
    inv: document.getElementById("f-description")?.getAttribute("aria-invalid"),
    desc: document.getElementById("f-description")?.getAttribute("aria-describedby"),
  }));
  check(
    "short description → minimum-length error, field invalid + described",
    s5.s.includes("at least 30 characters") && s5.inv === "true" && s5.desc.includes("f-description-error"),
    JSON.stringify(s5),
  );
  await page.locator("#f-description").fill(DESC);
  await page.locator("#f-timing").fill("Ideally before spring");
  await shot("03-step-idea");
  check("continue to step 4", await continueByKeyboard());

  // 6. Details — invalid email + missing country
  await page.locator("#f-name").fill("Flow Tester");
  await page.locator("#f-email").fill("not-an-email");
  await page.getByRole("button", { name: "Continue" }).click();
  await wait(500);
  const s6 = await page.locator('[aria-labelledby="error-summary-title"]').innerText();
  check("bad email + missing country both reported", s6.includes("correct format") && s6.includes("country or region"), s6.replace(/\n/g, " | "));
  await shot("04-details-errors");
  await axe("details errors");
  await page.locator("#f-email").fill(EMAIL);
  await page.locator("#f-country").fill("India");
  check("continue to review", await continueByKeyboard());

  // 7. Review + change
  const rv = await page.evaluate(() => document.querySelector("form dl")?.textContent ?? "");
  check(
    "review shows every answer",
    ["Product Design & Experience", "Branding & Brand Establishment", DESC, "Ideally before spring", "Flow Tester", EMAIL, "India"].every((x) => rv.includes(x)),
  );
  await shot("05-review");
  await axe("review");
  await page.getByRole("button", { name: /Change email address/ }).click();
  await wait(700);
  a = await active();
  check("Change → back to the details step (heading focused)", a.tag === "H2" && a.text.includes("Your details"), JSON.stringify(a));
  check("primary button offers 'Save and return to review'", await page.getByRole("button", { name: "Save and return to review" }).isVisible());
  await page.locator("#f-email").fill("flow.test2@example.com");
  await page.getByRole("button", { name: "Save and return to review" }).click();
  await wait(700);
  check("returns straight to review with the change", (await page.evaluate(() => document.querySelector("form dl")?.textContent ?? "")).includes("flow.test2@example.com"));
  await page.locator("#f-email").count(); // (field not rendered on review)
  // restore canonical email for request tracking
  await page.getByRole("button", { name: /Change email address/ }).click();
  await wait(600);
  await page.locator("#f-email").fill(EMAIL);
  await page.getByRole("button", { name: "Save and return to review" }).click();
  await wait(600);

  // 8. Finish in preview mode
  const finish = page.getByRole("button", { name: "Prepare my enquiry" });
  check("final button is honest ('Prepare my enquiry', not 'Send')", await finish.isVisible());
  check("final button is described by the preview notice", (await finish.getAttribute("aria-describedby")) === "preview-notice");
  await finish.click();
  await wait(900);
  a = await active();
  const res = await page.evaluate(() => document.body.innerText);
  check("result heading 'Nothing has been sent.' receives focus", a.tag === "H3" && a.text === "Nothing has been sent.", JSON.stringify(a));
  check("no success message anywhere", !/has been sent\.|successfully|thank you/i.test(res.replace("Nothing has been sent.", "")));
  check("NO network request carried the enquiry (no POST at all)", posts.length === 0, posts.join(", "));
  await shot("06-preview-result");
  await axe("preview result");

  // 9. Copy (clipboard API)
  await page.getByRole("button", { name: "Copy my enquiry" }).click();
  await wait(500);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch((e) => `ERR ${e.message}`));
  const status = await page.evaluate(() => document.querySelector('[role="status"]')?.textContent);
  check("status confirms 'Copied to your clipboard.'", status === "Copied to your clipboard.", status);
  check(
    "clipboard holds the full enquiry",
    clip.startsWith("AEVRYN enquiry (not sent)") && clip.includes(DESC) && clip.includes(EMAIL) && clip.includes("India"),
    clip.slice(0, 60),
  );
  check("focus stays on the copy button (no focus theft)", (await active()).text === "Copy my enquiry");

  // 10. Copy fallback: both clipboard routes fail → honest message + text selected
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("denied"));
    document.execCommand = () => false;
  });
  await page.getByRole("button", { name: "Copy my enquiry" }).click();
  await wait(400);
  const fb = await page.evaluate(() => ({
    s: document.querySelector('[role="status"]')?.textContent,
    sel: (() => {
      const t = document.getElementById("enquiry-text");
      return t ? t.selectionEnd - t.selectionStart : 0;
    })(),
  }));
  check("fallback: honest 'couldn't copy' message and text pre-selected", fb.s?.startsWith("Couldn’t copy automatically") && fb.sel > 50, JSON.stringify(fb));

  // 11. Edit returns to review
  await page.getByRole("button", { name: "Edit my enquiry" }).click();
  await wait(500);
  check("Edit my enquiry returns to the review", await page.getByRole("button", { name: "Prepare my enquiry" }).isVisible());
  check("still no network request after the whole flow", posts.length === 0, posts.join(", "));
  check("no page errors", errs.length === 0, errs.join(" | "));

  console.log(`\n== ${run.name}`);
  lines.forEach((l) => console.log("  " + l));
  await ctx.close();
}

// Query-parameter preselection (desktop)
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const lines = [];
  const check = (n, ok, d = "") => {
    if (ok) pass++;
    else fail++;
    lines.push(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`);
  };
  const go = async (q) => {
    const r = await page.goto(base + "/contact" + q, { waitUntil: "load" });
    await page.waitForTimeout(1200);
    return r.status();
  };

  await go("?service=branding");
  check("?service=branding → project type pre-selected", await page.locator("#pt-branding").isChecked());
  check("pre-selection note shown", (await page.evaluate(() => document.body.innerText)).includes("Pre-selected from the page you came from"));
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(700);
  check("…and its discipline pre-ticked", await page.locator("#dv-branding").isChecked());

  await go("?service=technology-ai,branding");
  check("two services → no single project type forced", await page.evaluate(() => !document.querySelector('input[name="projectType"]:checked')));
  await page.locator('label[for="pt-not-sure"]').click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(700);
  check("…both disciplines pre-ticked", (await page.locator("#dv-technology-ai").isChecked()) && (await page.locator("#dv-branding").isChecked()));

  const code = await go("?service=nope&service=%3Cscript%3Ealert(1)%3C%2Fscript%3E");
  // Security: the value is never rendered (only matched against known slugs). Next.js may echo the
  // URL inside its JSON routing data as an escaped string — that is inert, so assert on real effects:
  // no dialog, no injected elements, no unescaped markup.
  let dialogs = 0;
  page.on("dialog", async (d) => {
    dialogs++;
    await d.dismiss();
  });
  await page.goto(base + "/contact?service=%22%3E%3Cimg%20src%3Dx%20onerror%3Dalert(2)%3E", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const junk = await page.evaluate(() => ({
    any: !!document.querySelector("input:checked"),
    note: document.body.innerText.includes("Pre-selected"),
    injected: document.querySelectorAll('img[src="x"]').length + [...document.scripts].filter((s) => s.textContent.trim() === "alert(1)").length,
    rawTag: document.documentElement.outerHTML.includes("<script>alert(1)</script>"),
  }));
  check(
    "unknown/hostile ?service values ignored and never executed",
    code === 200 && !junk.any && !junk.note && junk.injected === 0 && !junk.rawTag && dialogs === 0,
    JSON.stringify({ ...junk, dialogs }),
  );

  // Real entry points carry the parameter
  await page.goto(base + "/services/branding", { waitUntil: "load" });
  check("service page enquiry link → /contact?service=branding", (await page.locator('a[href="/contact?service=branding"]').count()) > 0);
  console.log("\n== preselection");
  lines.forEach((l) => console.log("  " + l));
  await ctx.close();
}

await b.close();
console.log("\n=== axe violations at interactive states ===");
const keys = Object.keys(axeTotals);
if (!keys.length) console.log("none");
for (const k of keys) {
  console.log(k);
  axeTotals[k].slice(0, 4).forEach((x) => console.log("  " + x));
}
console.log(`\nCONTACT FLOW — PASS: ${pass}  FAIL: ${fail}`);
