#!/usr/bin/env node
/**
 * `npm run test:fixtures` — publication switches and live form delivery.
 *
 * Copies the project to a temporary folder OUTSIDE the repository, switches on
 * approvals there with obviously fake content, builds that copy, and tests it
 * against mock HTTPS services on this computer. The real project files are
 * never edited, no real service is contacted, and the copy is deleted.
 */
import { execFileSync, spawn } from "node:child_process";
import { createHmac, randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, rmdirSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "../browser/shared.mjs";
import { HOST, startMocks } from "./mock-services.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const shots = join(root, "review", "fixtures");
mkdirSync(shots, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), "aevryn-fixture-"));
const PORT = 4320;
const MOCKS = 4443;
const base = `http://localhost:${PORT}`;
const mocks = `https://${HOST}:${MOCKS}`;
const SECRET = "fixture-signing-secret-0123456789-abcdef";
const TOKEN = "fixture-store-token";
const APPROVALS = "src/content/approvals.ts";
const realApprovals = readFileSync(join(root, APPROVALS), "utf8");

let pass = 0;
let fail = 0;
const section = (t) => console.log(`\n== ${t}`);
const check = (name, ok, detail = "") => {
  if (ok) pass++;
  else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (f) => readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n");
const write = (f, s) => writeFileSync(join(dir, f), s);
const edit = (f, ...pairs) => {
  let s = read(f);
  for (const [from, to] of pairs) {
    if (s.split(from).length !== 2) throw new Error(`fixture edit no longer matches ${f}: ${from}`);
    s = s.replace(from, () => to);
  }
  write(f, s);
};
const servers = new Set();
let mock;

async function removeCopy() {
  for (const s of servers) s.kill();
  await wait(500);
  const link = join(dir, "node_modules");
  // Remove the link itself first, so deleting the folder can't reach the real modules.
  if (existsSync(link)) {
    if (process.platform === "win32") rmdirSync(link);
    else unlinkSync(link);
  }
  if (existsSync(link)) throw new Error(`Link still present; not deleting ${dir}`);
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}

const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(ENQUIRY|CAREERS|PARTNERS|FORMS|UPSTASH|VERCEL|NEXT_PUBLIC)(_|$)/.test(k)));
const ca = join(dir, "mock-cert.pem");
const next = join(root, "node_modules", "next", "dist", "bin", "next");
const exec = (args, env = {}) => {
  try {
    return { code: 0, out: execFileSync(process.execPath, args, { cwd: dir, env: { ...cleanEnv, ...env }, encoding: "utf8", stdio: "pipe" }) };
  } catch (e) {
    return { code: e.status ?? 1, out: `${e.stdout}${e.stderr}` };
  }
};
const build = (env) => {
  rmSync(join(dir, ".next"), { recursive: true, force: true });
  return exec([next, "build", "--webpack"], env);
};

/** All settings present: every form the fixture's privacy notice covers should be live. */
const full = {
  NODE_EXTRA_CA_CERTS: ca,
  ENQUIRY_ENABLED: "true",
  ENQUIRY_WEBHOOK_URL: `${mocks}/hook/contact`,
  CAREERS_ENABLED: "true",
  CAREERS_WEBHOOK_URL: `${mocks}/hook/careers`,
  PARTNERS_ENABLED: "true",
  PARTNERS_WEBHOOK_URL: `${mocks}/hook/partners`,
  FORMS_SIGNING_SECRET: SECRET,
  FORMS_ALERT_WEBHOOK_URL: `${mocks}/alert`,
  UPSTASH_REDIS_REST_URL: `${mocks}/store`,
  UPSTASH_REDIS_REST_TOKEN: TOKEN,
};
const answers = () =>
  fetch(base).then(
    () => true,
    () => false,
  );
