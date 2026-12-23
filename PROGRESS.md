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

## Part 1, task 2: colours, components, animation (done)

**Built**
- Colour tokens in `src/app/globals.css` (`@theme`), from the owner prompt: cream page `#fffaf0`, sand sections `#f7ecd0`, white cards, border `#e3d6b8`, navy `#16306b` / `#0f1f47`, green `#17693a`, red `#b92d1d`, gold `#f5b81c` for one main action only. Division colours: anaaj gold, khad green, nirmaan navy (`src/config/catalogue.ts`).
- `handoff/docs/03-design-system.md` updated to match (colours, focus ring, motion rules).
- `scripts/check-contrast.mjs` (`npm run check:contrast`): 55 pairs, including all 17 product tiles from the seed SQL. All pass 4.5:1 (borders and focus rings 3:1).
- Fonts with `next/font/google`: Anek Latin (latin) and Baloo 2 (devanagari). Hindi uses line height 1.45.
- `src/components/ui`: Button (+ ButtonLink; primary, gold cta, outline, outline-light, white, green; hover, focus, disabled, loading), Field (input/textarea), Select, Checkbox, Card (+ CardLink), Chip (removable), Table (scrolls in its own box, keyboard focusable).
- `src/components/site`: SignTile, ShutterBoard, PhotoSlot (development only, renders nothing on a build), Unconfirmed (hides `[SQUARE BRACKETS]` text on a build), RevealObserver.
- Motion, transform and opacity only: shutter rolls up (pure CSS), headline lines rise, sections appear once on scroll, tiles lift 4px, buttons press to 97%. All off under `prefers-reduced-motion`. Scroll reveal only hides content when JS is running.
- `/dev/components` shows everything. It returns 404 on a production build.
- `scripts/screenshots.mjs`: screenshots at 360, 390, 768, 1440 and a sideways-scroll check.

**Tested**
- typecheck, lint, build, contrast: pass
- Screenshots of `/dev/components` at 360/390/768/1440: no sideways scroll. First run showed long Hindi names (मिक्सचर खाद, बिजली सामान) spilling out of small tiles; fixed by sizing the Hindi word to the tile width (`cqi`) and letting the tile grow instead of cutting.
- Browser check: normal motion hides lower sections until scrolled; reduced motion has no animation and everything visible; JS off has everything visible.
- Production build: `/dev/components` returns 404 (also a Playwright test).

**Left**
- Unconfirmed text is hidden on every build for now. Step 12 connects it to `settings.is_public`.
- When a Content Security Policy is added (step 6), the small inline script that sets `html.js` needs a nonce or hash.

## Part 1, task 3: menu bar and footer (done)

**Built**
- `src/config/menu.ts`: the only place for menu data (header, phone menu, bottom bar, help box, footer). `builtRoutes` lists pages that exist; today only `/`. A link to a page not built is **not rendered on a production build**. In development it shows with a dashed "soon" mark so the full menu can be reviewed.
- `src/config/company.ts`: confirmed facts only (name, phone, email, place, owner, tagline, 2012).
- `SiteHeader` (design SiteHeader/MenuOpen) for normal pages, put under `src/app/(site)/(pages)/`. Three rows on desktop; the menu row slides behind the header on scroll down and returns on scroll up (transform only).
- `FrontHeader` (design Welcome) for `/`: navy bar with logo and on-page links.
- Desktop dropdowns: real buttons with `aria-expanded`, open on click, close on Escape (focus back to the button), outside click and page change. Products menu shows colour tiles with Hindi names.
- Phone menu under 900px: native modal `<dialog>`, full screen, page behind does not scroll, Tab wraps inside, Escape/Close/link click close it and focus returns to Menu. Groups open one at a time.
- Bottom bar under 700px (Home, Products, Ask AI, My list, Call) with safe-area padding and a spacer so it never covers content. On a production build only Home and Call show for now.
- `HelpBox` (700px and up), `SiteFooter`. Unconfirmed PIN, GSTIN and CIN are hidden on builds. The footer "Get rates on WhatsApp" phone form is replaced by a WhatsApp link with a ready message, because there is no backend for the form yet.

**Tested**
- typecheck, lint, build: pass
- Playwright (production build, desktop and phone projects): 12 passed. Phone menu opens, focus stays inside over 12 Tabs, page scroll locked, Escape returns focus, Close and link click close it; bottom bar does not cover the footer; the front page has no links to unbuilt pages; desktop hides Menu button and bottom bar.
- First run failed: Tab could leave the dialog to the browser bar. Fixed with a Tab wrap.
- Screenshots: desktop Products dropdown, phone menu open and closed.

