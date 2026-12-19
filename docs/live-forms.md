# Turning on a form

Contact, Careers and Partners each start in preview mode: nothing is sent and
the visitor is told so. Each has its own switch.

## A form goes live only when all of these are true

The code checks these. If one is missing the form stays in preview, and the
server log names what is missing (never its value).

1. `ENQUIRY_ENABLED`, `CAREERS_ENABLED` or `PARTNERS_ENABLED` is `true`
2. The matching `…_WEBHOOK_URL` is an https address
3. In `src/content/approvals.ts`, `privacy` is `true` and the form is listed in `formsCoveredByPrivacy`
4. `FORMS_SIGNING_SECRET` is at least 32 characters
5. `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set (rate limiting and duplicate protection)
6. `FORMS_ALERT_WEBHOOK_URL` is an https address that reaches a named person

The code can't check these, so a person must:

7. A real test message arrived at the destination
8. The limits were tried on a preview deployment
9. The privacy notice names the destination service and Upstash, and how long data is kept
10. AEVRYN gave written approval for that form

Settings apply from the next deployment. To switch a form off, remove its
`…_ENABLED` value and redeploy.

## What the destination receives

A JSON `POST`: `source` (`aevryn.contact`, `aevryn.careers` or
`aevryn.partners`), `receivedAt`, and the form's fields. It must answer with a
2xx status within 10 seconds; redirects are refused.

| Header | Use |
|---|---|
| `idempotency-key` | The same submission always has the same key. Ignore a key you've already handled |
| `x-aevryn-timestamp` | Unix seconds. Reject anything older than five minutes |
| `x-aevryn-signature` | `sha256=` + HMAC-SHA256 of `{timestamp}.{raw body}` using `FORMS_SIGNING_SECRET`. Reject if it doesn't match |

## Limits and privacy

- Five submissions per visitor per 10 minutes, across all forms
- The visitor's address is stored only as a keyed hash, for 10 minutes
- If the rate-limit store is unreachable nothing is sent, and the visitor is told
- Logs and alerts contain a reason and a short reference, never form contents
