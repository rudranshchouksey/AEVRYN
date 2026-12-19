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
| `npm run content:pending` | Lists content held back from the site (unconfirmed FAQ answers, unapproved projects) |

A failing guard fails the build — on Vercel too.

## Deploy (Vercel)

No configuration file is needed: Vercel detects Next.js and runs `npm run build`
(the brand audit and post-build guards run as part of it).

Optional environment variable:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URL (e.g. the final domain) for metadata, sitemap and structured data. If unset, the Vercel production URL is used. |

### Contact enquiries (preview mode)

`/contact` ships in **preview mode**: the form validates and formats an
enquiry in the browser, shows *"Online enquiries aren't connected yet — nothing
will be sent."*, and lets the visitor copy what they wrote. No request is made.

It becomes live only when **both** variables are set (server-side):

| Variable | Purpose |
|---|---|
| `ENQUIRY_ENABLED` | Must be `true`. Keep unset until the privacy notice is finalised. |
| `ENQUIRY_WEBHOOK_URL` | HTTPS endpoint receiving a JSON `POST` (Resend/Formspree/CRM/automation). |

The server function (`src/app/contact/actions.ts`) re-validates everything,
rejects honeypot submissions, and never reports success unless the endpoint
returns a 2xx response.

The build generates `robots.txt` and `sitemap.xml` (indexable routes only;
`/privacy` is left out until its content is approved). Remaining pre-launch work is
listed in `docs/launch-requirements.md`.
`/system` is an internal design-system reference — excluded from search.

## Content rules

- Brand colours live only in `src/styles/tokens.css`; copy lives in `src/content/`.
- Projects stay internal until `publicUseConfirmed` is set in `src/content/projects.ts`.
- FAQ answers render only when `confirmed: true`.
- The logo is a text placeholder (`src/components/brand/wordmark.tsx`) until approved artwork is supplied — see `public/brand/logo/README.md`.
