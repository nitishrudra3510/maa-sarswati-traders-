"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { signup } from "./actions";
import { FormError, Honeypot, TextLink } from "./forms-ui";
import { PasswordField } from "./PasswordField";
import {
  ACCOUNT_TYPES,
  LANGUAGES,
  needsBusinessName,
  PASSWORD_MIN,
  SIGNUP_STEPS,
  signupErrors,
  STATES,
  type FieldErrors,
  type SignupInput,
} from "./schema";

const empty: SignupInput = {
  accountType: "" as "home",
  fullName: "",
  phone: "",
  email: "",
  password: "",
  businessName: "",
  city: "",
  district: "",
  state: "" as "Bihar",
  pin: "",
  language: "en",
  whatsappOk: false,
  website: "",
};

type Outcome = "check-email" | "limit" | "failed" | "email-failed" | null;

export function SignupForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [v, setV] = useState<SignupInput>(empty);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // After a step change, move focus to the step heading so a screen reader says where it is.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step, outcome]);

  const live = signupErrors(v);
  const e = (k: string) => (shown.has(k) ? (live[k] ?? serverErrors[k]) : undefined);
  const set = (patch: Partial<SignupInput>) => {
    setServerErrors({});
    setV((old) => ({ ...old, ...patch }));
  };
  const focusFirstError = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus());

  const go = (to: number) => {
    setDir(to > step ? "next" : "back");
    setStep(to);
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    const fields: readonly string[] = SIGNUP_STEPS[step]?.fields ?? [];
    setShown((s) => new Set([...s, ...fields]));
    if (fields.some((f) => live[f])) return focusFirstError();
    go(step + 1);
  };

  const send = async () => {
    setShown(new Set(SIGNUP_STEPS.flatMap((s) => s.fields)));
    const bad = SIGNUP_STEPS.findIndex((s) => s.fields.some((f) => live[f]));
    if (bad >= 0) {
      go(bad);
      return focusFirstError();
    }
    setBusy(true);
    setOutcome(null);
    try {
      const res = await signup(v);
      if (res.ok && res.state === "signed-in") {
        router.push("/account");
        return;
      }
      if (res.ok) setOutcome("check-email");
      else if (res.kind === "invalid") {
        setServerErrors(res.errors);
        setShown(new Set(Object.keys(res.errors)));
        const first = SIGNUP_STEPS.findIndex((s) => s.fields.some((f) => res.errors[f]));
        if (first >= 0) go(first);
        focusFirstError();
      } else setOutcome(res.kind);
    } catch {
      setOutcome("failed");
    } finally {
      setBusy(false);
    }
  };

  if (outcome === "check-email") {
    return (
      <div role="status" className="auth-step rounded-[22px] border border-line bg-white p-[clamp(20px,3vw,32px)]">
        <h2 ref={heading} tabIndex={-1} className="font-display text-[clamp(26px,2.6vw,34px)] font-semibold">
          Check your email
        </h2>
        <p className="mt-3 text-[18px] leading-[1.6]">
          We have sent a message to <strong>{v.email.trim().toLowerCase()}</strong>. Open it and use the link to finish.
        </p>
        <p className="mt-3 text-[17px] leading-[1.6] text-[#3d4a42]">
          If you already have an account with this email, just log in. If nothing comes in a few minutes, look in your spam folder.
        </p>
        <p className="mt-4 flex flex-wrap gap-x-6">
          <TextLink href="/login">Log in</TextLink>
          <TextLink href="/forgot-password">Forgot your password?</TextLink>
        </p>
      </div>
    );
  }

  const failure =
    outcome === "limit"
      ? "Too many tries from here. Wait an hour and try again."
      : outcome === "email-failed"
        ? "We could not send the email now. Try again in a while."
        : outcome === "failed"
          ? "We could not create the account now. Check your connection and try again."
          : null;

  return (
    <div>
      <ol aria-label="Steps" className="mb-7 grid grid-cols-3 gap-2">
        {SIGNUP_STEPS.map((s, i) => (
          <li key={s.id} aria-current={i === step ? "step" : undefined} className={`border-t-4 pt-2 text-[16px] ${i <= step ? "border-forest font-semibold" : "border-line text-[#4a5750]"}`}>
            <span className="hidden sm:inline">{i + 1}. </span>
            {s.label}
          </li>
        ))}
      </ol>

      <form
        noValidate
        onSubmit={(ev) => {
          ev.preventDefault();
          if (busy) return;
          if (step < SIGNUP_STEPS.length - 1) next();
          else void send();
        }}
        className="relative"
      >
        <div key={step} data-dir={dir} className="auth-step">
          <h2 ref={heading} tabIndex={-1} className="font-display text-[clamp(24px,2.4vw,32px)] font-semibold">
            Step {step + 1} of {SIGNUP_STEPS.length}: {SIGNUP_STEPS[step]?.label}
          </h2>

          {step === 0 && (
            <fieldset className="mt-5" aria-describedby={e("accountType") ? "type-error" : undefined}>
              <legend className="text-base font-semibold">I am signing up as</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {ACCOUNT_TYPES.map((t) => (
                  <label key={t.value} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-[14px] border bg-white p-3 ${v.accountType === t.value ? "border-2 border-forest" : "border-field-line"}`}>
                    <input type="radio" name="accountType" value={t.value} checked={v.accountType === t.value} onChange={() => set({ accountType: t.value })} className="mt-1 size-5 accent-forest" />
                    <span>
                      <span className="block font-semibold">{t.label}</span>
                      <span className="text-[15px] text-[#4a5750]">{t.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
              {e("accountType") && (
                <p id="type-error" role="alert" className="mt-1.5 flex gap-1.5 text-[15px] font-semibold text-error">
                  <span aria-hidden="true">!</span>
                  {e("accountType")}
                </p>
              )}
            </fieldset>
          )}

          {step === 1 && (
            <div className="mt-5 grid gap-5">
              <Field label="Your name" name="fullName" autoComplete="name" value={v.fullName} onChange={(ev) => set({ fullName: ev.target.value })} error={e("fullName")} />
              <Field label="Mobile number" name="phone" type="tel" inputMode="tel" autoComplete="tel" hint="10 digit Indian mobile number" value={v.phone} onChange={(ev) => set({ phone: ev.target.value })} error={e("phone")} />
              <Field label="Email" name="email" type="email" autoComplete="email" value={v.email} onChange={(ev) => set({ email: ev.target.value })} error={e("email")} />
              {needsBusinessName(v.accountType) && (
                <Field label="Business name" name="businessName" autoComplete="organization" value={v.businessName} onChange={(ev) => set({ businessName: ev.target.value })} error={e("businessName")} />
              )}
              <PasswordField label="Password" name="password" autoComplete="new-password" hint={`At least ${PASSWORD_MIN} characters`} value={v.password} onChange={(ev) => set({ password: ev.target.value })} error={e("password")} />
            </div>
          )}

          {step === 2 && (
            <div className="mt-5 grid gap-5">
              <Field label="Village or city" name="city" autoComplete="address-level2" value={v.city} onChange={(ev) => set({ city: ev.target.value })} error={e("city")} />
              <Field label="District" name="district" autoComplete="address-level3" value={v.district} onChange={(ev) => set({ district: ev.target.value })} error={e("district")} />
              <Select label="State" name="state" autoComplete="address-level1" placeholder="Choose your state" value={v.state} onChange={(ev) => set({ state: ev.target.value as "Bihar" })} options={STATES.map((s) => ({ value: s, label: s }))} error={e("state")} />
              <Field label="PIN code" name="pin" inputMode="numeric" autoComplete="postal-code" maxLength={6} hint="6 digits" value={v.pin} onChange={(ev) => set({ pin: ev.target.value.replace(/\D/g, "") })} error={e("pin")} />
              <Select label="Language" name="language" value={v.language} onChange={(ev) => set({ language: ev.target.value as "en" })} options={LANGUAGES.map((l) => ({ value: l.value, label: l.label }))} error={e("language")} />
              <Checkbox label="Send me updates on WhatsApp" name="whatsappOk" checked={v.whatsappOk} onChange={(ev) => set({ whatsappOk: ev.target.checked })} />
            </div>
          )}
        </div>

        <Honeypot value={v.website} onChange={(website) => set({ website })} />

        {failure && (
          <div className="mt-5">
            <FormError>{failure}</FormError>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)} className="btn btn-ghost-dark">
              Back
            </button>
          )}
          <button type="submit" disabled={busy} className="btn btn-marigold disabled:opacity-70">
            {step < SIGNUP_STEPS.length - 1 ? "Next" : busy ? "Creating your account" : "Create account"}
          </button>
        </div>
        <p className="mt-5 text-[17px]">
          Already have an account? <TextLink href="/login">Log in</TextLink>
        </p>
      </form>
    </div>
  );
}
