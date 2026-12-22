# ADR 0001: The portal runs on in-browser mock data by default

- Status: Accepted
- Date: 2026-05-06

## Context

Designers, testers and demo audiences need the portal without running payments-hub, core-ledger, Postgres and
sanctions-screening. Agents working on UI issues also need fast, deterministic feedback.

## Decision

`src/api/client.ts` chooses between `mockApi` (default) and `liveApi` (`VITE_API_MODE=live`). Both implement the
same `BankingApi` interface, typed against the real service contracts in `src/api/types.ts`.

## Consequences

- `npm run dev` works offline, and tests run against the same mock without network stubs.
- The mock can drift from real behaviour. Contract changes in payments-hub or core-ledger must update
  `types.ts`, and the mock's routing rules are documented as approximate.
