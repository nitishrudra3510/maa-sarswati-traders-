import Image from "next/image";
import type { ProductImageRow } from "@/lib/supabase/database.types";
import { Field } from "@/components/ui/Field";
import { deletePhoto, movePhoto, savePhotoAlt, uploadPhoto } from "./product-actions";
import { MAX_PHOTOS } from "./product-schema";
import { btn, cardClass, Notice } from "./ui";

const ERRORS: Record<string, string> = {
  alt: "Describe the photo in a few words (at least 3 letters). Blind visitors hear this text.",
  file: "Choose a photo to upload.",
  size: "That file is bigger than 5 MB. Choose a smaller one.",
  type: "That file is not a real JPG, PNG or WebP picture. Choose another file.",
  limit: `This product already has ${MAX_PHOTOS} photos. Delete one first.`,
  save: "Could not save the photo. Nothing was kept. Please try again.",
  storage: "The photo storage refused the file. Nothing was kept. Please try again.",
};
const OK: Record<string, string> = { added: "Photo added.", alt: "Description saved.", moved: "Order changed.", deleted: "Photo deleted." };

export function publicPhotoUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return base ? `${base}/storage/v1/object/public/products/${path}` : null;
}

/** Plain forms, each saved by its own server action. Needs the product to be saved already. */
export function PhotoManager({ productId, images, ok, error, file, code }: { productId: string; images: ProductImageRow[]; ok?: string; error?: string; file?: string; code?: string }) {
  return (
    <section id="photos" aria-labelledby="photos-h" className={`${cardClass} mt-6 scroll-mt-4`}>
      <h2 id="photos-h" className="font-display text-xl font-bold text-forest">Photos ({images.length} of {MAX_PHOTOS})</h2>
      <p className="mt-1 mb-3 text-muted">JPG, PNG or WebP, up to 5 MB each. Photos are resized and saved as WebP. The first photo is the main one. Save your product details first: photo changes reload this page.</p>
      {error && ERRORS[error] && (
        <Notice tone="error">
          {file ? `“${file}”: ` : ""}
          {ERRORS[error]}
          {code ? ` (storage code ${code})` : ""}
        </Notice>
      )}
      {ok && OK[ok] && <Notice tone="ok">{OK[ok]}</Notice>}

      {images.length > 0 && (
        <ul className="mb-5 space-y-4">
          {images.map((img, i) => {
            const src = publicPhotoUrl(img.path);
            return (
              <li key={img.id} className="grid gap-3 rounded-ctl border border-line p-3 sm:grid-cols-[120px_1fr]">
                {src ? <Image src={src} alt={img.alt} width={240} height={240} quality={70} className="size-[120px] rounded-ctl bg-sand-soft object-cover" /> : <div className="size-[120px] bg-sand-soft" />}
                <div className="space-y-2">
                  <form action={savePhotoAlt} className="flex flex-wrap items-end gap-2">
                    <input type="hidden" name="image_id" value={img.id} />
                    <Field className="min-w-[14rem] flex-1" label={`Description of photo ${i + 1}`} name="alt" id={`alt-${img.id}`} defaultValue={img.alt} required />
                    <button type="submit" className={btn.light}>Save description</button>
                  </form>
                  <div className="flex flex-wrap gap-2">
                    {(["up", "down"] as const).map((dir) => (
                      <form key={dir} action={movePhoto}>
                        <input type="hidden" name="image_id" value={img.id} />
                        <input type="hidden" name="dir" value={dir} />
                        <button type="submit" className={btn.light} disabled={dir === "up" ? i === 0 : i === images.length - 1}>
                          {dir === "up" ? "Move up" : "Move down"}<span className="sr-only"> photo {i + 1}</span>
                        </button>
                      </form>
                    ))}
                    <form action={deletePhoto}>
                      <input type="hidden" name="image_id" value={img.id} />
                      <button type="submit" className={btn.light}>Delete<span className="sr-only"> photo {i + 1}</span></button>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {images.length < MAX_PHOTOS ? (
        <form action={uploadPhoto} className="space-y-3" encType="multipart/form-data">
          <input type="hidden" name="product_id" value={productId} />
          <div>
            <label htmlFor="photo-file" className="block text-base font-semibold">Photo file</label>
            <input id="photo-file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-1.5 block min-h-12 w-full rounded-ctl border border-field-line bg-card px-3 py-2.5" />
          </div>
          <Field label="Describe the photo" name="alt" id="photo-alt" required hint="Example: Sacks of wheat grain in our shop" />
          <button type="submit" className={btn.main}>Upload photo</button>
        </form>
      ) : (
        <p className="font-semibold">The limit of {MAX_PHOTOS} photos is reached.</p>
      )}
    </section>
  );
}