async function serve(env) {
  const child = spawn(process.execPath, [next, "start", "-p", String(PORT)], { cwd: dir, env: { ...cleanEnv, ...env }, stdio: "pipe" });
  servers.add(child);
  const s = { log: "" };
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (s.log += d));
  s.stop = () =>
    new Promise((r) => {
      child.once("exit", () => {
        servers.delete(child);
        r();
      });
      child.kill();
    });
  for (let i = 0; i < 80; i++) {
    if (child.exitCode !== null) throw new Error(`server stopped: ${s.log}`);
    if (await answers()) return s;
    await wait(300);
  }
  throw new Error(`server did not start: ${s.log}`);
}

// ── Calling the server functions directly, as an attacker could ──────────
let actions;
const call = async (name, args, { ip = "203.0.113.1", headers = {} } = {}) => {
  const res = await fetch(`${base}/contact`, {
    method: "POST",
    headers: { "next-action": actions[name], "content-type": "text/plain;charset=UTF-8", accept: "text/x-component", origin: base, "x-real-ip": ip, ...headers },
    body: typeof args === "string" ? args : JSON.stringify(args),
  });
  const text = await res.text();
  return { http: res.status, status: text.match(/"status":"(\w+)"/)?.[1], text };
};
const enquiry = (o = {}) => ({
  projectType: "branding",
  divisions: ["branding"],
  description: "Fixture description that is longer than thirty characters.",
  timing: "",
  name: "Fixture Person",
  email: "fixture.person@example.com",
  company: "",
  country: "India",
  website: "",
  ...o,
});
const application = (o = {}) => ({
  discipline: "branding",
  note: "Fixture note that is comfortably longer than thirty characters.",
  link: "https://example.com/cv",
  name: "Fixture Person",
  email: "fixture.person@example.com",
  country: "India",
  ...o,
});
const contact = (o, id = randomUUID(), opts) => call("submitEnquiry", [enquiry(o), id], opts);
const apply = (o, extra = { website: "" }, id = randomUUID(), opts) => call("submitIntake", ["careers", application(o), extra, id], opts);
const PERSONAL = ["fixture.person", "Fixture Person", "Fixture description", "Fixture note", "203.0.113"];
const clean = (text) => PERSONAL.every((p) => !text.includes(p));

async function prepare() {
  for (const f of ["src", "public", "scripts", "package.json", "tsconfig.json", "next.config.ts", "postcss.config.mjs"]) cpSync(join(root, f), join(dir, f), { recursive: true });
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"), "junction");
  write("openssl.cnf", `[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=aevryn-mock\n[ext]\nsubjectAltName=IP:${HOST}\nbasicConstraints=critical,CA:TRUE\n`);
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-keyout", "mock-key.pem", "-out", "mock-cert.pem", "-config", "openssl.cnf"], {
    cwd: dir,
    stdio: "pipe",
  });
  mock = await startMocks({ port: MOCKS, key: read("mock-key.pem"), cert: read("mock-cert.pem"), token: TOKEN });
}

/** Runs a browser suite against the copy and adds its totals to this run. */
async function suite(file, ...args) {
  const out = await new Promise((done) => {
    const child = spawn(process.execPath, [join(root, "tests", "browser", file), base, ...args], { cwd: root, env: cleanEnv });
    let text = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (text += d));
    child.on("close", (code) => done({ code, text }));
  });
  writeFileSync(join(shots, file.replace(".mjs", ".txt")), out.text);
  const total = [...out.text.matchAll(/PASS:\s*(\d+)\s+FAIL:\s*(\d+)/g)].at(-1);
  pass += Number(total?.[1] ?? 0);
  fail += Number(total?.[2] ?? 0);
  console.log(`  ${file}: ${total?.[1] ?? 0} passed, ${total?.[2] ?? 0} failed`);
  out.text
    .split("\n")
    .filter((l) => /^\s*FAIL /.test(l))
    .forEach((l) => console.log(l));
  if (out.code || !Number(total?.[1])) check(`${file} completed`, false, out.text.slice(-500));
}