**Left**
- Language switch (हिंदी में देखें), "Deliver to" place picker, search, list count: hidden until those features exist.
- Each new page must add its route to `builtRoutes`.

## Part 1, task 4: front page, first version (committed, then superseded)

Built the front page following the Welcome demo design: hero with shutter tile board, farm-to-site truck story, division panels, numbers, who-you-are, account table, meet us, FAQ, call to action. Unconfirmed text, numbers, quality claims and photo slots are hidden on production builds; buttons to unbuilt pages fall back to Call / WhatsApp.

Tested: typecheck, lint, build, Playwright 26 passed (menu, front page, reduced motion, no-JS). Screenshots at 360/390/768/1440, no sideways scroll. Fixed: Hindi division name cut at 768px; bottom bar spacer 1px short.

The owner then decided to stop copying the demo design (see next entry). This version stays in git history.

## Redesign, step 1: two design directions (waiting for owner choice)

Owner decision (2026-12-22): the demo design in `handoff/design` is a reference for features and content only, not layout, colours, fonts or animation. Written into `CLAUDE.md` and `handoff/docs/03-design-system.md`.

**Built** (development only, 404 on a production build)
- `/dev/design-a`, "Harvest": deep green, marigold, warm white, clay. Fraunces (serif headings) + Tiro Devanagari Hindi (Hindi) + Mukta (body, Latin and Devanagari). Asymmetric editorial layout, pill buttons. Signature: wheat stalks grow in an arch-shaped field, then sway gently. Products as numbered division rows with a big Hindi name and product chips.
- `/dev/design-b`, "Industrial": dark navy, white, steel grey, orange. Archivo (wide headings) + IBM Plex Sans Devanagari (body and Hindi). 12-column ruled grid, square buttons, orange call block in the header. Signature: product blocks drop into a stack, bottom row first, like loading a truck. Products as a ruled grid with division filter buttons.
- Every product links to WhatsApp with a ready "send me today's rate for X" message, so no link is dead. Only confirmed facts are used (2012, 17 product lines, 3 divisions, Nawada).
- The old dev page moved to a route group: `/dev/components` URL unchanged.

**Checked**
- Contrast by hand: A marigold on green 6.5, clay on warm white 5.65. B white on orange is only 3.58:1, so orange buttons use navy text (4.58:1), and small orange text uses `#c2410c` (5.18:1 on white).
- Screenshots at 360, 390, 768, 1440: no sideways scroll. First review found the desktop-only header buttons showing on phones (scoped CSS beat Tailwind `hidden`; fixed by putting it in the components layer), B's filter buttons wrapping into broken borders (now a 2x2 grid on phones), and A's headline too big at 1440 (now two lines).
- Browser check: phone menus open, close on Escape (focus back), close on link click; no touch target under 44px; reduced motion shows everything with no animation; without JS everything is visible.
- typecheck, lint, build, Playwright 30/30 pass.

**Next**: owner chooses A or B, then step 2 rebuilds tokens, shared components, header, phone menu, footer and the front page in that direction.

## Owner decision: design A (Harvest) chosen (2026-12-22)

Design A (Harvest) is the direction for the whole site. Design B (Industrial) is dropped. Step 2 (tokens, shared components, header, footer) should now follow A.

## Front page, section 3: Products (done)

**Built** (`src/features/front/Products.tsx`, `ProductCarousel.tsx`, styles in `front.css`)
- Sand section directly under the division panels. Six cards: wheat, rice, masoor, DAP, cement, TMT steel.
- Photo only where it honestly matches (wheat, DAP/fertilizer field, cement, steel). Rice and masoor have no matching photo, so they use the product colour block with the big Hindi name.
- Each card: Hindi name, English name, unit, "Ask today's rate" button that opens WhatsApp with a ready message (same `company.whatsappHref` code as the division panels). No prices shown.
- Desktop (1024px+): 3 cards visible, previous and next buttons (disabled at the ends). Phone and tablet: swipe with scroll snap, next card peeks (78% width cards). No sideways page scroll: only the card row scrolls.
- Cards appear with a 0.1s stagger (existing reveal). Reduced motion: no animation, buttons jump instead of glide.

