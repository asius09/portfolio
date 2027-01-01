# AGENTS.md

## Stack and layout

- Single Next.js 16 App Router app: React 19, Tailwind 4, Turbopack. No monorepo.
- `@/*` maps to `src/*` (`tsconfig.json`).
- `src/app/page.tsx` is `"use client"`. Sections live in `src/components/section/*`; content data lives in `src/data/*`.
- `src/components/GithubContributionCard.tsx` is a barrel. Edit the real component at `src/components/github-contributions/GithubContributionCard.tsx`.
- `src/components/github-contributions/*` owns the contribution grid, theme configs, timeline, and `useContributionData`.
- `src/app/opengraph-image.tsx` uses `runtime = "nodejs"` and reads fonts from `src/app/og-fonts/` via `process.cwd()`. Keep those fonts local.

## Commands

- `npm run dev` — `next dev --turbopack`.
- `npm run build` — runs `build:registry` first, then `next build --turbopack`. `next build` alone skips registry generation.
- `npm run lint` — `eslint`. Baseline has 1 warning at `src/app/layout.tsx:109` (`@next/next/next-script-for-ga`) and no errors.
- `npx tsc --noEmit` — no `typecheck` script exists.
- `npm run prettier` — check only. The repo-wide check currently fails on many existing files. Do not run `prettier:fix` across the repo; format only files you touch. Prettier uses `prettier-plugin-tailwindcss`.
- No test script and no CI workflow. Verify with lint, typecheck, targeted Prettier, then `npm run build`.
- `package.json` declares yarn 1.22.22, but `package-lock.json` is present. The npm scripts above are the verified path.

## Generated registry

- `npm run build:registry` writes tracked `public/r/github-contribution-card.json` from `scripts/build-registry.mjs`. Do not hand-edit the JSON.
- The generator reads `src/components/GithubContributionCard.tsx` and applies literal string replacements. That file is now a two-line re-export, so the generated JSON currently contains only the re-export stub. Point the script at `src/components/github-contributions/GithubContributionCard.tsx` and update the replacement patterns before relying on the registry.
- The generated JSON is not Prettier-clean; manual formatting gets overwritten on regeneration.

## Contributions API and environment

- `.env` is gitignored; `.example.env` documents `GITHUB_TOKEN`. The token is optional.
- `src/app/api/github/contributions/route.ts` reads `GITHUB_TOKEN` at module load, queries GitHub GraphQL for `asius09` with 1-hour revalidation, and falls back to scraping `github.com/users/asius09/contributions`.
- `useContributionData.ts` aborts after 6 seconds and falls back to `src/data/contributionsFallback.json`. Update that JSON when the data shape changes.
- Restart the dev server after changing `.env`; the route captures the token at import time.

## Docs and UI guidance

- `README.md` is an unmodified Next.js starter doc: it says `app/page.tsx`, but the real entry is `src/app/page.tsx`. Trust `package.json` and the source tree.
- `design.md` (lowercase) is the repo's UX checklist: 20 UX laws plus implementation requirements. Follow it for UI changes.
- `src/app/robots.txt` and `src/app/sitemap.xml` currently override `robots.ts` and `sitemap.ts` in built output. Edit the static files unless intentionally replacing them.

## ui-sdk

Before using ui-sdk, follow the ui-sdk skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## Pull requests

Follow `.github/pull_request_template.md`.

- Title: 60 chars max. Outcome only. No file names.
- Body: `## Why` (one sentence), `## What` (short bullets), `## Checked` (one line).
- No essays. No file-by-file lists.
<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
