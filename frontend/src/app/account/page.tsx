"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthPanel } from "@/components/auth-panel";
import { useAuth } from "@/components/providers";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export default function AccountPage() {
  const router = useRouter();
  const { ready, customer, setCustomer } = useAuth();
  const [nextPath, setNextPath] = useState<string | null>(null);

  useEffect(() => {
    setNextPath(safeNext(new URLSearchParams(window.location.search).get("next")));
  }, []);

  useEffect(() => {
    if (ready && customer && nextPath) router.replace(nextPath);
  }, [ready, customer, nextPath, router]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-xl px-5 py-12">
        <h1 className="text-[2rem] font-bold tracking-tight">Your account</h1>
      </div>
    );
  }

  if (customer) {
    return (
      <div className="mx-auto max-w-xl px-5 py-12">
        <h1 className="text-[2rem] font-bold tracking-tight">Your account</h1>
        <div className="mt-6 rounded-[1.75rem] bg-white p-6 sm:p-8">
          <p className="text-xl font-semibold">{customer.user.name}</p>
          <p className="mt-2 text-sm text-muted">{customer.user.email}</p>
          <p className="mt-4 text-sm text-muted">This account is approved and can place an order.</p>
          <button
            onClick={() => setCustomer(null)}
            className="mt-6 rounded-full border border-line px-5 py-2.5 text-sm font-semibold"
          >
            Sign out
          </button>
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
      <AuthPanel onSignedIn={() => { if (nextPath) router.replace(nextPath); }} />
    </div>
  );
}
