# Maa Sarswati Pvt. Ltd. website (v2)

Next.js rebuild of the company website. The old HTML site is kept in `legacy/` for reference only.

## Run

```bash
npm install
npx playwright install chromium   # once, for browser tests
cp .env.example .env.local        # fill values later; .env.local is ignored by git
npm run dev                       # http://localhost:3000
```

## Checks

```bash
npm run typecheck
npm run lint
npm run build
npm run check:contrast
npm test                          # Playwright, builds and starts on port 3100
```

Read `CLAUDE.md` and `handoff/docs/` before changing anything. Progress is in `PROGRESS.md`.
