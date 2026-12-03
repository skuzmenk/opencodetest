# Feature: Ukrainian phone input for the consultation form

> **Status:** implemented on 2026-12-03 (`ContactForm`, `i18n.ts`, tests and architecture docs).
> The send timeouts planned in the same feature were **withdrawn** the same day; see
> `docs/architecture/decisions.md` ("Remove the SMTP transport timeouts").

## Problem

The consultation form accepted any text that looked roughly like a phone number (7–15 digits),
so people could submit `123` or a number without the country code, and the business could not
call them back.

## Scope

1. The phone field always shows a fixed `+38` prefix **outside** the editable input; the user
   enters exactly **10 digits** (the national number, e.g. `0971234567`).
2. ~~A contact request that has not finished after 30 seconds is aborted in the browser.~~
   Withdrawn: a slow send does not indicate a wrong mail setup, and Render's cold start can
   legitimately exceed 30 seconds.

Out of scope: other countries and country selection, phone formatting from a library,
changing the public phone number in the header/footer, rate limiting the endpoint.

## Phone field

### Rules

| Rule | Behaviour |
| --- | --- |
| Input content | Digits only. Every non-digit character is removed as it is typed or pasted. |
| Length | At most 10 digits, enforced in JavaScript. No `maxLength` attribute: the browser would truncate a pasted `+380971234567` before it can be normalised. |
| Prefix | `+38` is rendered as static text in a bordered box attached to the left of the input; it is not editable and not part of the input value. |
| Paste | `+380971234567`, `380971234567`, `097 123 45 67` and `0971234567` all normalise to `0971234567`. Strip non-digits, drop a leading `38` when more than 10 digits remain, then keep the first 10 digits. |
| Validity | Exactly 10 digits and the first digit is `0`. Anything shorter, longer or starting with another digit is invalid. |
| Error text | `Вкажіть 10 цифр після +38` / `Enter 10 digits after +38`, shown under the field like the other field errors. |
| Empty | Still an error (`errContactPhone`), as before. |
| Hint | A short always-visible hint (`m.phoneHint`) under the field explains the 10-digit rule; it is linked with `aria-describedby`. |
| Keyboard / mobile | `inputMode="numeric"`, `autoComplete="tel-national"`. No native `pattern` attribute: the form validates itself. |
| Accessible name | Unchanged label `Телефон` / `Phone`. The `+38` box is `aria-hidden="true"` so the accessible name and value are not doubled; the hint carries the prefix information. |
| Value sent to the API | `"+" + "38" + digits`, for example `+380971234567`. The request body keeps the same `phone` string field, so `POST /api/contact` and `buildContactEmail` do not change. |

### Server validation

`parseContactMessage` keeps its current rule (7–15 digits, allowed characters). The public API
stays usable by other clients; the 10-digit rule is a form rule. No server change is required.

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
8. Given a valid submission that fails with `email_not_configured`, then the existing message is
   shown (unchanged behaviour).
9. Given a submission that succeeds, then the form clears (unchanged behaviour).

## Tests

- `apps/web/src/ContactForm.test.tsx`: the prefix, the 10-digit limit, paste normalisation, the
  rejected 9-digit and non-`0` numbers, and the unchanged success/error paths.
- `e2e/catalog-ui.spec.ts`: `+38` is visible, a pasted `+380971234567` is normalised and the
  intercepted request body contains `+380971234567`.
- `apps/api/src/email.test.ts`: the SMTP transport is created from the configured host, port
  and credentials; no connection, greeting or socket timeout is set; delivery starts without
  waiting for the mail server and failures are logged.

## Copy in `i18n.ts`

| Key | `uk` | `en` |
| --- | --- | --- |
| `phoneHint` | `10 цифр після +38` | `10 digits after +38` |
| `errContactPhone` | `Вкажіть 10 цифр після +38` | `Enter 10 digits after +38` |

## Open question

Rendering of the national number: is `0XX XXX XX XX` enough, or should the field also
auto-insert spaces while typing? **Default in this spec:** no auto-formatting.
