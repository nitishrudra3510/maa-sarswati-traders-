# Design system

The look comes from painted Indian shop boards: flat strong colours, an inner border line, big Hindi names. No gradients, no glass effects, no 3D or AI pictures.

## Colours

| Token | Value | Use |
|---|---|---|
| navy | `#16306b` | Main colour, business side, buttons |
| navy-deep | `#0f1f47` | Footer, admin menu |
| green | `#17693a` | Home and farm side, farmer actions, success |
| gold | `#f5b81c` | One main action on dark areas, call-to-action band |
| red | `#b92d1d` | Tiles, active step in the story |
| sky | `#17699c` | Tiles |
| slate | `#39445a` | Construction division |
| cream | `#f3e4bd` | TMT tile |
| sand | `#f7ecd0` | Farm to site story background |
| ink | `#1a2233` | Text |
| muted | `#4b566b` | Secondary text |
| mist | `#f2f4f8` | Alternate section background |
| line | `#cfd5e0` | Borders |
| field-line | `#7f8aa0` | Input borders |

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

All motion is off under `prefers-reduced-motion: reduce`. Content must be visible without animation.

| Motion | How |
|---|---|
| Shutter board | A slatted grey overlay with a gold bottom edge moves up from each tile. 1s, `cubic-bezier(.7,0,.2,1)`, delays .25s to 1.05s. Runs once. |
| Headline | Rise 34px and fade in, .7s, `cubic-bezier(.2,.7,.2,1)`, delays 0, .15s, .3s |
| Sections on scroll | CSS `animation-timeline: view()`, entry 0% to 45%, inside `@supports`. Without support, content is simply there. |
| Truck story | 4 stops, truck moves with a 1.6s transform transition, wheels turn, next stop every 3.8s. Pause button. Choosing a stop pauses it. |
| Division panels | `flex` grow transition .6s |
| Cards and tiles | Lift 4 to 5px on hover. Buttons shrink to 97% on press. |

Exact CSS is in the `<style>` of `design/source/Welcome.dc.html`. The design uses `cqw` container units. In the real site `vw` with a maximum is fine.

## Words

Simple English, sentence case. Say what happens: "Send request", not "Submit". Errors say how to fix the problem. Hindi product names always sit with the English name.