async function forms() {
  section("Careers and Partners approved, forms still in preview");
  for (const k of ["careers", "partners"]) edit(APPROVALS, [`  ${k}: false,`, `  ${k}: true,`]);
  const b = build();
  if (b.code) throw new Error(`build failed: ${b.out.slice(-1500)}`);
  const server = await serve({});
  for (const p of ["/careers", "/partners"]) {
    const r = await get(p);
    check(`${p} published by its switch, linked from the footer`, r.status === 200 && (await get("/")).text.includes(`href="${p}"`));
    check(`${p} share image exists`, (await fetch(`${base}/og${p}`)).status === 200);
  }
  await suite("intake-flow.mjs", join(shots, "intake-flow"));
  await suite("pages.mjs", join(shots, "pages"), "/careers", "/partners");
  await server.stop();
}

async function publication() {
  const projects = "src/content/projects.ts";
  edit(
    projects,
    ["const approved = [] as", 'const approved = ["Archverse"] as'],
    [
      "divisions: [] };",
      'divisions: [], ...(["Archverse", "Pfizer"].includes(name) ? { summary: `FIXTURE summary ${slug}`, divisions: ["branding"], caseStudy: { challenge: `FIXTURE challenge ${slug}` } } : {}) };',
    ],
  );
  for (const k of ["privacy", "terms"]) edit(APPROVALS, [`  ${k}: false,`, `  ${k}: true,`]);
  edit(APPROVALS, ["formsCoveredByPrivacy: readonly FormKind[] = [];", 'formsCoveredByPrivacy: readonly FormKind[] = ["contact", "careers"];']);
  const role = (slug, o = {}) =>
    JSON.stringify({
      slug,
      title: `FIXTURE ${slug}`,
      division: "branding",
      summary: "FIXTURE summary </script><b>x</b>",
      responsibilities: ["FIXTURE does"],
      lookingFor: ["FIXTURE looks"],
      location: "FIXTURE place",
      countries: ["IN"],
      remote: true,
      employmentType: "CONTRACTOR",
      postedAt: "2026-01-01",
      closesAt: "2099-01-01",
      approved: true,
      ...o,
    });
  const roles = [role("open-role"), role("draft-role", { approved: false }), role("closed-role", { closesAt: "2026-01-02" }), role("undated-role", { postedAt: "soon" })];
  edit("src/content/careers/roles.ts", ["const roles: readonly Role[] = [];", `const roles: readonly Role[] = [${roles.join(",")}];`]);
  const article = (slug, published) =>
    JSON.stringify({
      slug,
      title: `FIXTURE ${slug}`,
      standfirst: "FIXTURE standfirst",
      category: "design",
      author: "divyani",
      publishedAt: "2026-02-03",
      published,
      body: [{ type: "paragraph", text: "FIXTURE body" }],
    });
  edit("src/content/insights/index.ts", [
    "const articles: readonly Article[] = [];",
    `const articles: readonly Article[] = [${article("live-piece", true)}, ${article("draft-piece", false)}];`,
  ]);

  section("legal text can't be published half-finished");
  let b = build();
  check("approved but empty Privacy text → the build fails, saying why", b.code !== 0 && /marked approved, but its effective date or some section text is missing/.test(b.out));
  for (const f of ["privacy", "terms"]) {
    const file = `src/content/${f}.ts`;
    write(file, read(file).replaceAll("body: null", 'body: ["FIXTURE legal text"]').replace("effective: null", 'effective: "FIXTURE date"'));
  }
  b = build(full);
  if (b.code) throw new Error(`fixture build failed: ${b.out.slice(-1500)}`);
  check("complete fixture builds", true);

  section("project approval switch and build guard");
  let g = exec(["scripts/verify-unpublished.mjs"]);
  check("guard passes: 1 approved, 6 protected", g.code === 0 && /6 protected/.test(g.out), g.out.trim());
  const approvedSource = read(projects);
  edit(projects, ['const approved = ["Archverse"] as', "const approved = [] as"]);
  g = exec(["scripts/verify-unpublished.mjs"]);
  check("same build, approval withdrawn → guard fails, naming Archverse", g.code === 1 && /contains "Archverse"/.test(g.out));
  write(projects, approvedSource.replace("const approved =", "const permitted ="));
  check("unreadable approval list → nothing counts as approved, guard fails", exec(["scripts/verify-unpublished.mjs"]).code === 1);
  write(projects, approvedSource.replace('["Archverse"] as', '["Someone Else"] as'));
  const tsc = exec([join(root, "node_modules", "typescript", "bin", "tsc"), "--noEmit", "-p", "tsconfig.json"]);
  check("approving an unknown project → type error", tsc.code !== 0 && /Someone Else/.test(tsc.out));
  write(projects, approvedSource);
}