**Owner to check**
- **Units are not confirmed**: "Per quintal" (wheat, rice, masoor), "Per bag" (DAP, cement), "Per tonne" (TMT). Please confirm or correct, or I hide the unit line.
- Not tested yet: screenshots at 360/390/768/1440 and Playwright (skipped on request).

## Front page, section 4: Farm to Site (done)

**Built** (`src/features/front/FarmToSite.tsx`, styles in `front.css`)
- Deep green section under Products, heading "From the farm to your site", four steps: Buy from farmers, Check and store, Load, Deliver. One plain sentence each, no numbers, times or quality claims.
- Desktop (1024px+, JS on, motion allowed): steps scroll on the left, one large photo stays on the right and changes with the active step through a mask that opens from the bottom. Active step turns marigold.
- Phone, no JS, or reduced motion: all four steps stacked, each with its own photo. No scroll trapping (the photo is sticky only; the page scrolls normally).
- Photos: farmer-harvest, grain-sacks (green tint), truck-load. `cement-carry` does not exist (it was rejected, see `docs/photo-credits.md`: readable brand names), so step 3 "Load" uses a navy colour block with the Hindi word लोड.

**Owner to check**
- Step 2 says "checked and kept in our store". Please confirm it is true.
- Hindi words on colour blocks (खरीद, भंडार, लोड, डिलीवरी) are mine; please check them.
- Not tested yet: screenshots and Playwright (skipped on request).

## Front page, sections 5 and 6: Who we serve, Sell your crop (done)

**Built** (`WhoWeServe.tsx`, `SellYourCrop.tsx`, hover zoom in `front.css`)
- Who we serve: pale green section, 5 photo tiles (Farmers, Businesses, Builders, Shops, Families) with dark green overlay, one short line and one action. Farmers: "Sell your crop"; others: "Ask for a rate". Each opens WhatsApp with its own message (same `company.whatsappHref`). Desktop: uneven grid. Phone: one large tile, then two per row. Slow photo zoom on hover, off under reduced motion.
- Sell your crop: full-width wheat-field photo, dark green overlay, Hindi and English headline, one line, marigold WhatsApp button, mask reveal (existing `data-mask`).
- No photo is used in two neighbouring sections. No numbers or claims added.

**Owner to check**
- `shop-front.jpg` and `pulses-closeup.jpg` are assumed to match "Shops" and "Families". Please look at them.
- Tile lines and the Hindi headline "अपनी फसल बेचें" are my wording; please confirm.
- Not tested yet: screenshots and Playwright (skipped on request).

## Front page, sections 7 to 9 and fixes (done)

**Fixed**
- Who we serve, Shops tile: marigold colour block with the Hindi word दुकान (no photo). Dark text on it.
- Sell your crop headline: "अपनी फसल हमें बेचें".

**Built** (`WhyUs.tsx`, `VisitShop.tsx`, `FinalAction.tsx`)
- Why us: clay background, four big statements with thin dividers (Trading since 2012; 3 divisions; 17 product lines; Based in Nawada, Bihar).
- Visit our shop: sand background, real shop photo (`shop-front.jpg`, same size and picture as `legacy/sarswati.jpeg`). Phone crops to the right side with our Hindi name. Caption "Our shop in Taropur, Nawada". Address, Call, and Get directions (Google Maps address search, not a pin).
- Final action: marigold band, dark text, "Tell us what you need", WhatsApp and Call.
- `CLAUDE.md` updated with the three new rules (no handoff/design, photos only from public/photos, handoff/docs only when named).

**Owner to check**
- The "17 product lines" and "3 divisions" match the catalogue list. The photo shows other brand names; we do not name them in text.
- Not tested: screenshots and Playwright (skipped on request).

## Header, phone menu and footer restyled (done)

**Built** (`FrontHeader.tsx`, `MobileMenu.tsx`, `SiteFooter.tsx`, `menu.ts`, menu animation in `front.css`)
- Header: logo and name, Products, How it works, Sell your crop, Visit us, Call, marigold "Get a quote". Transparent over the hero, solid deep green after scrolling, fixed height. One line from 1024 px; below that, logo and Menu button.
- Phone menu: full-screen deep green, large English and Hindi links appearing one by one, Call and WhatsApp at the bottom. Closes with Close, Escape or a link; page behind is locked; focus stays inside.
- Footer: deep green, name, one line, address, phone, email, 3 divisions, section links. No PIN code, GSTIN, licences or timings, and no links to pages that do not exist.
- `menu.ts` now holds only the links in use. Old header, desktop menu, dropdown menus and footer columns are removed. `public/logo.jpg` is 26 KB, so no new version was needed.
- Menu Playwright test updated (link name, Call and WhatsApp check).

