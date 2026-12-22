# Bobby’s portfolio

A Next.js portfolio with three product case studies, an interactive GitHub calendar and a simulated chat delivery flow.

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. GitHub activity works without credentials. For authenticated GraphQL requests, set GITHUB_TOKEN in an untracked .env.local file and restart Next.js. The contributions endpoint falls back to public data and the browser can use a bundled snapshot.

## Design decisions

The server renders Bobby’s introduction, contact links and project descriptions. The opening sequence is available from Site preferences. This keeps the first screen readable while motion code loads. The particle renderer starts near the viewport and has a static fallback.

Selected Work pairs a permission-aware search example for Company Brain with a five-screen walkthrough of Outta. The BabySteps case study illustrates messaging without exposing employer code.

## Verify changes

```sh
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

Check keyboard navigation and reduced motion. Switch projects, inspect a week with no contributions and replay the same payment notification twice. The booking count should stay at one.

## Next improvements

Measure interaction latency on physical phones and compare the live site with the local mobile Lighthouse report. Restore the Resume Zero demo link after verifying public access.
