#!/usr/bin/env node
/**
 * Browser test runner: `npm run test:browser [-- suite …]`
 *
 * Tests the existing production build (run `npm run build` first) in the
 * installed Chrome, one suite at a time to keep memory use low. Enquiry tests
 * talk only to a mock endpoint on this computer. Nothing is ever sent out.
 * Screenshots and logs go to review/browser/ (not committed).
 */
import { spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ROUTES } from "./shared.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const out = join(root, "review", "browser");
const PORT = 4310;
const MOCK = 4399;
const base = `http://localhost:${PORT}`;
const mock = `http://localhost:${MOCK}`;
const mockLog = join(out, "mock-webhook.jsonl");
const node = process.execPath;
const script = (name) => join(here, name);

if (!existsSync(join(root, ".next", "BUILD_ID"))) {
  console.error("No production build found. Run `npm run build` first.");
  process.exit(1);
}
mkdirSync(out, { recursive: true });

/** Enquiry settings per server. The default server must ignore any local .env values. */
const off = Object.fromEntries(
  ["ENQUIRY", "CAREERS", "PARTNERS"].flatMap((p) => [
    [`${p}_ENABLED`, ""],
    [`${p}_WEBHOOK_URL`, ""],
  ]),
);
const preview = off;
const urlOnly = { ...off, ENQUIRY_WEBHOOK_URL: `${mock}/hook` };
const live = { ...off, ENQUIRY_ENABLED: "true", ENQUIRY_WEBHOOK_URL: `${mock}/hook` };

const suites = {
  integration: { file: "integration.mjs", args: [base] },
  pages: { file: "pages.mjs", args: [base, join(out, "pages"), ...ROUTES] },
  home: { file: "home.mjs", args: [base, join(out, "home")] },
  nav: { file: "nav.mjs", args: [base, join(out, "nav")] },
  "contact-flow": { file: "contact-flow.mjs", args: [base, join(out, "contact-flow")] },
  seo: { file: "seo.mjs", args: [base, join(out, "seo")] },
  layout: { file: "layout.mjs", args: [base, join(out, "layout")] },
  accessibility: { file: "accessibility.mjs", args: [base] },
  "enquiry-locked": { file: "enquiry-modes.mjs", args: [base, mock, mockLog, "false"], env: urlOnly, mock: true },
  "enquiry-live": { file: "enquiry-modes.mjs", args: [base, mock, mockLog, "true"], env: live, mock: true },
};

const wanted = process.argv.slice(2);
const unknown = wanted.filter((w) => !suites[w]);
if (unknown.length) {
  console.error(`Unknown suite: ${unknown.join(", ")}. Available: ${Object.keys(suites).join(", ")}`);
  process.exit(1);
}

const children = new Set();
const start = (args, env = {}) => {
  const child = spawn(node, args, { cwd: root, env: { ...process.env, ...env }, stdio: "ignore" });
  children.add(child);
  child.on("exit", () => children.delete(child));
  return child;
};
const stop = (child) =>
  new Promise((done) => {
    if (child.exitCode !== null) return done();
    child.on("exit", done);
    child.kill();
  });
const cleanUp = () => children.forEach((c) => c.kill());
process.on("exit", cleanUp);
process.on("SIGINT", () => process.exit(130));

const answers = (url) =>
  fetch(url).then(
    () => true,
    () => false,
  );
async function waitFor(url, child) {
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) break;
    if (await answers(url)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Nothing answered at ${url}`);
}

function runSuite(name, { file, args }) {
  return new Promise((done) => {
    const logFile = join(out, `${name}.txt`);
    const log = createWriteStream(logFile);
    const child = spawn(node, [script(file), ...args], { cwd: root });
    children.add(child);
    child.stdout.pipe(log, { end: false });
    child.stderr.pipe(log, { end: false });
    child.on("close", (code) => {
      children.delete(child);
      log.end(() => {
        const text = readFileSync(logFile, "utf8");
        const total = [...text.matchAll(/PASS:\s*(\d+)\s+FAIL:\s*(\d+)/g)].at(-1);
        const result = { name, passed: +(total?.[1] ?? 0), failed: +(total?.[2] ?? 0) };
        // A crash, or a suite that checked nothing, is a failure.
        result.ok = code === 0 && result.failed === 0 && result.passed > 0;
        console.log(`${result.ok ? "✓" : "✗"} ${name.padEnd(15)} ${result.passed} passed, ${result.failed} failed${code ? ` (exit ${code})` : ""}`);
        if (!result.ok)
          console.log(
            text
              .split("\n")
              .filter((l) => /FAIL |rror/.test(l))
              .slice(0, 15)
              .join("\n") || text.slice(-600),
          );
        done(result);
      });
    });
  });
}

if ((await answers(base)) || (await answers(mock))) {
  console.error(`Ports ${PORT} and ${MOCK} must be free: testing someone else's server would prove nothing.`);
  process.exit(1);
}
const results = [];
for (const name of wanted.length ? wanted : Object.keys(suites)) {
  const suite = suites[name];
  const hook = suite.mock ? start([script("mock-webhook.mjs"), String(MOCK), mockLog]) : null;
  if (hook) await waitFor(`${mock}/mode/ok`, hook);
  const server = start([join(root, "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(PORT)], suite.env ?? preview);
  await waitFor(base, server);
  results.push(await runSuite(name, suite));
  await stop(server);
  if (hook) await stop(hook);
}
const sum = (k) => results.reduce((n, r) => n + r[k], 0);
console.log(`\n${sum("passed")} passed, ${sum("failed")} failed across ${results.length} suite(s). Details: review/browser/`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
