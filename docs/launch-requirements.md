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

## 3. Privacy notice

`/privacy` is an outline only. It is `noindex` and absent from the sitemap.

- [ ] AEVRYN supplies approved legal content for all eight sections, including the legal entity and a privacy contact, reviewed by a qualified adviser for the markets served
- [ ] It names the chosen delivery service and any other processor, where data is held, and for how long
- [ ] Replace the outline (`src/content/privacy.ts`), remove `robots: { index: false }` from `src/app/privacy/page.tsx`, and add `/privacy` to `src/app/sitemap.ts`
- [ ] Replace the "awaiting approved legal content" wording in `src/app/contact/page.tsx` and in `privacyLine` (`src/content/contact.ts`)

## 4. Rate limiting and enquiry delivery

The live path (`src/app/contact/actions.ts`) re-validates input, caps lengths,
checks a honeypot and times out after 10 seconds. It has **no rate limiting**.
That is harmless in preview mode, where it refuses every call.

Before setting `ENQUIRY_ENABLED=true`:

- [ ] The privacy notice (section 3) is published
- [ ] **The preview notice is made conditional.** `enquiry-form.tsx` shows "Online enquiries aren't connected yet — nothing will be sent." in live mode too, which would be false
- [ ] Rate limiting per client, enforced in shared storage or at the edge (for example a Vercel Firewall rule on `POST /contact`). An in-memory counter is not enough: each serverless instance has its own
- [ ] Decide whether a bot challenge is needed, and cover it in the privacy notice if it uses a third party
- [ ] Choose the delivery service; authenticate the webhook (the request currently carries no signature or secret beyond the URL)
- [ ] Alerting for failed deliveries: failures are shown to the visitor but not logged or retried
- [ ] Test the live path end to end against the real service

## 5. Other content and configuration

- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final domain **at build time**; sitemap URLs are fixed when the site is built
- [ ] Approved logo and icon; founder portraits; project imagery
- [ ] Case studies: each needs explicit approval and approved content. `scripts/verify-unpublished.mjs` must also be told about an approval (`const approved = [...]` in `projects.ts`), otherwise the build fails
- [ ] First Insights articles
- [ ] Two FAQ answers awaiting confirmation (`npm run content:pending`)
- [ ] Contact email, location and social links, if they are to be shown
- [ ] Canonical URLs and social sharing (Open Graph) tags: none exist yet