**Owner to check**
- Hindi menu words (उत्पाद, हमारा तरीका, अपनी फसल बेचें, दुकान पर आइए, फ़ोन करें, व्हाट्सऐप) and the footer line are my wording.
- Not checked: screenshots (skipped on request), so please look at 360, 768 and 1024 px widths.

## Front page visual review (done)

**Fixed**
- Shops tile: the Hindi word दुकान was clipped and ran into the title. It is now centred and sized to the tile.
- Step 2 photo (grain sacks) was almost black. Brightened and warmed with a CSS filter.
- Farm to Site on desktop with reduced motion: steps now sit in two columns, so the right half is no longer empty. Motion users still get the sticky photo.
- Division cards: product names now always show on desktop (they were hidden until hover, which left an empty band).
- Popular products now has a cream background, so it no longer looks like the Divisions section above it.
- Phone: the strip under the footer (space for the bottom bar) is now green, not cream.
- Tests: replaced 5 stale tests (old truck story, old "Who are you" panel) with tests for the current page; added no-sideways-scroll checks at 360, 390, 768, 1024 and 1440 px.

**Checked by script**: no sideways scroll at 360, 390, 768, 1024, 1440; no broken images (only hidden lazy ones); every in-page link has a target; WhatsApp links carry a message. Header at 1024 px is one line.

**Still weak**
- Step 3 "Load" has a colour block with a Hindi word, no photo, until the owner has one.
- Sell your crop photo is very dark; it reads as a plain green band.
- The grain-sacks photo is a black and white stock picture, so the filter gives it a sepia look.

Screenshots are in `review/` (ignored by git).

## Sell your crop overlay (done)
- Overlay lightened: flat 65% green on phone; left-to-right gradient (82% to 20%) from 768 px. The wheat field is now clearly visible. Measured white text contrast on the brightest 1% of background pixels: 6.7:1 at 390 px, 7.45:1 at 1440 px. Shots: `review/sell-390.png`, `review/sell-1440.png`.

## Supabase connected (done)
- Migration moved to `supabase/migrations/20261222000000_initial_setup.sql` (content unchanged). Run by the owner on the TEST project; no SQL was run from code.
- Clients in `src/lib/supabase/`: `browser.ts`, `server.ts`, `admin.ts` (admin imports `server-only`, uses `SUPABASE_SECRET_KEY`). Table types in `database.types.ts`, written by hand from the SQL.
- Env names: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (`.env.example` updated; `.env.local` is git-ignored).
- `src/features/products/queries.ts`: `listProducts`, `getProductBySlug`, `listDivisions`. Visible products only, cached 5 minutes (`"use cache"`, tag `products`). Errors are logged and returned as `{ ok: false }`.
- Front page "Popular products" reads names, colours and units from the database. If the read fails, the section shows a WhatsApp link and the page still loads (checked with a bad URL).
- `/api/health` returns only `ok` or `not ok`.
- Test `tests/e2e/supabase-access.spec.ts`: a visitor reads products, gets nothing from enquiries, profiles and change_log, and cannot change a product.
- Not done yet: other front sections still use `src/config/catalogue.ts`. Hindi names on cards come from the database now.

## /products page (done)
- `/products` in the Harvest design, data from Supabase. Search (English, Hindi, Hinglish) on `name_en`, `name_hi`, `search_words`; every typed word must match. Filters: Division, Type, Sold in (OR inside a group, AND between groups). Sort: popular first (featured, then shop order) or name A to Z.
- Everything is in the URL (`?q=&division=&type=&unit=&sort=`, repeated keys). Unknown values are dropped. Rules are in `src/features/products/filters.ts`; the database queries (`searchProducts`, `matchingIds`, `listFacets`) are in `queries.ts`. Searches with typed words are not cached.
- Desktop: filters on the left, applied at once. Phone: "Filters" button opens a bottom sheet; "Show X products" applies. Counts beside each option follow the other groups' choices. Chips remove one filter; "Clear all" resets filters and search.
- States: loading (`loading.tsx`), error (page and `error.tsx`), "No product found". Cards are shared with the front page (`components/site/ProductCard.tsx`); no product page links yet.
- Menu: "Products" now goes to `/products`; front page has "See all products". `FrontHeader` takes `solid` for pages without a hero.
- Tests: `tests/e2e/products.spec.ts` (gehu, गेहूं, khad, two filters, Clear all, phone sheet, direct filtered link, no product found). All 70 tests pass; type check, lint and build pass. No screenshots taken, as asked.

