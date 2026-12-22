// Builds optimised photos in public/photos from full-size originals in assets/photo-originals
// (originals are git-ignored; sources and licences are in docs/photo-credits.md).
// Crops are fractions of the original: [left, top, width, height]. next/image serves AVIF/WebP.
// Usage: node scripts/photos.mjs
import sharp from "sharp";
import { existsSync } from "node:fs";

const SRC = "assets/photo-originals";
const OUT = "public/photos";

/** One entry per output file. Replace a stock photo by editing its line here. */
export const photos = [
  { out: "wheat-field.jpg", src: "wheat-field.jpg", crop: [0, 0.36, 1, 0.64] },
  { out: "wheat-closeup.jpg", src: "wheat-closeup.jpg" },
  { out: "steel-bars.jpg", src: "steel-bars.jpg" },
  // people: crop below the face, hands and crop in focus
  { out: "farmer-harvest.jpg", src: "farmer-harvest.jpg", crop: [0.12, 0.5, 0.76, 0.5] },
  // right half only: no stencilled text; tinted deep green in CSS
  { out: "grain-sacks.jpg", src: "grain-sacks.jpg", crop: [0.56, 0.04, 0.44, 0.96], grey: true },
  // close crop of the lentils and beans
  { out: "pulses-closeup.jpg", src: "pulses-sacks.jpg", crop: [0.05, 0.02, 0.7, 0.9] },
  // hand throwing fertilizer and the bowl, face out of frame
  { out: "fertilizer-field.jpg", src: "fertilizer-field.jpg", crop: [0.12, 0.49, 0.6, 0.47] },
  { out: "cement-bags.jpg", src: "cement-bags.jpg", crop: [0.2, 0.28, 0.72, 0.66] },
  // workers small, bricks and work in focus
  { out: "building-site.jpg", src: "building-site.jpg", crop: [0.22, 0.28, 0.62, 0.66] },
  // the load only: no cab, no brand names, no number plate
  { out: "truck-load.jpg", src: "truck-loaded.jpg", crop: [0.6, 0.2, 0.4, 0.46] },
  // own photo: not resized up, not cropped (CSS picks the phone crop)
  { out: "shop-front.jpg", src: "shop-front.jpeg", max: 1994 },
];

for (const p of photos) {
  const file = `${SRC}/${p.src}`;
  if (!existsSync(file)) {
    console.log(`missing ${file}`);
    continue;
  }
  let img = sharp(file).rotate();
  const { width, height } = await img.metadata();
  if (p.crop) {
    const [l, t, w, h] = p.crop;
    img = img.extract({ left: Math.round(l * width), top: Math.round(t * height), width: Math.round(w * width), height: Math.round(h * height) });
  }
  if (p.grey) img = img.grayscale();
  const info = await img
    .resize({ width: p.max ?? 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(`${OUT}/${p.out}`);
  console.log(`${p.out.padEnd(22)} ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
}
