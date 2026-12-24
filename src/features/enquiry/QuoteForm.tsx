"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CallLink, WaLink } from "@/features/settings/ContactLinks";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { unitName } from "@/features/products/filters";
import { submitEnquiry } from "./actions";
import { draftActions, useDraft, useHydrated } from "./draft";
import { listActions, useList } from "./list";
import { fieldErrors, STEPS, todayIndia, type EnquiryInput, type FieldErrors } from "./schema";

const err = "mt-1.5 flex gap-1.5 text-[15px] font-semibold text-error";

type Outcome = { kind: "done"; ref: string | null } | { kind: "failed" } | { kind: "limit" } | null;

/** Details of the signed-in customer, read on the server. Used only to fill boxes that are still empty. */
export type KnownDetails = { fullName: string; phone: string; email: string; businessName: string; city: string; state: string; buyer: "" | "business" | "home" };

export function QuoteForm({ known }: { known?: KnownDetails }) {
  const hydrated = useHydrated();
  const draft = useDraft();
  const items = useList();
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(null);

  // Fill empty boxes once from the account. Anything already typed, or saved from before, is kept.
  const filled = useRef(false);
  useEffect(() => {
    if (!known || !hydrated || filled.current) return;
    filled.current = true;
    const patch: Partial<typeof draft> = {};
    for (const k of ["fullName", "phone", "email", "businessName", "city", "state", "buyer"] as const) {
      if (!draft[k] && known[k]) Object.assign(patch, { [k]: known[k] });
    }
    if (Object.keys(patch).length) draftActions.set(patch);
  }, [known, hydrated, draft]);

  if (!hydrated) return <p role="status" className="text-[18px]">Loading your list…</p>;

  if (outcome?.kind === "done") {
    return (
      <div role="status" className="rounded-[22px] border border-line bg-white p-[clamp(20px,3vw,40px)]">
        <h2 className="font-display text-[clamp(28px,3vw,40px)] font-semibold">Thank you. We have your request.</h2>
        {outcome.ref && (
          <p className="mt-3 text-[20px]">
            Your enquiry number is <strong data-testid="enquiry-ref" className="rounded bg-cream px-2 py-0.5">{outcome.ref}</strong>
          </p>
        )}
        <p className="mt-3 max-w-[34em] text-[18px] leading-[1.6] text-[#3d4a42]">We will call you with today’s rate. Keep this number if you need to ask about your request.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {known && <Link href="/account/enquiries" className="btn btn-marigold">See it in my account</Link>}
          <Link href="/products" className={known ? "btn btn-ghost-dark" : "btn btn-marigold"}>Back to products</Link>
        </div>
      </div>
    );
  }

  const step = draft.step;
  const values: EnquiryInput = {
    requestId: draft.requestId || "00000000-0000-4000-8000-000000000000",
    items: items.map((i) => ({ slug: i.slug, name: i.name, quantity: i.quantity, unit: i.unit })),
    buyer: draft.buyer as "business",
    fullName: draft.fullName,
    phone: draft.phone,
    email: draft.email,
    businessName: draft.businessName,
    city: draft.city,
    state: draft.state,
    neededBy: draft.neededBy,
    note: draft.note,
    website: "",
  };
  const live = fieldErrors(values);
  const e = (k: string) => (shown.has(k) ? (live[k] ?? serverErrors[k]) : undefined);
  const set = (patch: Parameters<typeof draftActions.set>[0]) => {
    setServerErrors({});
    draftActions.set(patch);
  };

  const focusFirstError = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus());

  const next = () => {
    const fields: readonly string[] = STEPS[step]?.fields ?? [];
    setShown((s) => new Set([...s, ...fields]));
    if (fields.some((f) => live[f])) return focusFirstError();
    draftActions.set({ step: step + 1 });
    window.scrollTo({ top: 0 });
  };
  const back = () => {
    draftActions.set({ step: step - 1 });
    window.scrollTo({ top: 0 });
  };

  const send = async () => {
    setShown(new Set(STEPS.flatMap((s) => s.fields)));
    const bad = STEPS.findIndex((s) => s.fields.some((f) => live[f]));
    if (bad >= 0) {
      draftActions.set({ step: bad });
      return focusFirstError();
    }
    setBusy(true);
    setOutcome(null);
    try {
      const res = await submitEnquiry({ ...values, requestId: draftActions.requestId(), website });
      if (res.ok) {
        listActions.clear();
        draftActions.clear();
        setOutcome({ kind: "done", ref: res.ref });
      } else if (res.kind === "invalid") {
        setServerErrors(res.errors);
        setShown(new Set(Object.keys(res.errors)));
        const first = STEPS.findIndex((s) => s.fields.some((f) => res.errors[f]));
        if (first >= 0) draftActions.set({ step: first });
        focusFirstError();
      } else setOutcome({ kind: res.kind });
    } catch {
      setOutcome({ kind: "failed" });
    } finally {
      setBusy(false);
    }
  };

  const listText = `Hello, I would like a quote:\n${items.map((i) => `- ${i.name}: ${i.quantity} ${unitName(i.unit)}`).join("\n")}`;

  return (
    <div>
      <ol aria-label="Steps" className="mb-8 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <li key={s.id} aria-current={i === step ? "step" : undefined} className={`border-t-4 pt-2 text-[16px] ${i <= step ? "border-forest font-semibold" : "border-line text-[#4a5750]"}`}>
            <span className="hidden sm:inline">{i + 1}. </span>
            {s.label}
          </li>
        ))}
      </ol>

      <form noValidate onSubmit={(ev) => { ev.preventDefault(); if (step < 3) next(); else void send(); }} className="max-w-[44em]">
        <h2 className="font-display text-[clamp(26px,2.6vw,36px)] font-semibold">
          Step {step + 1} of 4: {STEPS[step]?.label}
        </h2>
        {known && step === 1 && <p className="mt-2 text-[16px] text-[#4a5750]">Filled in from your account. You can change anything here. It only changes this request.</p>}

        {step === 0 && (
          <section className="mt-5" aria-label="Your list">
            {items.length === 0 ? (
              <div className="rounded-[18px] border border-line bg-white p-6">
                <p className="text-[18px]">Your list is empty.</p>
                <Link href="/products" className="btn btn-marigold mt-4">Choose products</Link>
              </div>
            ) : (
              <ul className="grid gap-4">
                {items.map((i) => {
                  const bad = shown.has("items") && !(i.quantity > 0);
                  const qid = `qty-${i.slug}`;
                  return (
                    <li key={i.slug} className="rounded-[18px] border border-line bg-white p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[19px] font-semibold">
                          {i.name} <span lang="hi" className="font-normal text-[#4a5750]">({i.nameHi})</span>
                        </p>
                        <button type="button" onClick={() => listActions.remove(i.slug)} aria-label={`Remove ${i.name}`} className="btn btn-ghost-dark min-h-11 px-4">Remove</button>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <Field
                          label="Quantity"
                          name={qid}
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="any"
                          value={i.quantity || ""}
                          onChange={(ev) => listActions.update(i.slug, { quantity: Number(ev.target.value) || 0 })}
                          error={bad ? "Enter a quantity above 0" : undefined}
                        />
                        <Select
                          label="Unit"
                          name={`unit-${i.slug}`}
                          value={i.unit}
                          onChange={(ev) => listActions.update(i.slug, { unit: ev.target.value })}
                          options={(i.units.length ? i.units : [i.unit]).map((u) => ({ value: u, label: unitName(u) }))}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {e("items") && items.length === 0 && <p role="alert" className={err}><span aria-hidden="true">!</span>{e("items")}</p>}
            {items.length > 0 && <p className="mt-4"><Link href="/products" className="font-semibold underline underline-offset-4">Add more products</Link></p>}
          </section>
        )}

        {step === 1 && (
          <section className="mt-5 grid gap-5" aria-label="Contact details">
            <fieldset aria-describedby={e("buyer") ? "buyer-error" : undefined}>
              <legend className="text-base font-semibold">I am buying as</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {([["business", "A business", "Shop, mill, contractor or farm"], ["home", "A home buyer", "For my house or family"]] as const).map(([v, l, h]) => (
                  <label key={v} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-[14px] border bg-white p-3 ${draft.buyer === v ? "border-2 border-forest" : "border-field-line"}`}>
                    <input type="radio" name="buyer" value={v} checked={draft.buyer === v} onChange={() => set({ buyer: v })} className="mt-1 size-5 accent-forest" />
                    <span><span className="block font-semibold">{l}</span><span className="text-[15px] text-[#4a5750]">{h}</span></span>
                  </label>
                ))}
              </div>
              {e("buyer") && <p id="buyer-error" className={err}><span aria-hidden="true">!</span>{e("buyer")}</p>}
            </fieldset>
            <Field label="Your name" name="fullName" autoComplete="name" value={draft.fullName} onChange={(ev) => set({ fullName: ev.target.value })} error={e("fullName")} />
            <Field label="Mobile number" name="phone" type="tel" inputMode="tel" autoComplete="tel" hint="10 digit Indian mobile number" value={draft.phone} onChange={(ev) => set({ phone: ev.target.value })} error={e("phone")} />
            <Field label="Email (optional)" name="email" type="email" autoComplete="email" value={draft.email} onChange={(ev) => set({ email: ev.target.value })} error={e("email")} />
            {draft.buyer === "business" && (
              <Field label="Business name (optional)" name="businessName" autoComplete="organization" value={draft.businessName} onChange={(ev) => set({ businessName: ev.target.value })} error={e("businessName")} />
            )}
          </section>
        )}

        {step === 2 && (
          <section className="mt-5 grid gap-5" aria-label="Delivery details">
            <Field label="City or village" name="city" autoComplete="address-level2" value={draft.city} onChange={(ev) => set({ city: ev.target.value })} error={e("city")} />
            <Field label="State" name="state" autoComplete="address-level1" value={draft.state} onChange={(ev) => set({ state: ev.target.value })} error={e("state")} />
            <Field label="Needed by (optional)" name="neededBy" type="date" min={todayIndia()} value={draft.neededBy} onChange={(ev) => set({ neededBy: ev.target.value })} error={e("neededBy")} />
            <Field label="Note (optional)" name="note" multiline rows={4} hint="Quality, brand, delivery address or anything else we should know" value={draft.note} onChange={(ev) => set({ note: ev.target.value })} error={e("note")} />
          </section>
        )}

        {step === 3 && (
          <section className="mt-5" aria-label="Review">
            <dl className="divide-y divide-line rounded-[18px] border border-line bg-white">
              {[
                ["Products", items.map((i) => `${i.name}: ${i.quantity} ${unitName(i.unit)}`).join("; ")],
                ["Buying as", draft.buyer === "business" ? "A business" : "A home buyer"],
                ["Name", draft.fullName],
                ["Mobile", draft.phone],
                ...(draft.email ? [["Email", draft.email]] : []),
                ...(draft.buyer === "business" && draft.businessName ? [["Business", draft.businessName]] : []),
                ["Place", `${draft.city}, ${draft.state}`],
                ...(draft.neededBy ? [["Needed by", draft.neededBy]] : []),
                ...(draft.note ? [["Note", draft.note]] : []),
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 px-5 py-3 text-[17px] sm:grid-cols-[1fr_2.2fr] sm:gap-4">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="break-words">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[16px] text-[#4a5750]">This is a request for a quote. You pay nothing now. We call you with today’s rate.</p>
            {/* Honeypot: hidden from people. Bots fill it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>Leave this field empty<input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(ev) => setWebsite(ev.target.value)} /></label>
            </div>
          </section>
        )}

        {outcome && (
          <div role="alert" className="mt-6 rounded-[14px] border-2 border-error bg-white p-4">
            <p className="font-semibold text-error">
              {outcome.kind === "limit" ? "Too many requests from this phone or network in the last hour." : "We could not save your request."}
            </p>
            <p className="mt-1 text-[17px]">Your list and answers are kept. {outcome.kind === "limit" ? "Please try again later, or" : "Please try again, or"} send the list on WhatsApp.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <WaLink text={listText} className="btn btn-ghost-dark">Send on WhatsApp</WaLink>
              <CallLink prefix="Call " className="btn btn-ghost-dark" />
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {step > 0 && <button type="button" onClick={back} className="btn btn-ghost-dark">Back</button>}
          {step < 3 ? (
            <button type="submit" className="btn btn-marigold" disabled={step === 0 && items.length === 0}>Next <span className="arr" aria-hidden="true">→</span></button>
          ) : (
            <button type="submit" className="btn btn-marigold" disabled={busy}>{busy ? "Sending…" : "Send my request"}</button>
          )}
        </div>
      </form>
    </div>
  );
}