## /products/[slug] (done)
- Product page in the Harvest design, from Supabase: breadcrumb (Products / division / name), photo or colour block with the Hindi name, Hindi and English names, summary, "Sold in" units, "Ask today's rate" on WhatsApp.
- Shown only if the database has it: description, specs (label/value list in `products.specs`), extra photos (`product_images`, public bucket `product-images`; Supabase host added to `next.config.ts` image settings) and published rates (`rates.is_published`). Nothing is invented.
- "More from this division": up to 4 other visible products of the same division.
- Unknown or hidden slug: friendly 404 (`[slug]/not-found.tsx`) with a link to `/products`.
- Title, description, canonical, Open Graph and Twitter tags per product. Share image only where an honest stock photo exists. `metadataBase` uses `NEXT_PUBLIC_SITE_URL` (set it on Vercel).
- Every product card (front page and /products) links to its page through the Hindi name; the WhatsApp button sits above that link and still opens WhatsApp alone.
- Tests: `tests/e2e/product-page.spec.ts` (one product, unknown product, card link). Two old tests updated, as cards now link. No screenshots, as asked.

## Add to list and /quote (done)
- "Add to list +" on every product card and product page (toggle). The list is saved in the browser (`ms-list-v1`), with quantity, unit and remove. Units come from the product's `units` in the database. Header shows "My list" with the count; "Get a quote" (header, hero) and the bottom bar "My list" now go to `/quote`.
- `/quote`, 4 steps: Products, Contact, Delivery, Review. Business or home buyer, name, 10-digit mobile (spaces, +91 and 0 accepted), optional email and business name, city, state, needed-by date, note. Answers are kept in the browser after a refresh (`ms-quote-draft-v1`). Errors show beside each field.
- One schema, `src/features/enquiry/schema.ts` (Zod 4, added to package.json), used by the form and again by the server action `submitEnquiry` in `actions.ts`.
- Saving only through the `create_enquiry` function with the server admin client. `request_id` is made once per form, so sending twice gives one enquiry and the same MS number. Before saving, `use_limit`: 5 per hour per phone, 20 per hour per hashed IP (keys are HMAC hashes, no raw phone or IP stored). Hidden honeypot field `website`: a bot gets "thank you" and nothing is saved.
- After saving: the real MS number is shown and the list and answers are cleared. If saving fails or the limit is hit: everything is kept and a WhatsApp link with the list is offered. Logs hold only an error code, never a phone number.
- Not built: email (the function queues a `new_enquiry` row in `email_queue`; nothing sends it yet).
- Tests `tests/e2e/quote.spec.ts`: full form with refresh, wrong phone, sending twice, honeypot, phone limit (6th refused), IP limit (21st refused), save failure with WhatsApp. Test enquiries use the name TEST and are deleted after each test. Menu test updated for `/quote`.

## Admin login and enquiries (done)
- `/admin/login`: email and password through Supabase Auth, no signup link. One text for wrong email, wrong password and non-staff ("The email or password is not correct."). `use_limit`: 8 tries per 15 minutes per email, 30 per IP (keys are HMAC hashes). Log out button in the admin header.
- `src/lib/auth.ts`: `requireStaff()` and `requireOwner()` (server-only; check Supabase Auth and the `profiles` role). Called first in every admin page and every admin server action. `requireOwner` is ready but nothing uses it yet.
- `/admin`: counts for new, contacted, quotation sent, converted, closed, and the latest 10. `/admin/enquiries`: search (MS number, name, phone), status and date filter, 25 per page, all in the URL. `/admin/enquiries/[id]`: customer, items, Call and WhatsApp, status, assign staff, call-again date, notes, history from `change_log`.
- Reads and edits use the signed-in user's client (`requireStaff().db`), never the secret key, so `change_log.actor_id` is the staff member. The secret-key client is used only for the login limit.
- `src/proxy.ts` (admin only) refreshes the session and sends `X-Robots-Tag: noindex` and `no-store`. Admin layout has `robots: noindex`; `robots.txt` disallows `/admin`. No admin link in `menu.ts`.
- Design: plain Harvest colours, no animation; phone shows enquiry cards, from 768 px a table.
- History shows status and assignment changes only (that is what the database trigger logs). Call-again date changes are not in history; notes show their own time and author.
- Tests `tests/e2e/admin.spec.ts`: visitor and customer blocked from pages, a customer's own session gets no data and no edits, a visitor posting the status form changes nothing, staff search/filter/status/assign/date/note, history shows the change, `change_log.actor_id` is the staff user, sign-in limit. Test users and the test enquiry are created and deleted by the test; the owner's account and TEST enquiry are never touched. All 102 tests pass; type check, lint and build pass.
- Not checked in this step: no screenshots (as asked). The owner account must have `role = 'owner'` in `profiles` to sign in.