const get = async (p) => {
  const r = await fetch(base + p);
  return { status: r.status, text: await r.text() };
};

async function published() {
  section("what the approved fixture publishes");
  check("/work/archverse (approved + case study) → 200", (await get("/work/archverse")).status === 200);
  check("/work/pfizer (case study written, NOT approved) → 404", (await get("/work/pfizer")).status === 404);
  check("approved project appears on /work and its service page", (await get("/work")).text.includes("Archverse") && (await get("/services/branding")).text.includes("Archverse"));
  const rolePage = await get("/careers/open-role");
  check("approved, open role → 200", rolePage.status === 200);
  for (const s of ["draft-role", "closed-role", "undated-role"])
    check(`${s} → 404 and not listed`, (await get(`/careers/${s}`)).status === 404 && !(await get("/careers")).text.includes(s));
  check("published article → 200; draft → 404", (await get("/insights/live-piece")).status === 200 && (await get("/insights/draft-piece")).status === 404);
  const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const job = ld(rolePage.text).find((x) => x["@type"] === "JobPosting");
  check(
    "JobPosting data complete and safely escaped",
    job?.datePosted === "2026-01-01" &&
      job.validThrough.startsWith("2099") &&
      job.jobLocationType === "TELECOMMUTE" &&
      !!job.hiringOrganization.name &&
      job.description.includes("&lt;/script>"),
    Object.keys(job ?? {}).join(),
  );
  const art = ld((await get("/insights/live-piece")).text).find((x) => x["@type"] === "Article");
  check("Article data complete", art?.datePublished === "2026-02-03" && art.author.name === "Divyani" && !!art.image, JSON.stringify(art?.author));
  const map = (await get("/sitemap.xml")).text;
  for (const p of ["/work/archverse", "/careers", "/careers/open-role", "/partners", "/privacy", "/terms", "/insights/live-piece"])
    check(`sitemap gains ${p}`, map.includes(`${p}</loc>`));
  check("sitemap has no unapproved entry", !/pfizer|draft|closed|undated/.test(map));
  for (const p of ["/privacy", "/terms", "/careers", "/partners"]) check(`${p} indexable once approved`, !/name="robots" content="noindex/.test((await get(p)).text));
  const privacy = (await get("/privacy")).text;
  check("approved legal text replaces the outline", privacy.includes("FIXTURE legal text") && !privacy.includes("Awaiting approved"));

  const files = [];
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : files.push(join(d, e.name))));
  walk(join(dir, ".next", "static"));
  walk(join(dir, ".next", "server", "app"));
  const served = files.filter((f) => /static[\\/]|\.(html|rsc|body|meta)$/.test(f));
  const leaks = served.filter((f) => /Pfizer|EirGrid|EARO AI|draft-role|draft-piece|fixture-signing|fixture-store|127\.0\.0\.2/.test(readFileSync(f, "utf8")));
  check(`no unapproved name, draft, secret or destination in ${served.length} served files`, served.length > 100 && leaks.length === 0, leaks.map((f) => relative(dir, f)).join());
}

