# Contributing

Humans and AI agents follow the same workflow; agents also follow [AGENTS.md](AGENTS.md).

1. Start from an issue with acceptance criteria.
2. Branch from `main`: `fix/<n>-slug`, `feat/<n>-slug`, or `agent/<n>-slug`.
3. `npm run lint && npm run typecheck && npm test && npm run build` must pass.
4. Visible changes: add before/after screenshots and check keyboard-only use.
5. CI, CodeQL and a CODEOWNER approval are required to merge. Squash-merge with a Conventional Commit title.
