# Outstanding requirements before launch

Recorded at Stage 5e (final integrated testing). Automated tests ran in desktop
Chrome with emulated viewports; nothing below has been done yet.

## 1. Real-device testing

Emulation doesn't reproduce touch physics, browser toolbars, on-screen
keyboards, GPU limits or Safari. Test at least:

| Device | Browser |
|---|---|
| iPhone (a current model and an older/smaller one) | Safari |
| Android phone (one mid-range) | Chrome |
| iPad | Safari, portrait and landscape |
| Mac | Safari and Firefox |
| Windows | Edge and Firefox |

On each, check:

- [ ] Homepage hero and full-screen menu with the browser toolbar showing and hidden; notch and home-bar safe areas
- [ ] Swipe galleries (Homepage work, Product Design journey, Media Production reel) don't trap vertical scrolling
- [ ] Scroll-driven sections (Technology anatomy, Launch countdown) are smooth on the mid-range phone
- [ ] Contact: on-screen keyboard never covers the active field or Continue; focusing a field doesn't zoom the page; autofill works
- [ ] "Copy my enquiry" works in iOS Safari, and the manual fallback is usable
- [ ] Theme follows the system setting, and the toggle persists after a reload
- [ ] System "Reduce motion" is respected; layout holds at 200% zoom and with larger text

## 2. Screen-reader testing

axe finds only a portion of accessibility problems. A person needs to test with:

- [ ] NVDA + Firefox or Chrome (Windows)
- [ ] VoiceOver + Safari (macOS)
- [ ] VoiceOver + Safari (iOS)
- [ ] TalkBack + Chrome (Android)

Tasks:

- [ ] Open the menu, expand Services, follow a link, close with Escape; nothing behind the menu is read
- [ ] After following a link, the new page is announced
- [ ] Complete the enquiry: step changes, error summary, field errors, selected options and the "Nothing has been sent" result are all announced
- [ ] "Copied to your clipboard." is announced once
- [ ] Tab sets (Homepage services, Branding, Creative formats, Talent criteria, About briefs, Approach stages) announce name, position and selection
- [ ] The Approach engagement builder announces its summary without being noisy

## 3. Legal pages

`/privacy` and `/terms` are outlines only. They are `noindex` and absent from the sitemap.

- [ ] AEVRYN supplies approved legal content for every section, including the legal entity and a privacy contact, reviewed by a qualified adviser for the markets served
- [ ] The privacy notice covers clients, applicants and partners, and names the delivery service, the rate-limit store and any other processor, where data is held, and for how long
- [ ] Fill in `src/content/privacy.ts` and `src/content/terms.ts`, then set `privacy` and `terms` to `true` in `src/content/approvals.ts`. That publishes the text, lifts `noindex`, adds the pages to the sitemap and updates the form wording. A missing section fails the build

## 4. Live forms

Signing, rate limiting, duplicate protection, failure alerts and per-form
switches are built (Stage 6F) but have only been compiled, not tested against
real services. Every form is in preview mode. Follow `docs/live-forms.md`.

- [ ] Choose a destination and recipient for each form
- [ ] Create the Upstash store and the alert destination
- [ ] Prove limits, signatures and duplicate handling on a preview deployment
- [ ] Decide whether a bot check is needed, and cover it in the privacy notice

## 5. Other content and configuration

- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final domain **at build time**; sitemap URLs are fixed when the site is built
- [ ] Approved logo and icon, hero photo, founder portraits (`docs/asset-guide.md`); project imagery
- [ ] Case studies: each needs explicit approval and approved content. Add its name to `approved` in `src/content/projects.ts`; pages and the build guard both read that list
- [ ] First Insights articles
- [ ] Two FAQ answers awaiting confirmation (`npm run content:pending`)
- [ ] Contact email, location and social links, if they are to be shown
- [x] Canonical URLs, share images, Organization, WebSite and breadcrumb data (Stage 6C)
- [ ] Careers: confirm whether open applications are welcome, approve the copy (`careers` in `approvals.ts`) and add any real roles to `src/content/careers/roles.ts`
- [ ] Partners: approve the copy (`partners` in `approvals.ts`)
- [ ] Browser tests: run the full suite and extend it to Careers, Partners, Terms, share images and the security policy
- [ ] Performance: measure against the Stage 6E targets