async function delivery(server) {
  const manifest = JSON.parse(read(".next/server/server-reference-manifest.json"));
  actions = Object.fromEntries(Object.entries(manifest.node).map(([id, v]) => [v.exportedName, id]));
  if (!actions.submitEnquiry || !actions.submitIntake) throw new Error(`server function ids not found: ${JSON.stringify(manifest.node).slice(0, 300)}`);

  section("startup check");
  check(
    "uncovered form reported by name, without any value",
    /"form":"partners","mode":"preview"/.test(server.log) && server.log.includes("not approved for this form") && ![SECRET, TOKEN, HOST].some((v) => server.log.includes(v)),
  );

  section("signed delivery");
  mock.reset();
  let r = await contact();
  check("valid enquiry → sent, exactly one delivery", r.status === "sent" && mock.hooks.length === 1 && mock.alerts.length === 0, `${r.http} ${r.status}`);
  const h = mock.hooks[0];
  const sign = (body) => `sha256=${createHmac("sha256", SECRET).update(`${h.headers["x-aevryn-timestamp"]}.${body}`).digest("hex")}`;
  check("signature verifies against timestamp + raw body", h.headers["x-aevryn-signature"] === sign(h.body));
  check("a changed body no longer matches", h.headers["x-aevryn-signature"] !== sign(`${h.body} `));
  check("timestamp is current", Math.abs(Date.now() / 1000 - h.headers["x-aevryn-timestamp"]) < 10);
  const body = JSON.parse(h.body);
  check(
    "payload: source and fields, no spam trap, no secret",
    body.source === "aevryn.contact" && body.email === "fixture.person@example.com" && !("website" in body) && !h.body.includes(SECRET),
  );
  check("store holds no address, name or message", mock.commands.length > 3 && clean(JSON.stringify([...mock.db])) && clean(JSON.stringify(mock.commands)));
  mock.reset();
  r = await apply({}, { website: "", role: "open-role" });
  check(
    "application for an open role → careers address, with its title",
    r.status === "sent" && mock.hooks[0].url === "/hook/careers" && JSON.parse(mock.hooks[0].body).role === "FIXTURE open-role",
    r.status,
  );

  section("refused before delivery");
  mock.reset();
  const refused = async (name, promise, want) => {
    // A dropped connection also refuses the request, but the server must survive it.
    const x = await promise.catch((e) => ({ http: 0, status: undefined, text: String(e.cause ?? e) }));
    if (!x.http) check(`${name}: connection closed, server still running`, await answers(), x.text.slice(0, 100));
    const ok = want === "rejected" ? x.http >= 400 || x.http === 0 || !x.status : x.status === want;
    check(`${name} → ${want}`, ok && x.status !== "sent" && mock.hooks.length === 0, `HTTP ${x.http}, ${x.status ?? "no result"}`);
  };
  const trap = { website: "" };
  await refused("spam trap filled", contact({ website: "http://spam.example" }), "failed");
  await refused("spam trap missing (careers)", apply({}, {}), "failed");
  await refused("empty fields", contact({ name: "", email: "" }), "invalid");
  await refused("over-long description", contact({ description: "x".repeat(9000) }), "invalid");
  await refused("over-long note", apply({ note: "x".repeat(9000) }), "invalid");
  await refused("javascript: link", apply({ link: "javascript:alert(1)" }), "invalid");
  await refused("wrong types", call("submitEnquiry", [{ name: { a: 1 }, email: ["x"] }, randomUUID()]), "invalid");
  await refused("null input", call("submitIntake", ["careers", null, trap, randomUUID()]), "invalid");
  await refused("null extra", call("submitIntake", ["careers", application(), null, randomUUID()]), "failed");
  await refused("unknown form", call("submitIntake", ["admin", application(), trap, randomUUID()]), "failed");
  await refused("prototype name as form", call("submitIntake", ["__proto__", application(), trap, randomUUID()]), "failed");
  await refused("closed role", apply({}, { website: "", role: "closed-role" }), "failed");
  await refused("missing submission id", call("submitEnquiry", [enquiry()]), "failed");
  await refused("malformed submission id", contact({}, "1"), "failed");
  await refused("2 MB body", contact({ description: "x".repeat(2_000_000) }), "rejected");
  await refused("broken JSON", call("submitEnquiry", "[{"), "rejected");
  await refused("request from another website", contact({}, randomUUID(), { headers: { origin: "https://evil.example" } }), "rejected");
  await refused("form not covered by the privacy notice", call("submitIntake", ["partners", {}, trap, randomUUID()]), "preview");

  section("duplicates");
  mock.reset();
  const id = randomUUID();
  await contact({}, id);
  r = await contact({}, id);
  check("same submission again → reported sent, delivered once", r.status === "sent" && mock.hooks.length === 1);
  r = await contact({ timing: "Spring" }, id);
  check(
    "edited submission → delivered, with a new key",
    r.status === "sent" && mock.hooks.length === 2 && mock.hooks[0].headers["idempotency-key"] !== mock.hooks[1].headers["idempotency-key"],
  );
  mock.reset();
  mock.hook = "slow";
  const twin = randomUUID();
  const both = await Promise.all([contact({}, twin), contact({}, twin)]);
  check("two at the same moment → delivered once", mock.hooks.length === 1 && both.filter((x) => x.status === "sent").length === 1, both.map((x) => x.status).join(" + "));

  section("rate limit");
  mock.reset();
  const codes = [];
  for (let i = 0; i < 7; i++) codes.push((await (i % 2 ? apply() : contact())).status);
  check("5 pass, then limited, shared across forms", codes.join() === "sent,sent,sent,sent,sent,limited,limited" && mock.hooks.length === 5, codes.join());
  check("a different visitor is unaffected", (await contact({}, randomUUID(), { ip: "203.0.113.2" })).status === "sent");
  const rate = [...mock.db].find(([k]) => k.startsWith("aevryn:rate:"));
  check("counter expires within 10 minutes", rate[1].exp - Date.now() <= 600_000 && rate[1].exp > Date.now());
  mock.skew = 601_000;
  check("allowed again after 10 minutes", (await contact()).status === "sent");
  mock.reset();
  const burst = await Promise.all(Array.from({ length: 12 }, () => contact()));
  check("12 at once → only 5 get through", burst.filter((x) => x.status === "sent").length === 5 && mock.hooks.length === 5, burst.map((x) => x.status).join());

  section("failures and alerts");
  const failure = async (name, mode, reason) => {
    mock.reset();
    mock.hook = mode;
    const before = server.log.length;
    const x = await contact();
    await wait(200);
    const log = server.log.slice(before);
    const all = log + mock.alerts.join();
    const a = mock.alerts.map((t) => JSON.parse(t));
    check(
      `${name} → "failed", one alert (${reason})`,
      x.status === "failed" && a.length === 1 && a[0].reason === reason && a[0].form === "contact",
      `${x.status}; ${a[0]?.reason}`,
    );
    check(`${name}: logged, with no personal data or secret`, log.includes(reason) && clean(all) && !all.includes(SECRET));
  };
  await failure("destination error 500", "fail", "webhook-status-500");
  await failure("destination drops the connection", "drop", "webhook-unreachable");
  await failure("destination redirects elsewhere", "redirect", "webhook-unreachable");
  check("redirect not followed", mock.hooks.length === 1);
  await failure("destination never answers (10 s limit)", "timeout", "webhook-timeout");
  mock.reset();
  mock.hook = "fail";
  const retry = randomUUID();
  await contact({}, retry);
  mock.hook = "ok";
  r = await contact({}, retry);
  check(
    "retry after a failure → sent, same idempotency key",
    r.status === "sent" && mock.hooks.length === 2 && mock.hooks[0].headers["idempotency-key"] === mock.hooks[1].headers["idempotency-key"],
  );
  mock.reset();
  mock.store = "down";
  r = await contact();
  check(
    "rate-limit store down → nothing sent, alert raised",
    r.status === "failed" && mock.hooks.length === 0 && JSON.parse(mock.alerts[0] ?? "{}").reason === "rate-limit-store-unavailable",
    r.status,
  );
  mock.reset();
  mock.hook = "fail";
  mock.alert = "fail";
  r = await contact();
  await wait(200);
  check("alert service also down → honest failure, and logged", r.status === "failed" && server.log.includes("form.alert_failed"), r.status);
}

