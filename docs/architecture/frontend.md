# Frontend

The frontend lives in `apps/web`: React 19 with TypeScript, built by Vite, styled with Tailwind CSS 4.

## Current structure

- `src/main.tsx` renders `src/App.tsx`, the starter page.
- `src/api.ts` contains the functions that call the backend.
- `src/index.css` imports Tailwind; styling uses Tailwind utility classes.
- Tests live next to the code (`src/App.test.tsx` and similar); `src/test/setup.ts` sets up the test environment.
- There is no router and no state management library yet. Both are open decisions in `README.md`.

## Rules

- Function components and hooks only. Keep components small and readable.
- Create new files in `apps/web/src` only when a component or helper is reused or the file is getting hard to read.
- Call the backend only through relative `/api/...` URLs; Vite proxies them in development and the same URLs work in production. Keep fetch functions in `src/api.ts` (or a small module next to it) and give responses explicit TypeScript types.
- Every screen that loads data handles three states: loading, error (with a helpful message) and empty (no data yet).
- Accessibility: semantic HTML (`main`, `button`, `label`, headings in order), every form field labelled, usable with the keyboard, and async status changes announced with `role="status"` or `aria-live`.
- Responsive by default: design for small screens first, then add `sm:`/`md:` breakpoints.
- Do not add UI component libraries, state management libraries or other dependencies unless a decision in `decisions.md` says so and explains why.
- Errors from the API are shown as a readable message; the shared error and validation shapes are described in `README.md`.
- Environment values the browser may need are passed in at build time; secrets never reach the frontend.

## Tests

- Vitest with React Testing Library, next to the component (`*.test.tsx`).
- Query by role, label or text — the way a user finds things.
- Mock `fetch` with `vi.stubGlobal` and test loading, success and error paths.
- Important user flows across frontend and backend get a Playwright test in `e2e/*.spec.ts`.
