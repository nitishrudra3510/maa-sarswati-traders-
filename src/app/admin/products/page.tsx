import Link from "next/link";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { AdminShell } from "@/features/admin/AdminShell";
import { listDivisionsAdmin, listProductsAdmin, parseProductParams } from "@/features/admin/product-queries";
import { btn, cardClass, Notice, PageHead } from "@/features/admin/ui";
import { requireStaff } from "@/lib/auth";

export default async function ProductsAdminPage({ searchParams }: PageProps<"/admin/products">) {
  const { db, staff } = await requireStaff();
  const params = parseProductParams(await searchParams);
  const [result, divisions] = await Promise.all([listProductsAdmin(db, params), listDivisionsAdmin(db)]);
  const divName = new Map(divisions.ok ? divisions.data.map((d) => [d.id, d.name_en]) : []);
  const filtered = Boolean(params.q || params.division || params.shown);

  return (
    <AdminShell staff={staff}>
      <PageHead title="Products">
        <Link href="/admin/products/new" className={btn.gold}>Add a product</Link>
      </PageHead>

      <form action="/admin/products" method="get" className={`${cardClass} mb-5 grid gap-3 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end`}>
        <Field label="Search" name="q" type="search" defaultValue={params.q} hint="Name, Hindi name or search words" />
        <Select label="Division" name="division" defaultValue={params.division} placeholder="All" options={divisions.ok ? divisions.data.map((d) => ({ value: d.id, label: d.name_en })) : []} />
        <Select label="Shown" name="shown" defaultValue={params.shown} placeholder="All" options={[{ value: "visible", label: "Visible" }, { value: "hidden", label: "Hidden" }]} />
        <div className="flex gap-2">
          <button type="submit" className={btn.main}>Search</button>
          {filtered && <Link href="/admin/products" className={btn.light}>Clear</Link>}
        </div>
      </form>

      {!result.ok ? (
        <Notice tone="error">Could not load products. Refresh the page. If it keeps happening, tell the owner.</Notice>
      ) : result.data.length === 0 ? (
        <p className={cardClass}>{filtered ? "No product matches. Try fewer words or clear the filters." : "No products yet."}</p>
      ) : (
        <>
          <p className="mb-3 text-muted" aria-live="polite">{result.data.length} {result.data.length === 1 ? "product" : "products"}</p>
          <ul className="space-y-3 md:hidden">
            {result.data.map((p) => (
              <li key={p.id} className={cardClass}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p lang="hi" className="font-display text-lg font-bold">{p.name_hi}</p>
                    <p className="font-semibold">{p.name_en}</p>
                    <p className="text-[15px] text-muted">{divName.get(p.division_id) ?? p.division_id}{p.product_type ? ` · ${p.product_type}` : ""}</p>
                  </div>
                  <Shown visible={p.is_visible} />
                </div>
                <Link href={`/admin/products/${p.id}`} className="mt-1 inline-flex min-h-11 items-center font-semibold text-forest underline underline-offset-4">Edit<span className="sr-only"> {p.name_en}</span></Link>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-separate border-spacing-0 overflow-clip rounded-card border border-line bg-card text-left [&_td]:border-b [&_td]:border-line [&_td]:px-3.5 [&_td]:py-2 [&_th]:border-b [&_th]:border-line [&_th]:bg-sand-soft [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-[15px] [&_tbody_tr:last-child>*]:border-b-0">
              <caption className="sr-only">Products</caption>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Division</th>
                  <th scope="col">Type</th>
                  <th scope="col">Order</th>
                  <th scope="col">Shown</th>
                  <th scope="col"><span className="sr-only">Edit</span></th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((p) => (
                  <tr key={p.id}>
                    <td><span lang="hi" className="font-semibold">{p.name_hi}</span> · {p.name_en}{p.is_featured && <span className="ml-2 text-[15px] text-muted">Popular</span>}</td>
                    <td>{divName.get(p.division_id) ?? p.division_id}</td>
                    <td>{p.product_type || "–"}</td>
                    <td>{p.sort}</td>
                    <td><Shown visible={p.is_visible} /></td>
                    <td><Link href={`/admin/products/${p.id}`} className="inline-flex min-h-11 items-center font-semibold text-forest underline underline-offset-4">Edit<span className="sr-only"> {p.name_en}</span></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminShell>
  );
}

function Shown({ visible }: { visible: boolean }) {
  return (
    <span className={`inline-block rounded-full border px-3 py-0.5 text-[15px] font-semibold whitespace-nowrap ${visible ? "border-pale-green bg-pale-green text-forest" : "border-line bg-card text-muted"}`}>
      {visible ? "Visible" : "Hidden"}
    </span>
  );
}