async function browserRun() {
  section("in the browser, all settings present");
  mock.reset();
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const submit = page.locator('form button[type="submit"]');
    const run = async (shot) => {
      await page.goto(`${base}/careers/open-role`, { waitUntil: "load" });
      await page.waitForTimeout(800);
      await page.locator('label[for="careers-discipline-branding"]').click();
      for (const [k, v] of Object.entries(application())) if (k !== "discipline") await page.locator(`#careers-${k}`).fill(v);
      await submit.click();
      await page.waitForTimeout(300);
      const label = await submit.innerText();
      await submit.click();
      await page.locator("form h3", { hasText: /sent/ }).waitFor();
      if (shot) await page.locator("form").screenshot({ path: join(shots, `${shot}.png`) });
      return { label, text: await page.locator("form").innerText() };
    };
    let ui = await run("careers-sent");
    check(
      "live: 'Send application', role named, then success",
      /Send application/.test(ui.label) &&
        ui.text.includes("Applying for FIXTURE open-role") &&
        ui.text.includes("Your application has been sent.") &&
        !ui.text.includes("nothing will be sent"),
    );
    mock.hook = "fail";
    ui = await run("careers-failed");
    check("failure: honest message and Copy", ui.text.includes("wasn’t sent") && ui.text.includes("Copy my application") && !ui.text.includes("has been sent."));
    mock.hook = "ok";
    for (let i = 0; i < 4; i++) ui = await run(i === 3 && "careers-limited");
    check("over the limit: told to wait, text kept", ui.text.includes("try again in about ten minutes"));
  } finally {
    await browser.close();
  }
}

