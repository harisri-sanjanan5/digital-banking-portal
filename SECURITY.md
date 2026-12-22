# Security policy

`digital-banking-portal` is a demonstration front end for a fictional bank with synthetic data.

## Reporting a vulnerability

Use **Security → Report a vulnerability** on this repository. Do not open a public issue.

## Controls in this repository

| Control | Where |
|---|---|
| CodeQL (JavaScript/TypeScript) on every PR and weekly | `.github/workflows/codeql.yml` |
| Dependabot version and security updates | `.github/dependabot.yml` |
| Secret scanning and push protection | Repository settings |
| Protected `main`: PR, passing checks, CODEOWNER review | Repository rulesets |
| Content Security Policy, HSTS, frame-ancestors none, nosniff on every response | `security-headers.conf` |
| No credentials or payment data in browser storage | AGENTS.md rule |
| Container runs nginx as non-root | `Dockerfile` |
