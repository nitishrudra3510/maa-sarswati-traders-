// Checks WCAG contrast for every text/background pair the site uses.
// Colours are read from src/app/globals.css (@theme) and from the product tile
// colours in handoff/docs/04-database.sql. Exit code 1 if any text pair is under 4.5:1.
import { readFileSync, existsSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const t = {};
for (const m of css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})/gi)) t[m[1]] = m[2].toLowerCase();

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => v / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
}
function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// [text token, background token, minimum]
// 4.5 for text. 3 for large display text (>= 24px bold) and for focus rings / borders.
const pairs = [
  ["ink", "cream", 4.5], ["ink", "sand", 4.5], ["ink", "card", 4.5], ["ink", "notice-bg", 4.5],
  ["muted", "cream", 4.5], ["muted", "sand", 4.5], ["muted", "card", 4.5],
  ["navy", "cream", 4.5], ["navy", "sand", 4.5], ["navy", "card", 4.5], ["navy", "wheat", 4.5],
  ["green", "cream", 4.5], ["green", "sand", 4.5], ["green", "card", 4.5],
  ["red", "cream", 4.5], ["red", "card", 4.5],
  ["white", "navy", 4.5], ["white", "navy-deep", 4.5], ["white", "green", 4.5],
  ["white", "red", 4.5], ["white", "sky", 4.5], ["white", "slate", 4.5],
  ["ink", "gold", 4.5], ["navy", "gold", 4.5],
  ["gold", "navy", 4.5], ["gold", "navy-deep", 4.5],
  ["error", "error-bg", 4.5], ["error", "card", 4.5], ["error", "cream", 4.5],
  ["success", "success-bg", 4.5],
  // disabled controls (not required by WCAG, kept readable anyway)
  ["muted", "line", 4.5],
  // non-text: focus rings and input borders need 3:1
  ["gold", "navy", 3], ["gold", "navy-deep", 3], ["navy", "cream", 3], ["navy", "sand", 3], ["navy", "card", 3], ["navy", "gold", 3], ["field-line", "card", 3],
];

let fail = 0;
const rows = [];
for (const [fg, bg, min] of pairs) {
  if (!t[fg] || !t[bg]) {
    rows.push([`${fg} on ${bg}`, "-", min, "MISSING TOKEN"]);
    fail++;
    continue;
  }
  const r = ratio(t[fg], t[bg]);
  const ok = r >= min;
  if (!ok) fail++;
  rows.push([`${fg} (${t[fg]}) on ${bg} (${t[bg]})`, r.toFixed(2), min, ok ? "ok" : "FAIL"]);
}

// Product sign tiles from the seed data: tile_bg, tile_ink
const sql = new URL("../handoff/docs/04-database.sql", import.meta.url);
if (existsSync(sql)) {
  const text = readFileSync(sql, "utf8");
  for (const m of text.matchAll(/\('([a-z-]+)', '[a-z]+', '[^']+', '[^']+', '[^']*', '[^']*', '(#[0-9a-f]{6})', '(#[0-9a-f]{6})'/gi)) {
    const [, slug, bg, ink] = m;
    const r = ratio(ink, bg);
    const ok = r >= 4.5;
    if (!ok) fail++;
    rows.push([`tile ${slug}: ${ink} on ${bg}`, r.toFixed(2), 4.5, ok ? "ok" : "FAIL"]);
  }
}

const w = Math.max(...rows.map((r) => r[0].length));
for (const [name, r, min, s] of rows) console.log(`${name.padEnd(w)}  ${String(r).padStart(5)}  min ${min}  ${s}`);
console.log(fail ? `\n${fail} pair(s) failed.` : `\nAll ${rows.length} pairs pass.`);
process.exit(fail ? 1 : 0);
