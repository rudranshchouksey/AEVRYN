# AEVRYN — website

Official website for **AEVRYN** — *Made by two. Seen by everyone.*

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion.

## Develop

```bash
npm ci
npm run dev        # http://localhost:3000
```

Node.js 20.9 or newer.

## Quality gates

| Command | What it checks |
|---|---|
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint, including strict `jsx-a11y` accessibility rules |
| `npm run audit:brand` | Only the six approved brand colours, the exact tagline, Fraunces + DM Sans only (also runs automatically before every build) |
| `npm run build` | Production build, then two post-build guards: the compiled CSS contains all six brand tokens, and **no unapproved project name appears in any page or client script** |
| `npm run test:browser` | Browser tests of the production build in installed Chrome: pages, navigation, enquiry flow, layout, accessibility with measured contrast. Build first; add suite names to run only some (`-- nav layout`) |
| `npm run content:pending` | Lists content held back from the site (unconfirmed FAQ answers, unapproved projects) |

A failing guard fails the build — on Vercel too.

## Deploy (Vercel)

No configuration file is needed: Vercel detects Next.js and runs `npm run build`
(the brand audit and post-build guards run as part of it).

Optional environment variable:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL (e.g. the final domain) for metadata, sitemap and structured data. If unset, the Vercel production URL is used. |

### Forms (preview mode)

`/contact` ships in **preview mode**, as will `/careers` and `/partners` once
published: the form
validates in the browser, says nothing will be sent, and lets the visitor copy
what they wrote. No request is made.

Each form has its own switch, and goes live only when its destination, the
shared signing, rate-limit and alert settings, and the approved privacy notice
are all in place. Settings are listed in `.env.example`; the steps are in
`docs/live-forms.md`.

### Approvals and assets

- `src/content/approvals.ts` controls what is published. Until approved, Privacy
  and Terms stay out of search engines and the sitemap, and Careers and Partners
  answer 404 with no footer link. All four are off
- `src/content/careers/roles.ts` holds job openings (none yet)
- `src/content/media.ts` registers the approved logo files and the photos (none yet); see `docs/asset-guide.md`

Remaining pre-launch work is listed in `docs/launch-requirements.md`.
`/system` is an internal design-system reference — excluded from search.

## Routes

Public pages are in `src/app/(site)/`, which supplies the header and footer. The
folder name is not part of any URL. `src/app/layout.tsx` holds only what every
route shares.

## Studio OS (internal admin)

`/admin` is AEVRYN’s internal workspace, still in development. The public site
builds and runs without its settings. Setup, roles, invitations and password
resets are explained in `docs/studio-os/authentication.md`, clients, contacts and
notes in `docs/studio-os/clients.md`, projects and tasks in
`docs/studio-os/projects.md`, team details, partners and creators in
`docs/studio-os/people.md`, and invoices, expenses and reports in
`docs/studio-os/finance.md`.

## Content rules

- Brand colours live only in `src/styles/tokens.css`; copy lives in `src/content/`.
- Projects stay internal until their name is added to `approved` in `src/content/projects.ts` (the only switch).
- FAQ answers render only when `confirmed: true`.
- The approved logo files are in `public/brand/`. Draw them with `<Logo>` (`src/components/brand/logo.tsx`) and never recolour, crop or redraw them — see `public/brand/logo/README.md`.
