# Progress

## Part 1, task 1: setup (done)

**Built**
- Branch `v2` (from `main`). Nothing pushed.
- Old site moved to `legacy/` with `git mv` (history kept, nothing deleted). Old `.gitignore` kept as `legacy/.gitignore.old`.
- Next.js 16.5.3 (current stable), App Router, React 19.3, TypeScript strict (plus `noUncheckedIndexedAccess`), Tailwind CSS 4.3, ESLint 10 with `eslint-config-next`, Playwright 1.66.
- Cache Components and Partial Prefetching are on (Next 16 default from `create-next-app`).
- Folders as in `CLAUDE.md`: `src/app/(site)`, `src/components/{ui,site}`, `src/features/{enquiry,assistant}`, `src/config`, `src/lib`, `supabase/migrations`, `tests/e2e`.
- `CLAUDE.md` copied to the project root, as `handoff/docs/01-start-here.md` asks.
- `.env.example` with all keys empty. `.env.local` is ignored: `git check-ignore -v .env.local` prints `.gitignore:34:.env*`, and `.env.example` is allowed by `!.env.example`.
- Small logo (`handoff/design/assets/logo.jpg`, 26 KB) copied to `public/logo.jpg`.

**Tested**
- `npm run typecheck`: pass
- `npm run lint`: pass
- `npm run build`: pass
- `npx playwright test --project=desktop` smoke test: pass

**Notes**
- `npm install` prints peer warnings: `eslint-config-next` 16.5.3 plugins list ESLint up to 9, and the scaffold uses ESLint 10. Lint runs fine. Left as the official scaffold set it.
- `typecheck` runs `next typegen` first, because Next 16 generates `LayoutProps` / `PageProps` types.

**Left**
- Design tokens, fonts, components: task 2.
