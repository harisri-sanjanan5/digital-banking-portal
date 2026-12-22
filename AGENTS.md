# AGENTS.md

Rules for AI coding agents working in `digital-banking-portal`, the web banking front end for Aurenor's business
customers. What a customer sees here is what they believe they authorised: the amount, payee and date on screen
must always equal what is sent.

## What an agent may do

- Pick up issues labelled `agent-ready`. One issue per branch (`agent/<issue>-<slug>`), one branch per PR.
- Change components, pages, tests, styles and docs needed for the issue.
- Add synthetic demo data to `src/api/mockApi.ts`.

## What an agent must not do

- Merge, approve or dismiss reviews; push to `main`; force-push.
- Do arithmetic on money with JavaScript numbers. Use `toCents` / `sumAmounts` in `src/lib/money.ts`.
- Weaken `security-headers.conf` or the Content Security Policy, or add a location in `nginx.conf` without including it.
- Store tokens, account numbers or payment details in `localStorage` or `sessionStorage`.
- Add analytics, tracking or third-party scripts.
- Modify `.github/workflows`, `CODEOWNERS` or this file unless the issue explicitly asks for it.

## Build and verify

```bash
npm ci
npm run dev          # http://localhost:5173, mock data (no backend needed)
npm run lint && npm run typecheck && npm test && npm run build
VITE_API_MODE=live npm run dev   # calls payments-hub :8080 and core-ledger :8081 via the dev proxy
```

UI changes need before/after screenshots in the PR and a keyboard-only pass.

## Code map

| Path | Responsibility |
|---|---|
| `src/api/types.ts` | Contracts shared with payments-hub and core-ledger |
| `src/api/mockApi.ts` | In-browser synthetic backend (default mode) |
| `src/api/liveApi.ts` | Calls to the real services |
| `src/lib/money.ts` | Formatting and exact decimal arithmetic |
| `src/lib/validation.ts` | Payment form validation, ABA checksum |
| `src/lib/dates.ts` | Date formatting |
| `src/pages/` | Screens: accounts, account detail, make a payment, payment status, statements |
| `src/components/` | Layout, transaction table, status badge, statement download |
