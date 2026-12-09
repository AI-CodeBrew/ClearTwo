"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthPanel } from "@/components/auth-panel";
import { useAuth, useCart } from "@/components/providers";
import { ApiError, api } from "@/lib/api";
import type { Customer } from "@/lib/types";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function initials(user: Customer) {
  const source = user.business_name || user.name || user.email || "G";
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export default function AccountPage() {
  const router = useRouter();
  const { ready, customer, setCustomer } = useAuth();
  const { count } = useCart();
  const [nextPath, setNextPath] = useState<string | null>(null);
  const [profile, setProfile] = useState<Customer | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    setNextPath(safeNext(new URLSearchParams(window.location.search).get("next")));
  }, []);

  useEffect(() => {
    if (ready && customer && nextPath) router.replace(nextPath);
  }, [ready, customer, nextPath, router]);

  useEffect(() => {
    if (!ready || !customer) {
      setProfile(null);
      return;
    }
    setProfile(customer.user);
    setLoadingProfile(true);
    setProfileError("");
    api
      .me(customer.token)
      .then((user) => {
        setProfile(user);
        setCustomer({ token: customer.token, user });
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          setCustomer(null);
          setProfileError(err.message);
          return;
        }
        setProfileError(err instanceof ApiError ? err.message : "Could not refresh your profile");
      })
      .finally(() => setLoadingProfile(false));
  }, [ready, customer?.token, setCustomer]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <div className="h-10 w-48 animate-pulse rounded bg-line/60" />
        <div className="mt-6 h-56 animate-pulse rounded-[1.75rem] bg-line/40" />
      </div>
    );
  }

  if (customer && profile) {
    const displayName = profile.business_name || profile.name || "Trade account";
    const contactName =
      [profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.name || "—";

    return (
      <div className="bg-[#fafafa]">
        <div className="border-b border-line bg-ink text-white">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-5 py-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-yellow text-lg font-black text-ink">
                {initials(profile)}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-yellow">Trade account</p>
                <h1 className="mt-1 break-words text-2xl font-black uppercase tracking-tight sm:text-3xl">{displayName}</h1>
                <p className="mt-1 text-sm text-white/70">{profile.email}</p>
              </div>
            </div>
            <span className="rounded-full bg-yellow px-3 py-1.5 text-xs font-black uppercase tracking-wide text-ink">
              {profile.status || "approved"}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-3xl space-y-5 px-5 py-8">
          {profileError ? <p className="text-sm text-clay">{profileError}</p> : null}
          {loadingProfile ? <p className="text-xs text-muted">Refreshing profile…</p> : null}

          <section className="grid gap-3 sm:grid-cols-3">
            <Link href="/" className="rounded-2xl border border-line bg-white px-4 py-4 hover:border-pine">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Shop</p>
              <p className="mt-1 text-sm font-bold">Browse catalogs</p>
            </Link>
            <Link href="/cart" className="rounded-2xl border border-line bg-white px-4 py-4 hover:border-pine">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Basket</p>
              <p className="mt-1 text-sm font-bold">{count ? `${count} item${count === 1 ? "" : "s"}` : "Empty"}</p>
            </Link>
            <Link href="/checkout" className="rounded-2xl border border-line bg-white px-4 py-4 hover:border-pine">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Checkout</p>
              <p className="mt-1 text-sm font-bold">Place an order</p>
            </Link>
          </section>

          <section className="rounded-[1.75rem] border border-line bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">Profile</p>
                <h2 className="mt-1 text-2xl font-black uppercase tracking-tight">Account details</h2>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <ProfileField label="Business" value={profile.business_name || "—"} />
              <ProfileField label="Business type" value={profile.business_type || "—"} />
              <ProfileField label="Contact name" value={contactName} />
              <ProfileField label="Mobile" value={profile.mobile || "—"} />
              <ProfileField label="Email" value={profile.email} />
              <ProfileField label="Postcode" value={profile.postcode || "—"} />
              <ProfileField label="VAT number" value={profile.vat_number || "Not provided"} />
              <ProfileField label="Account status" value={profile.status || "approved"} />
            </dl>
          </section>

          <section className="rounded-[1.75rem] border border-line bg-white p-6 sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pine">Support</p>
            <h2 className="mt-1 text-2xl font-black uppercase tracking-tight">Need a hand?</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Questions about delivery routes, standing orders, or stock — email{" "}
              <a href="mailto:enquires@gigltd.uk" className="font-semibold text-pine hover:underline">
                enquires@gigltd.uk
              </a>
              .
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/" className="rounded-full bg-pine px-5 py-2.5 text-sm font-bold text-white">
                Continue shopping
              </Link>
              <button
                type="button"
                onClick={() => setCustomer(null)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold"
              >
                Sign out
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 py-12">
      {nextPath ? (
        <p className="mx-auto mb-6 max-w-[440px] text-sm leading-6 text-muted">
          Sign in to buy. Only an approved account can place an order.
        </p>
      ) : null}
      {profileError ? (
        <p className="mx-auto mb-4 max-w-[440px] text-sm text-clay">{profileError}</p>
      ) : null}
      <AuthPanel onSignedIn={() => { if (nextPath) router.replace(nextPath); }} />
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#fafafa] px-4 py-3">
      <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}
