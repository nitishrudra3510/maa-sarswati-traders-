# Maa Sarswati Pvt. Ltd. website

B2B and B2C website for a trading company in Nawada, Bihar: grain and pulses, fertilizers, construction materials. It is a catalogue with enquiries. **It is not an online shop: no cart payment, no public checkout** unless the owner asks for it later.

## Read before coding

1. `handoff/docs/02-pages.md`: routes, phases and design files
2. `handoff/docs/03-design-system.md`: colours, type, motion
3. `handoff/docs/04-database.sql`: tables and security rules
4. `handoff/docs/04b-backend.sql`: second migration, for limits, email queue, change log, assistant
5. `handoff/docs/05-company-info.md`: confirmed and unconfirmed facts
6. `handoff/docs/06-menu-and-filters.md`, `07-ai-assistant.md`, `08-backend.md`: read the one for the current step

For the page you are building, open its screenshot in `handoff/design/screenshots/` when there is one, then its file in `handoff/design/source/`. Read only the files for the current page. The `<x-dc>` markup is a design format, not React: copy its text, layout and behaviour, and write clean components. `{{x}}` values come from `vals()` in the same file, `<sc-if>` is a condition, `<sc-for>` is a loop, and links like `Quote.dc.html` map to routes in `02-pages.md`.

## Stack

- Next.js, current stable version, App Router, TypeScript strict
- Tailwind CSS with the design tokens as theme values
- Supabase: PostgreSQL, Auth, Storage
- Zod for validation, on the client and again on the server
- OpenAI API for the assistant, called only from the server
- Email notice through a provider such as Resend. Read keys from env.
- Hosting: Vercel

## Folders

```
src/app/(site)/        public pages
src/app/(auth)/        signup, login            (phase 2)
src/app/account/       customer pages           (phase 2)
src/app/admin/         staff pages
src/components/ui/     Button, Field, Card, Chip, Table
src/components/site/   Header, Footer, SignTile, ShutterBoard, ProductCard
src/features/enquiry/  form steps, schema, server action
src/features/assistant/ provider, tools, limits
src/config/menu.ts     one source for all menus
src/lib/               supabase clients, auth guards, format, parse-list
supabase/migrations/   04-database.sql, 04b-backend.sql, then new files only
legacy/                the old HTML site, for reference
```

## Rules

- Work on the branch `v2`. Never push to `main` or change the live domain without a clear yes from the owner.
- Do not deploy or copy the old `server.js`. Its `/api/users` route is open to everyone.
- The service role key is used only in server files that import `server-only`. Never name it `NEXT_PUBLIC_`.
- Every admin page **and** every admin server action checks the staff role on the server. Hiding a link is not security.
- Public forms: Zod check, rate limit by IP and phone, a hidden honeypot field, and clear error text beside the field.
- Save the enquiry first, then send email. If the email fails, the enquiry stays saved and the error is logged.
- The assistant never sends an enquiry, states a final rate or invents a fact. Company facts come only from approved `ai_answers`.
- Never invent prices, stock, certificates, reviews, brands or numbers. Text in `[SQUARE BRACKETS]` is missing information: hide that block on the live site until `settings.is_public` is true.
- Sample names such as Ramesh Kumar, and sample orders, never go into the real database.
- No AI-made or 3D pictures. Use Hindi sign tiles until real photos arrive.
- Accessible: real buttons and links, labels on every field, visible focus, text contrast 4.5:1, touch targets 44px, `prefers-reduced-motion` respected.
- Mobile first. Check 360, 390, 768 and 1440 px. No sideways page scroll.
- Images through `next/image`. The original logo is 1.2 MB, so use `handoff/design/assets/logo.jpg`.

## How to work

- Follow the steps in `handoff/docs/01-start-here.md`. Do one step, then stop and say what the owner should check.
- One page or feature at a time. Say the plan in a few lines first.
- Before saying it is done: run type check, lint and build, then look at the page on phone and desktop width.
- Commit after each finished piece with a short message.
- The owner writes in Hinglish. Reply in simple Hinglish. Code, comments and commits stay in English.
