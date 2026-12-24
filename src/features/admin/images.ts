import "server-only";
import sharp from "sharp";

/** The file type from the first bytes, never from the file name or the browser's claim. */
function sniff(b: Buffer): "jpeg" | "png" | "webp" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
}

/**
 * Checks that the bytes really are a JPG, PNG or WebP picture (header check, then a real decode),
 * turns it the right way up, shrinks it to at most 1600 px and returns WebP bytes.
 * Returns null for anything else. Camera data (location etc.) is dropped.
 */
export async function toWebp(input: Buffer): Promise<Buffer | null> {
  const kind = sniff(input);
  if (!kind) return null;
  try {
    const img = sharp(input, { limitInputPixels: 50_000_000, failOn: "error" });
    const meta = await img.metadata();
    if (meta.format !== kind) return null;
    return await img
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }
}