## Customer signup and login (done)
- Pages in the Harvest design: `/signup` (3 steps: account type, details, place), `/login`, `/forgot-password`, `/reset-password`, and `/account` (a simple welcome page with Log out; staff also see "Go to admin"). Form on one side, deep green panel with the wheat illustration on the other from 1024 px; phones and tablets see the form only. Step changes slide in and stop under reduced motion.
- Header: "Log in" and "Create account", or "My account" once signed in (read from the session cookie only to pick links; every page still checks on the server). At 1024 px the header keeps Products, My list and the account links and the rest sit in the Menu button; page links join from 1280 px, Get a quote from 1400 px, Call from 1536 px. The phone menu has the same account links.
- Server (`src/features/auth/`): one Zod schema for browser and server; password 10 to 72 characters. `signup` creates the user with the visitor's own client, then saves account type (Dealer is stored as `partner`), phone and address with the admin client, only for that new user (no existing identity, role `customer`, empty name, created in the last 10 minutes). Role and approval are never read from the form. `use_limit`: signup 10/hour per IP and 5/hour per phone and per email; login shares the admin login counters; forgot password 10/hour per IP and 3/hour per email. Hidden honeypot on signup and forgot password.
- No email is revealed: wrong email and wrong password give one text; signup with an existing email and forgot password give the normal "check your email" answer. With "Confirm email" off, a new person is signed in at once, so that one case cannot be fully hidden.
- `next` paths go through `safeNext` (inside the site only). `/auth/confirm` turns the email link into a session. Staff who use `/login` go to `/admin`; a customer sent to `/admin` lands on `/account` and `/admin` still refuses them.
- Supabase now has "Confirm email" OFF, so the sign-in-at-once path is what the tests cover; the "check your email" screen is covered through the existing-email case. Before turning Confirm email on: add `NEXT_PUBLIC_SITE_URL` and `<site>/auth/confirm` to Auth > URL Configuration > Redirect URLs. The email links themselves were not tested.
- Tests `tests/e2e/auth.spec.ts`: signup (profile saved by the server), existing email, honeypot, login, wrong password and unknown email, redirect rules, customer blocked from /admin, staff to /admin, forgot and reset, login limit, header on one line at 1024/1280/1440, phone menu, green panel, reduced motion. Test users are made and deleted by the tests; the owner account is never touched. All 128 tests pass; type check, lint and build pass. No screenshots, as asked.

