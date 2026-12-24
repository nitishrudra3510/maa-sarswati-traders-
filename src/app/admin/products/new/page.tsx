import { AdminShell } from "@/features/admin/AdminShell";
import { ProductForm } from "@/features/admin/ProductForm";
import { listDivisionsAdmin, listProductTypes } from "@/features/admin/product-queries";
import { BackLink, Notice, PageHead } from "@/features/admin/ui";
import { requireStaff } from "@/lib/auth";

export default async function NewProductPage() {
  const { db, staff } = await requireStaff();
  const [divisions, types] = await Promise.all([listDivisionsAdmin(db), listProductTypes(db)]);
  return (
    <AdminShell staff={staff}>
      <BackLink href="/admin/products">All products</BackLink>
      <PageHead title="Add a product" />
      {divisions.ok ? (
        <>
          <p className="mb-4 text-muted">Save the product first. You can add photos on the next page.</p>
          <ProductForm product={null} divisions={divisions.data} types={types} />
        </>
      ) : (
        <Notice tone="error">Could not load the divisions. Refresh the page.</Notice>
      )}
    </AdminShell>
  );
}
