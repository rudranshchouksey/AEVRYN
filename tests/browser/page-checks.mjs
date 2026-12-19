import { galleryKeyboard, persimmonContrast } from "./helpers.mjs";
// Page-specific interaction checks for Stage 4 (see pages.mjs).
const absent = async (page, text) => !(await page.evaluate((t) => document.documentElement.innerHTML.includes(t), text));

const pageChecks = {
  "/services/technology-ai": async ({ page, check, run, dir, wait }) => {
    check("unconfirmed FAQ not rendered or shipped", await absent(page, "take over an existing"));
    const animated = run.name === "desktop" && !run.reduced;
    await page.evaluate(() => document.getElementById("anatomy-title").closest("section").scrollIntoView());
    await wait(page, 600);
    const sticky = await page.evaluate(() => !!document.querySelector('section[aria-labelledby="anatomy-title"] .sticky'));
    check(`anatomy: ${animated ? "scroll-driven (sticky)" : "static list"}`, sticky === animated);
    if (animated) {
      const y = await page.evaluate(() => {
        const s = document.querySelector('section[aria-labelledby="anatomy-title"] .sticky').parentElement;
        return s.getBoundingClientRect().top + scrollY + s.offsetHeight * 0.75 - innerHeight;
      });
      await page.evaluate((y) => scrollTo(0, y), y);
      await wait(page, 900);
      const cur = await page.evaluate(() => document.querySelector('section[aria-labelledby="anatomy-title"] [aria-current="step"] h3')?.textContent);
      check("anatomy advances to a deeper layer on scroll", !!cur && cur !== "Interface", cur);
      await page.screenshot({ path: `${dir}/sig-anatomy-exploded.png` });
      // Signal field reacts to the pointer
      await page.evaluate(() => scrollTo(0, 0));
      await wait(page, 500);
      await page.mouse.move(900, 300);
      await page.mouse.move(950, 320);
      await wait(page, 500);
      const on = await page.evaluate(() => document.querySelector("[data-pointer]")?.dataset.pointer);
      check("signal field lights up around the pointer", on === "on");
      await page.screenshot({ path: `${dir}/sig-signal-pointer.png` });
    }
  },
  "/services/product-design": async (ctx) => {
    await galleryKeyboard(ctx, "journey-title");
    const { page, check, run, wait } = ctx;
    await page.evaluate(() => document.getElementById("journey-title").closest("section").scrollIntoView());
    await wait(page, 700);
    const pinned = await page.evaluate(() => !!document.querySelector('section[aria-labelledby="journey-title"] .sticky'));
    const expect = run.name === "desktop" && !run.reduced;
    check(`journey map ${expect ? "pinned" : "swipeable"}`, pinned === expect);
    const steps = await page.evaluate(() => document.querySelectorAll('ul[aria-label="Steps in a typical product journey"] > li').length);
    check("journey has 6 steps", steps === 6, String(steps));
    // Wireframe resolves with scroll: fill opacity increases
    await page.evaluate(() => scrollTo(0, 0));
    await wait(page, 400);
    const f0 = await page.evaluate(() => getComputedStyle(document.querySelectorAll('section[aria-labelledby="page-title"] svg rect')[3]).fillOpacity);
    await page.evaluate(() => scrollTo(0, innerHeight * 0.6));
    await wait(page, 600);
    const f1 = await page.evaluate(() => getComputedStyle(document.querySelectorAll('section[aria-labelledby="page-title"] svg rect')[3]).fillOpacity);
    check(run.reduced ? "wireframe shown resolved (reduced motion)" : "wireframe resolves as you scroll", run.reduced ? +f0 === 1 : +f1 > +f0, `${f0} → ${f1}`);
  },
  "/services/branding": async ({ page, check, dir, wait }) => {
    const tabs = page.getByRole("tablist", { name: "Parts of a brand system" }).getByRole("tab");
    check("4 brand-system tabs", (await tabs.count()) === 4);
    await tabs.first().scrollIntoViewIfNeeded();
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await wait(page, 700);
    const st = await page.evaluate(() => ({
      sel: document.querySelector('[role=tablist][aria-label="Parts of a brand system"] [aria-selected=true]')?.textContent,
      panel: document.getElementById("bs-panel")?.textContent ?? "",
    }));
    check("ArrowRight moves to Voice; panel follows", st.sel === "Voice" && st.panel.includes("We avoid"), st.sel);
    await page.locator("#bs-panel").scrollIntoViewIfNeeded();
    await wait(page, 300);
    await page.screenshot({ path: `${dir}/sig-brand-voice.png` });
    await page.keyboard.press("End");
    await wait(page, 600);
    check(
      "End jumps to Application",
      (await page.evaluate(() => document.querySelector('[aria-label="Parts of a brand system"] [aria-selected=true]')?.textContent)) === "Application",
    );
  },
  "/services/creative-advertising": async (ctx) => {
    await persimmonContrast(ctx);
    const { page, check, dir, wait } = ctx;
    const tabs = page.getByRole("tablist", { name: "Formats" }).getByRole("tab");
    check("4 format tabs", (await tabs.count()) === 4);
    await tabs.first().scrollIntoViewIfNeeded();
    const ratio = () =>
      page.evaluate(() => {
        const f = document.querySelector("#fmt-panel > div");
        const r = f.getBoundingClientRect();
        return +(r.width / r.height).toFixed(2);
      });
    const r0 = await ratio();
    await tabs.nth(2).click();
    await wait(page, 1300);
    const r2 = await ratio();
    check("story format reshapes the frame to 9:16", Math.abs(r2 - 0.56) < 0.04 && Math.abs(r0 - 3) < 0.1, `${r0} → ${r2}`);
    await page.locator("#fmt-panel").scrollIntoViewIfNeeded();
    await wait(page, 300);
    await page.screenshot({ path: `${dir}/sig-format-story.png` });
    await tabs.nth(2).focus();
    await page.keyboard.press("ArrowDown");
    await wait(page, 1300);
    const r3 = await ratio();
    check("ArrowDown moves to Print (A-size)", Math.abs(r3 - 0.71) < 0.04, String(r3));
    // the frame must fit the viewport height
    const fits = await page.evaluate(() => document.querySelector("#fmt-panel > div").getBoundingClientRect().height <= innerHeight);
    check("format frame fits the screen", fits);
  },
  "/services/marketing-growth": async ({ page, check, dir, wait }) => {
    check("unconfirmed results-guarantee FAQ not shipped", await absent(page, "guarantee results"));
    const btn = page.getByRole("button", { name: "Email" });
    await btn.scrollIntoViewIfNeeded();
    await btn.focus();
    await page.keyboard.press("Enter");
    await wait(page, 800);
    const st = await page.evaluate(() => ({
      pressed: [...document.querySelectorAll("table button[aria-pressed=true]")].map((b) => b.textContent.trim()),
      live: document.querySelector("[aria-live=polite]")?.textContent ?? "",
    }));
    check("channel toggles via keyboard and explains its role", st.pressed.join() === "Email" && st.live.includes("relationship"), JSON.stringify(st.pressed));
    await page.locator("table").scrollIntoViewIfNeeded();
    await wait(page, 300);
    await page.screenshot({ path: `${dir}/sig-channel-score.png` });
  },
  "/services/media-production": async (ctx) => {
    await galleryKeyboard(ctx, "reel-title");
    const { page, check, run, wait } = ctx;
    await page.evaluate(() => document.getElementById("reel-title").closest("section").scrollIntoView());
    await wait(page, 700);
    const pinned = await page.evaluate(() => !!document.querySelector('section[aria-labelledby="reel-title"] .sticky'));
    const expect = run.name === "desktop" && !run.reduced;
    check(`production reel ${expect ? "pinned" : "swipeable"}`, pinned === expect);
    check("4 production stages", (await page.evaluate(() => document.querySelectorAll('ul[aria-label="Production stages"] > li').length)) === 4);
    await page.evaluate(() => scrollTo(0, 0));
    await wait(page, 1600);
    const clip = await page.evaluate(() => getComputedStyle(document.querySelector(".letterbox-frame")).clipPath);
    check("letterbox fully open after entrance", /inset\(0(px|%)?( 0(px|%)?)*\)|none/.test(clip), clip);
  },
  "/services/talent-partnerships": async ({ page, check, dir, wait }) => {
    const tabs = page.getByRole("tablist", { name: "Fit criteria" }).getByRole("tab");
    check("4 fit-criteria tabs", (await tabs.count()) === 4);
    await tabs.first().scrollIntoViewIfNeeded();
    await tabs.first().focus();
    await page.keyboard.press("ArrowDown");
    await wait(page, 700);
    const st = await page.evaluate(() => ({
      sel: document.querySelector('[aria-label="Fit criteria"] [aria-selected=true]')?.textContent,
      panel: document.getElementById("fit-panel")?.textContent ?? "",
    }));
    check("ArrowDown selects Shared values; question shown", /Shared values/.test(st.sel ?? "") && st.panel.includes("proud"), st.sel);
    await page.locator("#fit-panel").scrollIntoViewIfNeeded();
    await wait(page, 300);
    await page.screenshot({ path: `${dir}/sig-fit.png` });
  },
  "/services/business-launch": async (ctx) => {
    await persimmonContrast(ctx);
    const { page, check, run, dir, wait } = ctx;
    const animated = !run.reduced;
    // Read from the top of the page (the suite has already scrolled to the end).
    await page.evaluate(() => scrollTo(0, 0));
    await wait(page, 700);
    const t0 = await page.evaluate(() => document.querySelector('section[aria-labelledby="page-title"] p.tabular-nums')?.textContent?.replace(/\s+/g, " "));
    await page.evaluate(() => scrollTo(0, innerHeight * 0.9));
    await wait(page, 700);
    const t1 = await page.evaluate(() => document.querySelector('section[aria-labelledby="page-title"] p.tabular-nums')?.textContent?.replace(/\s+/g, " "));
    check(
      animated ? "countdown starts at T – 90 and runs down with scroll" : "countdown static at T – 0",
      animated ? /– 90$/.test(t0 ?? "") && t0 !== t1 : /– 0$/.test(t1 ?? ""),
      `${t0} → ${t1}`,
    );
    await page.evaluate(() => {
      const ol = document.querySelector('section[aria-labelledby="runway-title"] ol');
      scrollTo(0, ol.getBoundingClientRect().top + scrollY + ol.offsetHeight * 0.8 - innerHeight * 0.55);
    });
    await wait(page, 900);
    const cur = await page.evaluate(() => document.querySelector('section[aria-labelledby="runway-title"] [aria-current=step] h3')?.textContent);
    check("runway marks the current phase", !!cur && cur !== "Foundations", cur);
    await page.screenshot({ path: `${dir}/sig-runway.png` });
  },
  "/about": async ({ page, check, dir, wait }) => {
    const h1 = await page.evaluate(() => document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim());
    check("h1 is the exact tagline", h1 === "Made by two. Seen by everyone.", h1);
    const tabs = page.getByRole("tablist", { name: "Briefs" }).getByRole("tab");
    check("3 brief tabs", (await tabs.count()) === 3);
    await tabs.first().scrollIntoViewIfNeeded();
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await wait(page, 700);
    const st = await page.evaluate(() => ({
      sel: document.querySelector('[aria-label="Briefs"] [aria-selected=true]')?.textContent,
      n: document.querySelectorAll("#lens-panel article").length,
      txt: document.getElementById("lens-panel")?.textContent ?? "",
    }));
    check(
      "ArrowRight selects 'Refreshing a brand'; both lenses shown",
      st.sel === "Refreshing a brand" && st.n === 2 && /Divyani/.test(st.txt) && /Rudransh/.test(st.txt),
      JSON.stringify({ sel: st.sel, n: st.n }),
    );
    await page.locator("#lens-panel").scrollIntoViewIfNeeded();
    await wait(page, 300);
    await page.screenshot({ path: `${dir}/sig-lenses.png` });
    for (const bad of ["founded in", "Founded in", "established in", "based in"])
      check(`no origin claim "${bad}"`, !(await page.evaluate((b) => document.body.innerText.includes(b), bad)));
  },
  "/approach": async ({ page, check, run, dir, wait }) => {
    const desktop = run.name === "desktop";
    if (desktop) {
      const tabs = page.getByRole("tablist", { name: "The six stages" }).getByRole("tab");
      check("6 stage tabs", (await tabs.count()) === 6);
      await tabs.first().scrollIntoViewIfNeeded();
      await tabs.first().focus();
      await page.keyboard.press("End");
      await wait(page, 800);
      const st = await page.evaluate(() => ({
        sel: document.querySelector('[aria-label="The six stages"] [aria-selected=true]')?.textContent,
        panel: document.getElementById("stage-panel")?.textContent ?? "",
      }));
      check(
        "End selects Grow; panel shows the four questions",
        /Grow/.test(st.sel ?? "") && ["What happens", "What you receive", "Who’s involved", "Decisions you make"].every((x) => st.panel.includes(x)),
        st.sel,
      );
      await page.locator("#stage-panel").scrollIntoViewIfNeeded();
      await wait(page, 300);
      await page.screenshot({ path: `${dir}/sig-stages.png` });
    } else {
      const btns = page.locator("h3 > button[aria-expanded]");
      check("6 stage accordions on touch", (await btns.count()) === 6);
      await btns.nth(2).scrollIntoViewIfNeeded();
      await btns.nth(2).click();
      await wait(page, 800);
      const ex = await page.evaluate(() => [...document.querySelectorAll("h3 > button[aria-expanded]")].map((b) => b.getAttribute("aria-expanded")));
      check("tapping Design opens it (one open)", ex[2] === "true" && ex.filter((x) => x === "true").length === 1, ex.join(","));
    }
    // Engagement builder
    const boxes = page.locator('fieldset input[type="checkbox"]');
    check("8 division checkboxes", (await boxes.count()) === 8);
    await boxes.nth(0).scrollIntoViewIfNeeded();
    await boxes.nth(0).focus();
    await page.keyboard.press("Space");
    await wait(page, 300);
    const one = await page.evaluate(() => document.querySelector('[aria-live="polite"]')?.textContent ?? "");
    await boxes.nth(2).focus();
    await page.keyboard.press("Space");
    await wait(page, 300);
    const two = await page.evaluate(() => ({
      live: document.querySelector('[aria-live="polite"]')?.textContent ?? "",
      href: [...document.querySelectorAll("a")].find((a) => a.textContent.includes("Continue to enquiry"))?.getAttribute("href"),
    }));
    check("builder: one division → focused engagement", one.includes("One division"), one.slice(0, 40));
    check("builder: two divisions → integrated, link carries both", two.live.includes("2 divisions") && two.href === "/contact?service=technology-ai,branding", two.href);
    await page.locator("fieldset").scrollIntoViewIfNeeded();
    await wait(page, 300);
    await page.screenshot({ path: `${dir}/sig-builder.png` });
  },
  "/work": async ({ page, check, dir }) => {
    const st = await page.evaluate(() => ({
      text: document.body.innerText,
      workLinks: [...document.querySelectorAll('main a[href^="/work/"]')].length,
      images: document.querySelectorAll("main img").length,
    }));
    check("agreed pending message shown exactly", st.text.includes("Case studies are taking shape. More of our work will be revealed soon."));
    check("no links to case studies", st.workLinks === 0, String(st.workLinks));
    check("no project imagery", st.images === 0, String(st.images));
    check(
      "outline shows the four parts",
      ["The challenge", "The approach", "The craft", "The outcome"].every((x) => st.text.includes(x)),
    );
    for (const slug of ["earo-ai", "script-assist", "dr-reddys", "pfizer", "eirgrid"]) {
      const r = await page.request.get(new URL(`/work/${slug}`, page.url()).href);
      check(`/work/${slug} is 404 (not approved)`, r.status() === 404, String(r.status()));
    }
    await page.screenshot({ path: `${dir}/sig-darkroom.png` });
  },
  "/insights": async ({ page, check }) => {
    const st = await page.evaluate(() => ({
      text: document.body.innerText,
      times: document.querySelectorAll("main time").length,
      articleLinks: [...document.querySelectorAll('main a[href^="/insights/"]')].length,
    }));
    check(
      "six approved categories listed",
      ["Design", "Technology & AI", "Brand", "Marketing & Growth", "Media & Culture", "Studio Notes"].every((c) => st.text.includes(c)),
    );
    check("every category honestly says 'No articles yet'", (st.text.match(/No articles yet/g) ?? []).length === 6);
    check("empty state shown", st.text.includes("The first pieces are being written."));
    check("no dates, bylines or article links", st.times === 0 && st.articleLinks === 0 && !/min read/.test(st.text));
    for (const slug of ["hello-world", "design", "first-article"]) {
      const r = await page.request.get(new URL(`/insights/${slug}`, page.url()).href);
      check(`/insights/${slug} is 404 (unpublished)`, r.status() === 404, String(r.status()));
    }
  },
  "/privacy": async ({ page, check }) => {
    const st = await page.evaluate(() => ({
      text: document.body.innerText,
      robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
      sections: [...document.querySelectorAll("main ol li h2")].map((h) => h.textContent),
      placeholders: (document.body.innerText.match(/Awaiting approved legal content\./g) ?? []).length,
    }));
    check("status: awaiting approved legal content (exact)", st.text.includes("This privacy notice is awaiting approved legal content. It will be published here once finalised."));
    check("8 section headings, each marked awaiting content", st.sections.length === 8 && st.placeholders === 8, `${st.sections.length}/${st.placeholders}`);
    check("no compliance or policy claims", !/\b(GDPR|DPDP|CCPA|compl(y|iant|iance)|we collect|we use your|we will not|we never|we share)\b/i.test(st.text));
    check("not indexed (robots noindex)", /noindex/.test(st.robots), st.robots);
  },
};

export default pageChecks;
