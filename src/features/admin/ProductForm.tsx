"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import type { ProductRow, ProductSpec } from "@/lib/supabase/database.types";
import { saveProduct, type ProductFormState } from "./product-actions";
import { parseProductForm, type FieldErrors } from "./product-schema";
import { btn, cardClass } from "./ui";
import { useUnsavedGuard } from "./UnsavedGuard";

const FORM_ID = "product-form";
const initial: ProductFormState = { errors: {}, saved: 0 };

type Row = { key: number; label: string; value: string };

export function ProductForm({
  product,
  divisions,
  types,
}: {
  product: ProductRow | null;
  divisions: Array<{ id: string; name_en: string }>;
  types: string[];
}) {
  const [state, action, pending] = useActionState(saveProduct, initial);
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const [dirty, setDirty] = useState(false);
  const [seenSave, setSeenSave] = useState(0);
  const [bg, setBg] = useState(product?.tile_bg ?? "#16306b");
  const [ink, setInk] = useState(product?.tile_ink ?? "#ffffff");
  const [rows, setRows] = useState<Row[]>(() =>
    (Array.isArray(product?.specs) ? (product.specs as ProductSpec[]) : []).map((s, i) => ({ key: i, label: s.label, value: s.value })),
  );
  const [nextKey, setNextKey] = useState(rows.length);

  // A finished save clears the "unsaved" mark (set during render, as React advises).
  if (state.saved !== seenSave) {
    setSeenSave(state.saved);
    setDirty(false);
  }
  useUnsavedGuard(dirty, FORM_ID);

  const errors = clientErrors ?? state.errors;
  const e = (k: string) => errors[k];
  const message = clientErrors ? "Some answers need fixing. See the messages next to them." : state.message;
  const isError = Object.keys(errors).length > 0 || (!!message && message !== "Saved.");
  const isNew = product === null;

  // Sent by hand (not with the form's action prop), so React does not reset the boxes after saving.
  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const data = new FormData(ev.currentTarget);
    const r = parseProductForm(data);
    if (!r.ok) {
      setClientErrors(r.errors);
      document.getElementById(`f-${Object.keys(r.errors)[0]}`)?.focus();
      return;
    }
    setClientErrors(null);
    startTransition(() => action(data));
  }

  return (
    <form id={FORM_ID} onSubmit={onSubmit} onChange={() => setDirty(true)} noValidate className="space-y-5">
      {product && <input type="hidden" name="id" value={product.id} />}
      {message && (
        <p role={isError ? "alert" : "status"} className={`rounded-ctl border px-4 py-3 font-semibold ${isError ? "border-error bg-error-bg text-error" : "border-success bg-success-bg text-success"}`}>
          {message}
        </p>
      )}

      <fieldset className={cardClass}>
        <legend className="px-1 font-display text-xl font-bold text-forest">Names</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Hindi name" name="name_hi" lang="hi" defaultValue={product?.name_hi} error={e("name_hi")} />
          <Field
            label="English name"
            name="name_en"
            defaultValue={product?.name_en}
            error={e("name_en")}
            hint={isNew ? "The web address is made from this name. It cannot be changed later." : `Web address: /products/${product.slug} (fixed)`}
          />
          <Select label="Division" name="division_id" defaultValue={product?.division_id ?? ""} placeholder="Choose a division" options={divisions.map((d) => ({ value: d.id, label: d.name_en }))} error={e("division_id")} />
          <div>
            <Field label="Type" name="product_type" list="product-types" defaultValue={product?.product_type} error={e("product_type")} hint="For example Grain, Khad in bags. Used by the filters." />
            <datalist id="product-types">{types.map((t) => <option key={t} value={t} />)}</datalist>
          </div>
        </div>
      </fieldset>

      <fieldset className={cardClass}>
        <legend className="px-1 font-display text-xl font-bold text-forest">Text</legend>
        <div className="space-y-4">
          <Field label="Summary" name="summary" multiline rows={2} defaultValue={product?.summary} error={e("summary")} hint="One or two short sentences, shown on cards." />
          <Field label="Description" name="description" multiline rows={6} defaultValue={product?.description} error={e("description")} />
          <Field label="Search words" name="search_words" defaultValue={product?.search_words} error={e("search_words")} hint="Other spellings people type, in English and Hindi. Example: gehu gehun गेहूं" />
        </div>
      </fieldset>

      <fieldset className={cardClass}>
        <legend className="px-1 font-display text-xl font-bold text-forest">Specifications</legend>
        <p className="mb-3 text-muted">Label and value rows, for example Pack size: 50 kg. Only add facts you have confirmed.</p>
        {rows.length === 0 && <p className="mb-3">No rows yet.</p>}
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li key={r.key} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <Field label={`Label ${i + 1}`} name="spec_label" id={`spec-label-${r.key}`} defaultValue={r.label} />
              <Field label={`Value ${i + 1}`} name="spec_value" id={`spec-value-${r.key}`} defaultValue={r.value} />
              <button
                type="button"
                className={btn.light}
                onClick={() => {
                  setRows((all) => all.filter((x) => x.key !== r.key));
                  setDirty(true);
                }}
              >
                Remove<span className="sr-only"> row {i + 1}</span>
              </button>
            </li>
          ))}
        </ul>
        {e("specs") && <p className="mt-2 font-semibold text-error"><span aria-hidden="true">! </span>{e("specs")}</p>}
        <button
          type="button"
          className={`${btn.light} mt-3`}
          onClick={() => {
            setRows((all) => [...all, { key: nextKey, label: "", value: "" }]);
            setNextKey((n) => n + 1);
            setDirty(true);
          }}
        >
          Add a row
        </button>
      </fieldset>

      <fieldset className={cardClass}>
        <legend className="px-1 font-display text-xl font-bold text-forest">Selling and look</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Units" name="units" defaultValue={product?.units.join(", ") ?? "kg"} error={e("units")} hint="Separate with commas. Example: kg, quintal, bags" />
          <Field label="Order" name="sort" type="number" inputMode="numeric" min={0} max={9999} defaultValue={product?.sort ?? 0} error={e("sort")} hint="Smaller numbers come first." />
          <div>
            <Field label="Tile colour" name="tile_bg" defaultValue={bg} onChange={(ev) => setBg(ev.currentTarget.value)} error={e("tile_bg")} hint="Background of the Hindi sign tile, like #16306b" />
          </div>
          <div>
            <Field label="Tile text colour" name="tile_ink" defaultValue={ink} onChange={(ev) => setInk(ev.currentTarget.value)} error={e("tile_ink")} hint="Colour of the Hindi name, like #ffffff" />
          </div>
        </div>
        <p lang="hi" aria-label="Tile preview" className="mt-4 inline-block rounded-ctl px-6 py-4 font-display text-2xl font-bold" style={{ background: /^#[0-9a-fA-F]{6}$/.test(bg) ? bg : "#cccccc", color: /^#[0-9a-fA-F]{6}$/.test(ink) ? ink : "#000000" }}>
          {product?.name_hi || "हिंदी नाम"}
        </p>
        <div className="mt-3 grid gap-x-6 md:grid-cols-2">
          <Checkbox label="Popular (shown first and on the front page)" name="is_featured" defaultChecked={product?.is_featured ?? false} />
          <Checkbox label="Visible on the website" name="is_visible" defaultChecked={product?.is_visible ?? true} hint="Switch off to hide the product. Products are never deleted." />
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btn.main} disabled={pending} aria-busy={pending}>
          {pending ? "Saving…" : isNew ? "Add product" : "Save changes"}
        </button>
        {dirty && <span className="text-muted" aria-live="polite">You have unsaved changes.</span>}
      </div>
    </form>
  );
}
