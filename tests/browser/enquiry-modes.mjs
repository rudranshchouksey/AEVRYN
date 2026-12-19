// Tests the DORMANT live path against the mock webhook. Usage: node enquiry-modes.mjs <base> <mockBase> <logFile> <expectLive>
import { launch } from "./shared.mjs";
import { readFileSync } from "node:fs";
const [, , base, mock, log, expectLive] = process.argv;
const b = await launch();
let pass = 0,
  fail = 0;
const check = (n, ok, d = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`);
};
const hits = () =>
  readFileSync(log, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l))
    .filter((h) => !h.url.startsWith("/mode"));

async function fillAndFinish(page, { honeypot = false } = {}) {
  await page.goto(base + "/contact?service=branding", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const next = async () => {
    await page.locator('form button[type="submit"]').click();
    await page.waitForTimeout(600);
  };
  await next(); // project type pre-selected
  await next(); // disciplines
  await page.locator("#f-description").fill("Live-path test description that is comfortably longer than thirty characters.");
  await next();
  await page.locator("#f-name").fill("Live Test");
  await page.locator("#f-email").fill("live.test@example.com");
  await page.locator("#f-country").fill("India");
  if (honeypot)
    await page.evaluate(() => {
      const i = document.getElementById("f-website");
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      set.call(i, "http://spam.example");
      i.dispatchEvent(new Event("input", { bubbles: true }));
    });
  await next(); // to review
  const label = await page.locator('form button[type="submit"]').innerText();
  await page.locator('form button[type="submit"]').click();
  await page.waitForTimeout(2500);
  const notice = await page.evaluate(() => document.body.innerText.includes("nothing will be sent"));
  return { label, notice, heading: await page.evaluate(() => document.querySelector("form h3")?.textContent) };
}

const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
if (expectLive === "true") {
  console.log("\n== live mode (ENQUIRY_ENABLED=true + webhook)");
  await fetch(mock + "/mode/ok");
  let r = await fillAndFinish(page);
  const h = hits();
  check("button reads 'Send enquiry' only when live", r.label.includes("Send enquiry"), r.label);
  check("live mode never claims 'nothing will be sent'", !r.notice);
  check("success shown only after a real 2xx from the webhook", r.heading === "Your enquiry has been sent." && h.length === 1, `${r.heading} / ${h.length} hit(s)`);
  const payload = h[0] ? JSON.parse(h[0].body) : {};
  check(
    "payload is the validated enquiry, without the honeypot",
    payload.email === "live.test@example.com" && payload.projectType === "branding" && !("website" in payload) && payload.source === "aevryn.contact",
    JSON.stringify(payload).slice(0, 120),
  );

  r = await fillAndFinish(page, { honeypot: true });
  check(
    "honeypot filled → refused honestly ('wasn't sent'), webhook NOT called",
    r.heading === "Your enquiry wasn’t sent." && hits().length === 1,
    `${r.heading} / ${hits().length}`,
  );

  await fetch(mock + "/mode/fail");
  r = await fillAndFinish(page);
  const copyVisible = await page.getByRole("button", { name: "Copy my enquiry" }).isVisible();
  check("webhook error → honest failure + Copy offered, no success", r.heading === "Your enquiry wasn’t sent." && copyVisible, r.heading);
} else {
  console.log("\n== URL set but ENQUIRY_ENABLED not true → must stay preview");
  const r = await fillAndFinish(page);
  check(
    "still preview: 'Prepare my enquiry' and 'Nothing has been sent.'",
    r.label.includes("Prepare my enquiry") && r.heading === "Nothing has been sent.",
    `${r.label} / ${r.heading}`,
  );
  check("preview notice shown", r.notice);
  check("webhook never called", hits().length === 0, String(hits().length));
}
await b.close();
console.log(`LIVE-PATH — PASS: ${pass}  FAIL: ${fail}`);
