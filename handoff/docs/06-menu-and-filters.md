# Menu bar and filters

Designs: `SiteHeader`, `MenuOpen`, `Filters`, `Mobile-Menu.jpg`, `Mobile-Filters.jpg`. Where `Products` and `Filters` differ, follow `Filters`.

## Menu bar

- Three rows on desktop: business or home switch with phone and language, logo with search and list button, then the menus.
- Menu data lives in one file, `src/config/menu.ts`. Header, mobile menu, footer and sitemap read from it. A link appears only when its page exists.
- Menus open on click, not on hover alone. Use a real `<button>` with `aria-expanded`.
- Escape closes the menu and returns focus to its button. A click outside or a page change also closes it.
- The header stays at the top while scrolling. Only the menu row hides on scroll down and returns on scroll up.
- Under 900px: logo and Menu button. The menu fills the screen, groups open one at a time, the page behind does not scroll, and focus stays inside.
- Under 700px a bottom bar shows Home, Products, Ask AI, My list, Call. Add `env(safe-area-inset-bottom)`.
- The current page is marked with `aria-current="page"`.
- The old site's mobile menu never opened, so write a browser test for this one.

## Filters

| Filter | Values from | URL |
|---|---|---|
| Search | name, Hindi name, `search_words` | `?q=gehu` |
| Division | `division_id` | `?division=agri` |
| Type | `product_type` | `?type=Grain` |
| Sold in | `units` | `?unit=bags` |
| Sort | popular first, name A to Z | `?sort=name` |

- Filters live in the URL, so back, refresh and a shared WhatsApp link all work. Ignore unknown values.
- Two values in one group mean OR. Two groups mean AND.
- Each value shows a count that respects the other groups. A value with 0 is faded, not removed.
- Chosen filters show as chips with a remove button, with "Clear all" beside them.
- Desktop: list on the left, results change at once. Phone: a "Filters (2)" button opens a sheet from the bottom, with "Show 5 products" at its end.
- The result count is announced with `aria-live="polite"`. When nothing matches, show "Clear all filters" and "Ask for a product".
- Filter in the database query on the server. Search waits 250 ms after typing.
- Add price, brand and stock filters only when that data is real and complete.
- Admin lists for enquiries and products use the same filter code, with date, status and staff filters, and 25 rows on a page.
