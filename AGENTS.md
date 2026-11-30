<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## User repository workflow

- Work only in `lukastmasek-create/umime-skola` on GitHub.
- Merge completed changes into `main` after appropriate validation; do not stop at an unmerged pull request or ask for merge permission again unless a new decision is genuinely required.
- Keep each change easy to reverse: use identifiable commits and pull requests, record the resulting merge commit SHA, and prepare to revert the change if requested.
- Reverse changes with a new revert commit rather than rewriting `main` history.

## Visual consistency

Read `docs/DESIGN_LANGUAGE.md` before visual changes. It records the user's reference card style and the site's shared design conventions. Prefer existing components and illustrations, and update that reference when the user changes the direction.
