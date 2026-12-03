# Feature: Ukrainian phone input and send timeout for the consultation form

> **Status:** implemented on 2026-12-03 (`ContactForm`, `api.ts`, `email.ts`, tests and architecture docs).
> Scope: `apps/web/src/ContactForm.tsx`, `apps/web/src/api.ts`, `apps/web/src/i18n.ts`,
> `apps/api/src/email.ts`, tests, and `docs/architecture/` notes after implementation.

## Problem

The consultation form accepts any text that looks roughly like a phone number (7–15 digits),
so people can submit `123` or a number without the country code, and the business cannot call
them back. Separately, a submitted message can stay in the "Sending…" state forever when the
SMTP request hangs (network problem, blocked port, sleeping server), with no feedback.

## Scope

1. The phone field always shows a fixed `+38` prefix **outside** the editable input; the user
   enters exactly **10 digits** (the national number, e.g. `0971234567`).
2. A contact request that has not finished after **30 seconds** is aborted in the browser, the
   form returns to the editable state with a readable message, and the user can retry.

Out of scope: other countries and country selection, phone formatting from a library,
changing the public phone number in the header/footer, rate limiting the endpoint.

## 1. Phone field

### Rules

| Rule | Behaviour |
| --- | --- |
| Input content | Digits only. Every non-digit character is removed as it is typed or pasted. |
| Length | At most 10 digits, enforced in JavaScript. No `maxLength` attribute: the browser would truncate a pasted `+380971234567` before it can be normalised. |
| Prefix | `+38` is rendered as static text in a bordered box attached to the left of the input; it is not editable and not part of the input value. |
| Paste | `+380971234567`, `380971234567`, `097 123 45 67` and `0971234567` all normalise to `0971234567`. Strip non-digits, then a leading `380` / `38`, then keep the first 10 digits. |
| Validity | Exactly 10 digits and the first digit is `0`. Anything shorter, longer or starting with another digit is invalid. |
| Error text | `Введіть 10 цифр після +38` / `Enter 10 digits after +38`, shown under the field like the other field errors. |
| Empty | Still an error (`errContactPhone`, "required"), as today. |
| Hint | A short always-visible hint (`m.phoneHint`) under the field explains the 10-digit rule; it is linked with `aria-describedby`. |
| Keyboard / mobile | `inputMode="numeric"`, `autoComplete="tel-national"`. No native `pattern` attribute: the form validates itself. |
| Accessible name | Unchanged label `Телефон` / `Phone`. The `+38` box is `aria-hidden="true"` so the accessible name and value are not doubled; the hint carries the prefix information. |
| Value sent to the API | `"+" + "38" + digits`, for example `+380971234567`. The request body keeps the same `phone` string field, so `POST /api/contact` and `buildContactEmail` do not change. |

### Server validation

`parseContactMessage` keeps its current rule (7–15 digits, allowed characters). The public API
stays usable by other clients; the 10-digit rule is a form rule. No server change is required.

## 2. 30-second send timeout

### Client

- `sendContactMessage` in `apps/web/src/api.ts` gains an optional `signal?: AbortSignal` and
  passes it to `requestJson` (which already forwards it to `fetch`).
- `ContactForm.handleSubmit` creates an `AbortController`, starts `setTimeout(() => controller.abort(), 30_000)`,
  and clears the timer in `finally` on every path.
- When the request is aborted (`error.name === 'AbortError'`), the form:
  - returns to `sendState = 'idle'`;
  - keeps everything the user typed;
  - shows `m.contactSendTimeout`: `Надсилання перевищило 30 секунд. Перевірте з'єднання і спробуйте ще раз або напишіть на ${CONTACT_EMAIL}` / the English equivalent;
  - re-enables the submit button, so the user can retry immediately.
- Any other failure keeps the current behaviour (`contactSendError`, `contactSendErrorConfig`).
- The submit button stays disabled with `contactSending` while the request is in flight.

### Server (recommended, needs an architecture decision)

