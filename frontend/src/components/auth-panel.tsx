"use client";

import { FormEvent, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "./providers";

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3.5 text-[15px] text-foreground outline-none transition focus:border-pine";
const label = "block text-sm font-semibold text-foreground";
const hint = "mt-1 text-sm text-muted";

const BUSINESS_TYPES = [
  "Fast food & takeaways",
  "Restaurant",
  "Cafe & coffee shop",
  "Catering",
  "Retail grocery",
  "Hotel & hospitality",
  "Other",
];

type Mode = "signin" | "signup";

export function AuthPanel({
  onSignedIn,
  showTitle = true,
  initialMode = "signin",
}: {
  onSignedIn?: () => void;
  showTitle?: boolean;
  initialMode?: Mode;
}) {
  const { setCustomer } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
  }

  async function onSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const firstName = String(form.get("first_name") || "").trim();
    const lastName = String(form.get("last_name") || "").trim();
    try {
      const result = await api.signup({
        name: `${firstName} ${lastName}`.trim(),
        first_name: firstName,
        last_name: lastName,
        business_name: String(form.get("business_name") || ""),
        business_type: String(form.get("business_type") || ""),
        mobile: String(form.get("mobile") || ""),
        email: String(form.get("email") || ""),
        password: String(form.get("password") || ""),
        postcode: String(form.get("postcode") || ""),
        vat_number: String(form.get("vat_number") || ""),
      });
      formElement.reset();
      setNotice(result.message);
      setMode("signin");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create the account");
    } finally {
      setBusy(false);
    }
  }

  async function onLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await api.login({
        email: String(form.get("email") || ""),
        password: String(form.get("password") || ""),
      });
      setCustomer({ token: result.token, user: result.user });
      onSignedIn?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[440px]">
      {showTitle ? <h1 className="text-[2rem] font-bold tracking-tight text-foreground">Your account</h1> : null}

      <div className={`rounded-full bg-yellow/40 p-1.5 ${showTitle ? "mt-6" : ""}`}>
        <div className="grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className={`rounded-full px-3 py-3 text-sm font-semibold transition ${
              mode === "signin" ? "bg-white text-foreground shadow-sm" : "text-foreground/80"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`rounded-full px-3 py-3 text-sm font-semibold transition ${
              mode === "signup" ? "bg-white text-foreground shadow-sm ring-2 ring-pine" : "text-foreground/80"
            }`}
          >
            Open an account
          </button>
        </div>
      </div>

      {notice ? (
        <p className="mt-5 rounded-2xl border border-pine/20 bg-pine/5 px-4 py-3 text-sm text-pine">{notice}</p>
      ) : null}
      {error ? (
        <p className="mt-5 rounded-2xl border border-clay/20 bg-clay/5 px-4 py-3 text-sm text-clay">{error}</p>
      ) : null}

      {mode === "signin" ? (
        <form onSubmit={onLogin} className="mt-5 rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgba(34,30,26,0.04)] sm:p-8">
          <label className={label}>
            Email or mobile number
            <input className={field} name="email" type="email" autoComplete="email" required />
          </label>
          <label className={`${label} mt-5`}>
            Password
            <input className={field} name="password" type="password" autoComplete="current-password" required />
          </label>
          <button
            className="mt-7 w-full rounded-full bg-pine py-3.5 text-base font-semibold text-white disabled:opacity-60"
            disabled={busy}
          >
            {busy ? "Signing in" : "Sign in"}
          </button>
          <button
            type="button"
            className="mt-5 text-sm font-medium text-pine underline underline-offset-2"
            onClick={() => setNotice("Ask your Gig Food Service admin if you need a password reset.")}
          >
            Forgotten your password?
          </button>
        </form>
      ) : (
        <form onSubmit={onSignup} className="mt-5 rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgba(34,30,26,0.04)] sm:p-8">
          <p className="text-sm leading-6 text-muted">
            Free, takes a minute. You get your own stock list, order tracking and quicker checkout.
          </p>

          <label className={`${label} mt-6`}>
            Business name
            <input className={field} name="business_name" autoComplete="organization" required minLength={2} />
          </label>

          <label className={`${label} mt-5`}>
            Business type
            <select className={field} name="business_type" defaultValue={BUSINESS_TYPES[0]} required>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className={label}>
              First name
              <input className={field} name="first_name" autoComplete="given-name" required minLength={1} />
            </label>
            <label className={label}>
              Last name
              <input className={field} name="last_name" autoComplete="family-name" required minLength={1} />
            </label>
          </div>

          <label className={`${label} mt-5`}>
            Mobile
            <input className={field} name="mobile" type="tel" autoComplete="tel" required />
          </label>

          <label className={`${label} mt-5`}>
            Email
            <input className={field} name="email" type="email" autoComplete="email" required />
            <span className={hint}>(for receipts and password resets)</span>
          </label>

          <label className={`${label} mt-5`}>
            Choose a password
            <input
              className={field}
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
            />
            <span className={hint}>(8+ characters)</span>
          </label>

          <label className={`${label} mt-5`}>
            Business postcode
            <input className={field} name="postcode" autoComplete="postal-code" required />
          </label>

          <label className={`${label} mt-5`}>
            VAT number <span className="font-normal text-muted">(optional)</span>
            <input className={field} name="vat_number" autoComplete="off" />
          </label>

          <button
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-pine py-3.5 text-base font-semibold text-white disabled:opacity-60"
            disabled={busy}
          >
            <span aria-hidden className="text-lg leading-none">
              ✓
            </span>
            {busy ? "Opening account" : "Open my account"}
          </button>
        </form>
      )}
    </div>
  );
}
