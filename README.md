# digital-banking-portal

[![CI](https://github.com/harisri-sanjanan5/digital-banking-portal/actions/workflows/ci.yml/badge.svg)](https://github.com/harisri-sanjanan5/digital-banking-portal/actions/workflows/ci.yml)
[![CodeQL](https://github.com/harisri-sanjanan5/digital-banking-portal/actions/workflows/codeql.yml/badge.svg)](https://github.com/harisri-sanjanan5/digital-banking-portal/actions/workflows/codeql.yml)

**Aurenor Bank's online banking for business customers.** Customers see their accounts and transactions, make
payments, follow a payment from submission to settlement, and download statements. Payments go to
[`payments-hub`](https://github.com/harisri-sanjanan5/payments-hub); balances and transactions come from
[`core-ledger`](https://github.com/harisri-sanjanan5/core-ledger).

> Aurenor Bank is fictional and all data is synthetic. This estate is built and maintained with AI coding agents
> under human review.

```mermaid
flowchart LR
    U[Business customer] --> P[digital-banking-portal<br/>React + TypeScript]
    P -->|POST /payments<br/>GET /payments/:id| PH[payments-hub]
    P -->|GET /accounts<br/>GET /transactions| CL[core-ledger]
    PH -->|screen| SS[sanctions-screening]
    PH -.->|events| CL
```

## Run it

```bash
npm ci
npm run dev
```

Open <http://localhost:5173>. By default the portal runs on **mock data in the browser**, so it needs no backend.
To use the real services, start payments-hub (port 8080) and core-ledger (port 8081), then:

```bash
VITE_API_MODE=live npm run dev
```

Container (nginx, strict security headers):

```bash
docker build -t digital-banking-portal . && docker run -p 8080:8080 digital-banking-portal
```

## Screens

| Screen | What it shows |
|---|---|
| Accounts | Available and ledger balances, exact USD total |
| Account | Transactions with search |
| Make a payment | Validated form (ABA checksum, limits, dates), review step, then send |
| Payment status | Rail, settlement date, UETR, timeline; a calm notice when a payment is held for review |
| Statements | CSV download per account |

## Engineering notes

- **Money is never added as floats.** Display uses `Intl.NumberFormat`; arithmetic converts to integer cents.
- **Review before send.** The customer confirms the exact amount, payee and date the bank will receive.
- **Security headers.** The container serves a strict Content Security Policy, HSTS and `frame-ancestors 'none'`.
- **Mock mode mirrors the real rules** closely enough for demos; payments-hub remains the source of truth.

## Working with agents

See [AGENTS.md](AGENTS.md). UI changes need screenshots and a keyboard-only check in the PR.

## License

Demo use only; all rights reserved. See [LICENSE](LICENSE).
