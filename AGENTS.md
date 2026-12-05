<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## User repository workflow

- Work only in `lukastmasek-create/umime-skola` on GitHub.
- Always merge every finished change into `main` automatically (user standing instruction, 2026-12-03), without asking again. Commit completed changes directly to `main`. Skip local lint, type checks, tests, builds, and other validation commands unless the user asks for them.
- Keep each change easy to reverse with an identifiable commit and report the resulting commit SHA.
- Reverse changes with a new revert commit rather than rewriting `main` history.

## Visual consistency

Read `docs/DESIGN_LANGUAGE.md` before visual changes. It records the user's reference card style and the site's shared design conventions. Prefer existing components and illustrations, and update that reference when the user changes the direction.

## Shared project vault

The private [Učíme se hrou Vault](https://vault.ucimesehrou.org) is the owner-managed entry point for project knowledge and agent coordination. Once your access is configured, use its index, task queue and latest handoffs before substantial work. Inspect the current production commit, claim affected paths before editing, and record the changed files, commits, verification and remaining work. Load only the pages that apply to the task.