async function missingSettings() {
  section("one setting missing → preview, nothing sent");
  const cases = {
    "its switch": { ENQUIRY_ENABLED: "" },
    'the switch being exactly "true"': { ENQUIRY_ENABLED: "1" },
    "a destination": { ENQUIRY_WEBHOOK_URL: "" },
    "https on the destination": { ENQUIRY_WEBHOOK_URL: `http://${HOST}:${MOCKS}/hook/contact` },
    "a signing secret": { FORMS_SIGNING_SECRET: "" },
    "a long enough secret": { FORMS_SIGNING_SECRET: "short" },
    "a store address": { UPSTASH_REDIS_REST_URL: "" },
    "a store token": { UPSTASH_REDIS_REST_TOKEN: "" },
    "an alert address": { FORMS_ALERT_WEBHOOK_URL: "" },
    "a non-local destination on Vercel": { ENQUIRY_WEBHOOK_URL: "http://localhost:4399/hook", VERCEL: "1" },
  };
  for (const [name, env] of Object.entries(cases)) {
    mock.reset();
    const server = await serve({ ...full, ...env });
    const r = await contact();
    const shown = (await get("/contact")).text.includes("nothing will be sent");
    check(`without ${name}`, r.status === "preview" && shown && mock.hooks.length === 0 && mock.commands.length === 0, `${r.status}, notice ${shown}`);
    await server.stop();
  }
  mock.reset();
  const server = await serve({ ...full, UPSTASH_REDIS_REST_TOKEN: "wrong" });
  const r = await contact();
  check("wrong store token → nothing sent", r.status === "failed" && mock.hooks.length === 0, r.status);
  await server.stop();
}

try {
  await prepare();
  await forms();
  await publication();
  const server = await serve(full);
  await published();
  await delivery(server);
  await browserRun();
  await server.stop();
  await missingSettings();
} catch (e) {
  check("fixture run completed", false, e.stack);
} finally {
  await mock?.close();
  await removeCopy();
}
section("clean-up");
check("temporary copy deleted; real modules intact", !existsSync(dir) && existsSync(next));
check("real approvals file unchanged, everything still off", readFileSync(join(root, APPROVALS), "utf8") === realApprovals && !/: true,/.test(realApprovals));
console.log(`\nFIXTURES — PASS: ${pass}  FAIL: ${fail}`);
process.exit(fail ? 1 : 0);
