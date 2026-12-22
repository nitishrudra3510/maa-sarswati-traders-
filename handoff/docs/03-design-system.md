# Design system

## Rule: the demo design is not the visual target

Owner decision, 2026-12-22. `handoff/design/` (source files and screenshots) is a reference for **features and content only**: which sections a page has, the words, the fields, states and behaviour. **Do not copy its layout, colours, fonts or animation, and do not use its screenshots as a target.**

Goal: a polished, trustworthy site that looks like an established trading company designed by a professional team, not a template or a demo.

Status: the owner is choosing between two directions, built at `/dev/design-a` ("Harvest") and `/dev/design-b` ("Industrial"). When chosen, the sections below are replaced with that direction's tokens, type and motion. Until then, the values below are the **old demo-based system**: they are what the code uses today, and they will be replaced.

Fixed for every direction:
- No AI-made or 3D pictures. Until real photos arrive: typography, patterns, icons and simple illustrations.
- Never invent numbers, certificates, reviews, clients, prices or brands. Hide missing information.
- Text contrast 4.5:1, touch targets 44px, visible keyboard focus.
- Animate only `transform` and `opacity`; respect `prefers-reduced-motion`; content visible without JavaScript. Smooth on a mid-range Android phone.
- No sideways scroll at 360, 390, 768, 1024 and 1440 px.
- Hindi text must render in a font with proper Devanagari support.

---

# Old demo-based system (being replaced)

## Colours

Updated in part 1 (owner prompt). The tokens live in `src/app/globals.css` (`@theme`), and `npm run check:contrast` checks every text pair, including all product tiles, for 4.5:1.

| Token | Value | Use |
|---|---|---|
| cream | `#fffaf0` | Page background |
| sand | `#f7ecd0` | Alternate section background, farm to site story |
| card | `#ffffff` | Cards and inputs |
| line | `#e3d6b8` | Borders on cream and white |
| field-line | `#7f8aa0` | Input borders |
| navy | `#16306b` | Main colour, business side, buttons, construction division |
| navy-deep | `#0f1f47` | Footer, admin menu |
| green | `#17693a` | Home and farm side, fertilizer division, farmer actions, success |
| red | `#b92d1d` | Tiles, active step in the story |
| gold | `#f5b81c` | **Only** the single most important button in an area, and highlights. Agricultural division. |
| sky | `#17699c` | Tiles |
| slate | `#39445a` | Cement tile |
| wheat | `#f3e4bd` | TMT tile |
| ink | `#1a2233` | Text |
| muted | `#4b566b` | Secondary text |

Division colours: anaaj (agricultural) gold with ink text, khad (fertilizers) green with white text, nirmaan (construction) navy with white text.

`mist #f2f4f8` is no longer used: alternate sections are sand. Focus ring is navy on light areas and gold on dark areas (`.on-dark`).

Error `#a02313` on `#fde8e4`. Success `#17693a` on `#e1f3e6`. Notice ink on `#fff4d6`.
Product tile colours are in the `products` table: `tile_bg` and `tile_ink`.

## Type

- Text and headings: **Anek Latin** 400, 500, 600, 700, 800
- Hindi: **Baloo 2** 600, 700, 800. Load both with `next/font/google`, with the `devanagari` subset for Baloo 2.
- h1 `clamp(34px, 4.2vw, 58px)`, line height 1.05, weight 700. Front page h1 `clamp(35px, 4.4vw, 66px)`.
- h2 `clamp(27px, 2.9vw, 40px)`. h3 21px. Body 17px / 1.5. Smallest text 15px.
- Hindi tile text needs line height 1.45, or the matra touches the line below.

## Shape and space

- Radius: 6px buttons, inputs and tiles, 8px cards. Page side padding `max(18px, 5vw)`. Section padding `clamp(36px, 5vw, 76px)`.
- Button height 48px or more, 2px border. One gold or navy main button per area, the rest outlined.
- Tables scroll inside their own box on phones. Card rows become a sideways swipe row under 700px.
- Header collapses to logo and Menu under 900px. A bottom bar shows Home, Products, Ask AI, My list, Call under 700px.

## Motion

All motion is off under `prefers-reduced-motion: reduce`. Content must be visible without animation and without JavaScript. **Animate only `transform` and `opacity`.**

| Motion | How |
|---|---|
| Shutter board | A slatted grey overlay with a gold bottom edge moves up from each tile. 1s, `cubic-bezier(.7,0,.2,1)`, delays .25s to 1.05s. Runs once. Pure CSS. |
| Headline | Each line rises 34px and fades in, .7s, `cubic-bezier(.2,.7,.2,1)`, delays 0, .15s, .3s |
| Sections on scroll | `[data-reveal]` rises and fades in **once**, the first time it enters the screen (IntersectionObserver). Hidden only when `html.js` is set, so with JS off everything shows. Replaces the `animation-timeline: view()` idea, which plays again on every scroll. |
| Truck story | 4 stops, truck moves with a 1.6s transform transition, wheels turn, next stop every 3.8s. Pause button. Choosing a stop pauses it. Step bar fills with `scaleX`, not a colour change. |
| Division panels | Open panel takes more width at once (no `flex` animation); its content rises in with transform and opacity. |
| Cards and tiles | Lift 4px on hover. Buttons shrink to 97% on press. |


## Words

Simple English, sentence case. Say what happens: "Send request", not "Submit". Errors say how to fix the problem. Hindi product names always sit with the English name.