## Admin: products and company settings (done, photos need one check)
- `/admin/products` (staff and owner): search, division filter, Visible/Hidden filter, edit link. `/admin/products/new` and `/admin/products/[id]`: Hindi and English names, division, type, summary, description, specs as label/value rows, units, search words, tile colours (with preview), Popular (`is_featured`), Visible, order. The web address is made from the English name for new products only and never changes; products are hidden, never deleted. One Zod schema (`product-schema.ts`) runs in the browser and again on the server.
- Photos (up to 5 per product, on the edit page): the server reads the real file type from the bytes and decodes it with sharp, so a renamed text or GIF file is refused; max 5 MB; resized to 1600 px, saved as WebP with a random name in the public bucket `products`; alt text required; move up/down and delete. `next.config.ts` allows 6 MB server action bodies. The product page now reads photos from the `products` bucket (it pointed at `product-images`, which never existed). Migration `20261223000000_product_photos_bucket.sql` holds the SQL the owner ran; it was not run by me.
- `/admin/settings` (owner only, `requireOwner`): the company rows, each with a "Show on website" switch; `ai_` rows are never listed or written; phone, email, PIN and GSTIN are checked; a shown value cannot be empty. A staff member is sent back to the dashboard, and the database policy refuses staff edits too. The Settings link shows for the owner only.
- Public pages read settings through `src/features/settings/` (`getContact`, cached with tag `settings`, and a `ContactProvider` for client parts). Footer, header Call, phone menu, bottom bar, help box, hero, visit-shop, final action and every WhatsApp button use it. A hidden or empty value is never drawn (a WhatsApp button disappears, photo tiles stay as plain tiles). The config in `company.ts` is used only if the database cannot be read, or a key has no row. WhatsApp uses the phone setting (there is no separate WhatsApp row). Footer also shows timings, GSTIN and FSSAI if the owner switches them on. There is no `/contact` page yet, so nothing to change there.
- Edits use the signed-in user's client, so `change_log` records the person. After saving, `updateTag("products")` / `updateTag("settings")` refresh the public pages at once. Both forms warn before leaving with unsaved changes (closing the tab, links, other forms on the page). They are sent by hand so React does not reset the boxes after a save.
- Front page: less empty space above the hero headline on desktop (text is centred against the picture, shorter hero), the help button is now a round "Help" button, and the wheat leaves are thinner and curve naturally.
- Tests `tests/e2e/admin-products.spec.ts`, in their own project `admin-writes` that runs after the others (it changes products and settings that all public pages cache): visitor and customer refused (pages and database), staff add and edit a product, address stays fixed, change_log actor is the staff user, hide and show reach the website at once, fake and GIF files refused, alt text required, unsaved-change warning, staff cannot open or change settings, owner changes settings and hides them again. Test product, test users and the test setting change are removed after; the 17 products are unchanged (checked).

### Follow-up: photos, leftovers, /products warning
- Photo failure, real cause: it was the test, not the app. After the first upload the page already showed "Photo added.", so the test read the database before the second upload had finished. It then failed, and cleanup deleted the product while that upload was still running. That produced the `StorageApiError` and a foreign key error (23503) in the log. Storage rules, token and file size were fine, and uploads close together work. The test now waits for each photo to appear in the list.
- The app now logs the storage status code and message (no keys, no personal data) and shows the admin which file failed and why ("“name.png”: ... (storage code 400)"). No row without its file: if the row cannot be saved the new file is removed again; deleting a photo retries the file removal once.
- Leftovers found: no test products, photos rows, users or enquiries; two orphan folders in the `products` bucket (from the in-flight uploads above) were removed. The 17 products, the owner account and settings were not touched. Test cleanup now runs in `afterAll` (also when a test fails), tries every step on its own and removes late files again.
- /products warning, real cause: `safe()` caught Next.js's "fetch() rejects when the prerender is complete" stop signal and turned it into an error result, so the page could draw (and cache) the error state. `safe()` now passes Next.js stop signals on with `unstable_rethrow`, and searches with typed words call `connection()` first, so they only run at request time.
- Two skips in the full run are by design: in `products.spec.ts` one test is for desktop only and one for phone only, so each is skipped in the other project.

## Audit fixes (done, 2026-12-23)
From `review/audit.md`. No database rows or accounts were touched.
- **Header at 390 px:** "My list" no longer sits on the brand name. Below 640 px the link reads "List", the second brand line is just "Pvt. Ltd.", gaps and the Menu button padding are smaller. **/products tiles:** the Hindi word on colour tiles now scales with the tile width (container query), so the longest names ("मिक्सचर खाद", "बिजली सामान") fit at 1440 px. Screenshots: `review/fix-products-390.png`, `review/fix-products-1440.png`.
- **Front page speed:** cause was main-thread work and a large first request wave: the endless wheat sway (SVG transforms run on the main thread) started with the first paint, the hero text block faded in from opacity 0 after a delay (the biggest text is the LCP element), and five 40 KB Devanagari font files were preloaded. Now: the sway starts 1.8 s after load and pauses while the hero is off screen; the LCP paragraph slides in with no opacity and no delay; Devanagari fonts are separate fonts that are not preloaded. The hero animation is all still there. Lighthouse mobile, production build, 3 runs each: before 62, LCP 4.3 s. After: **simulated** (the default, what the audit used) score 85 to 92, LCP 3.3 to 4.0 s, TBT 20 to 80 ms, CLS 0 — **the 2.5 s target is NOT met in the simulated score**. With real throttling (Lighthouse `--throttling-method=devtools`, same 4x CPU and slow 4G) the front page gets score 96, LCP 2.3 s, FCP 2.3 s (one run of three had a 560 ms TBT spike: score 80, LCP 2.6 s). Next idea if needed: cut the first-load JavaScript (about 170 KB compressed, mostly React and Next).
- `sitemap.xml` (front page, /products, /quote and every visible product; uses `NEXT_PUBLIC_SITE_URL`), listed in `robots.txt`. Harvest-style 404 (`src/app/not-found.tsx`: header, footer, links back). Favicon and app icons made from `public/logo.jpg` (`src/app/favicon.ico`, `icon.png`, `apple-icon.png`). Header and footer links are 44 px high.
- **Security headers** (`next.config.ts`): Content-Security-Policy (self, Supabase for images and sign-in, no framing, no plugins), X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, HSTS. `X-Powered-By` removed. Scripts and styles still allow `'unsafe-inline'`, because Next.js adds small inline scripts and a nonce would make every page dynamic. No CSP errors on the front page, /products, /quote, /login or the 404 page in a real browser.
- **`NEXT_PUBLIC_SITE_URL`:** in `.env.example` with a note. A Vercel **production** deployment (`VERCEL_ENV=production`) fails to build with a clear message if it is missing, not https, or localhost (tested). Preview and local builds still use localhost.
- **Visitor responses:** `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/products`, `/admin/settings` and `/account` send only "Loading…", the redirect to the login page, the public shop phone (same as the footer) and `no-store` + `noindex`. No enquiry, name, email or secret.