Aborting the browser request does **not** stop `transport.sendMail` on the server: an SMTP
connection that hangs keeps a server request and a socket open. To bound it, give the nodemailer
transport explicit timeouts in `apps/api/src/email.ts`:

```ts
connectionTimeout: 10_000,
greetingTimeout: 10_000,
socketTimeout: 15_000,
```

A timed-out send then fails fast and answers the existing `500 internal_error`, which the form
already shows as `contactSendError`. If a distinct `email_timeout` code with `504` is preferred,
record it in `docs/architecture/decisions.md` first and add it to the error-code list in
`docs/architecture/README.md`.

### Timeout value (decided)

**30 seconds**, chosen by the product owner on 2026-12-03. Keep it in one constant,
`SEND_TIMEOUT_MS = 30_000` in `ContactForm.tsx` (or next to it), and reuse it in the message so
the copy and the timer cannot drift apart.

### Accepted trade-off: Render cold start

The deployed app runs on Render's free tier and sleeps after 15 minutes without traffic. The
first request after sleep can take **up to a minute**, so that first submission is aborted at
30 seconds even though the server may still deliver the message. This is accepted: the user sees
the timeout message, keeps the typed values and can resend. Do not add a longer timeout or a
"waking up" banner without a new decision.

## Acceptance criteria

1. Given the form, when it renders, then the phone input shows a static `+38` box on its left
   and the input is empty.
2. Given the user types `0971234567`, when they submit with valid name, email and message, then
   the request body contains `"phone": "+380971234567"`.
3. Given the user types 9 digits, when they submit, then the inline error "Enter 10 digits after
   +38" appears, no request is sent, and the rest of the form keeps its values.
4. Given the user types 11 digits, when the 11th character is entered, then it is ignored (the
   field never holds more than 10 digits).
5. Given the user types letters, spaces, `+` or brackets, when they type, then those characters
   do not appear in the input.
6. Given the user pastes `+38 (097) 123-45-67`, when the paste completes, then the input holds
   `0971234567`.
7. Given the user enters a number starting with a digit other than `0`, when they submit, then
   the inline error appears and no request is sent.
8. Given a valid submission, when the server does not answer within 30 seconds, then the request
   is aborted, a timeout message mentioning the 30 seconds and the contact email appears, the
   typed values are still in the form, the button is enabled, and a second submit works.
9. Given a valid submission that fails with `email_not_configured`, then the existing message is
   shown (unchanged behaviour).
10. Given a submission that succeeds, then the form clears (unchanged behaviour).

## Tests to add

- `apps/web/src/ContactForm.test.tsx`: the ten cases above, especially the paste normalisation,
  the 10-digit limit and the aborted request (fake timers + a `fetch` stub that never resolves
  and rejects with `AbortError` after 30 s).
- `apps/web/src/ContactForm.test.tsx`: the timeout message disappears on retry and does not
  appear for other errors.
- `apps/api/src/email.test.ts`: only if the SMTP timeouts are added, assert the transport is
  created with the timeout values (mock `nodemailer.createTransport`).
- `e2e/consultation.spec.ts` (or the existing contact e2e): fill the phone with 10 digits, submit,
  and assert `+38` is visible and the payload reaches the route (route interception, as today).

## Copy to add to `i18n.ts`

| Key | `uk` | `en` |
| --- | --- | --- |
| `phoneHint` | `10 цифр після +38` | `10 digits after +38` |
| `errContactPhone` (replace) | `Введіть 10 цифр після +38` | `Enter 10 digits after +38` |
| `contactSendTimeout` | `Надсилання перевищило 30 секунд. Перевірте з'єднання і спробуйте ще раз або напишіть на {email}.` | `Sending took longer than 30 seconds. Check your connection and try again, or write to {email}.` |

## Open questions

1. Rendering of the national number: is `0XX XXX XX XX` enough, or should the field also
   auto-insert spaces while typing? **Default in this spec:** no auto-formatting.
2. ~~30 s, 45 s or 60 s timeout, given the Render cold start?~~ **Decided:** 30 s (see above).
3. Add the nodemailer timeouts (server side) or only the browser abort? **Default:** add both.
