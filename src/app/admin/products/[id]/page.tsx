import { z } from "zod";
import { notFound } from "next/navigation";
import { AdminShell } from "@/features/admin/AdminShell";
import { PhotoManager } from "@/features/admin/PhotoManager";
import { ProductForm } from "@/features/admin/ProductForm";
import { getProductAdmin, listDivisionsAdmin, listProductTypes } from "@/features/admin/product-queries";
import { BackLink, Notice, PageHead } from "@/features/admin/ui";
import { requireStaff } from "@/lib/auth";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { db, staff } = await requireStaff();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const sp = await searchParams;
  const [found, divisions, types] = await Promise.all([getProductAdmin(db, id.data), listDivisionsAdmin(db), listProductTypes(db)]);
  if (found.ok && !found.data) notFound();

  return (
    <AdminShell staff={staff}>
      <BackLink href="/admin/products">All products</BackLink>
      {!found.ok || !divisions.ok || !found.data ? (
        <Notice tone="error">Could not load this product. Refresh the page.</Notice>
      ) : (
        <>
          <PageHead title={found.data.product.name_en} />
          {one(sp.saved) === "1" && <Notice tone="ok">Product added. You can add photos below.</Notice>}
          <ProductForm product={found.data.product} divisions={divisions.data} types={types} />
          <PhotoManager productId={found.data.product.id} images={found.data.images} ok={one(sp.photo)} error={one(sp.photo_error)} file={one(sp.f)} code={one(sp.c)} />
        </>
      )}
    </AdminShell>
  );
}