## Customer account, logged-in quote and company pages (done, 2026-12-23)
- `/account` (overview: latest 3 enquiries, new quote, products, log out), `/account/enquiries`, `/account/enquiries/[id]` and `/account/profile`, in the Harvest design. Every page checks the session on the server. Reads use the customer's own client, only named columns, and `customer_id = signed-in user`. Never shown: staff notes, assigned staff, call-again dates. Someone else's enquiry gives the same "We cannot find this enquiry" page as a missing one.
- Customers see plain status words (Received, We have been in touch, Quote sent, Order confirmed, Closed). **Ask again** copies the products into a new quote list and starts a new request (old enquiry unchanged); products no longer on the website are left out.
- Profile: name, business, village/city, district, state, PIN, language, WhatsApp consent. Mobile and email are read-only (the database does not let a customer change them). Password change asks for the current password, is limited to 8 tries per 15 minutes, and uses the same Zod rules (10 to 72 characters).
- `/quote`: for a logged-in customer the boxes that are still empty are filled from the account (typed text is never overwritten) and the server saves `customer_id` from the session (`create_enquiry` `p_customer`). The browser never sends the id. Guests work as before and get `customer_id` null. The done screen links to "See it in my account".
- `/about`, `/contact`, `/privacy`, `/terms`: only confirmed facts (company config and settings; hidden settings are not drawn). They are in a new footer "Company" column, `builtRoutes` and the sitemap. Help box link "Ask us to call back" is now "Contact us" (there is no call-back form).
- **Privacy text matches what is stored today:** enquiry fields, account fields, session cookie, list and draft in the browser, hashed rate-limit keys. It does not mention email notices (the sender is not built yet) or the assistant (not built). **The owner should read /privacy and /terms before launch: they are plain-language drafts, not legal advice, and say nothing about how long data is kept (not decided).**
- Tests `tests/e2e/account.spec.ts` (12): visitor sent to login; logged-in quote filled from the account, saved with the customer id and shown in My account; detail and list hide staff notes, staff name/email and call-again date; Ask again; another customer gets 404 on the page and zero rows from the database (enquiries, items, notes); guest quote has no customer; profile save, bad PIN, wrong current password, password change; the four pages open, footer links, no sideways scroll, no `[SQUARE BRACKET]` text; sitemap. Test users and enquiries are removed in `afterAll` (checked: none left; owner account and existing customers untouched).
- Under heavy parallel load the remote Supabase sometimes times out in older tests (admin, auth, quote limit), a different one each run; each passes when run alone.
- Not done: customer cannot see their old draft cleared on logout (the quote draft stays in that browser); no email notice yet.

### Launch tasks (not done now)
- Turn on "Confirm email" in Supabase (first add `NEXT_PUBLIC_SITE_URL` and `<site>/auth/confirm` to the redirect URLs), then test the email links.
- Schedule `clean_old()` (for example a daily Vercel cron calling a route with `CRON_SECRET`); `rate_limits` grows until then.
- Write product descriptions and specs for the 17 products (all are empty now).
- Also open from the audit: no owner/staff account yet, owner to confirm delivery claims and public contact details, signup profile failure handling, quote form link to the signed-in customer (now done).
