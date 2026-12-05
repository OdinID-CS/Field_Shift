"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, Phone, ShieldCheck } from "lucide-react";
import { AppNav } from "@/components/AppNav";

import {
  authenticateWithPhonePin,
  DEMO_ACCOUNTS,
  saveWebSession,
} from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("0512345601");
  const [pin, setPin] = useState("1111");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = authenticateWithPhonePin(phone, pin);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    saveWebSession(res.session);
    if (res.session.role === "farmer") {
      router.push("/advisor");
    } else {
      router.push("/officer");
    }
  };

  return (
    <>
      <AppNav />
      <main className="min-h-[calc(100dvh-var(--nav-h))] bg-[#F3F5F8] px-4 py-10">
        <div className="mx-auto flex max-w-md flex-col justify-center">
          <div className="mb-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F8EE] px-3 py-1 text-xs font-bold text-[#006B35]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              FIELD SHIFT · ASHANTI PILOT
            </span>
            <h1 className="display-md text-[#171717]">
              Sign in with Phone &amp; PIN
            </h1>
            <p className="text-sm text-[#52525B]">
              Role access for Farmers, MoFA Extension Officers, and
              CSIR-CRI Agronomists.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-[26px] border border-[#E5E9F0] bg-white p-6 shadow-[0_6px_18px_rgba(23,23,23,0.05)]"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="login-phone"
                className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#52525B] uppercase"
              >
                <Phone className="h-3.5 w-3.5 text-[#009E4F]" aria-hidden="true" />
                Phone Number
              </label>
              <input
                id="login-phone"
                name="phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setError(null);
                }}
                placeholder="0512345601"
                className="w-full rounded-2xl border border-[#E5E9F0] bg-[#F3F5F8] px-4 py-3 text-sm text-[#171717] outline-none transition focus:border-[#009E4F] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-pin"
                className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#52525B] uppercase"
              >
                <Lock className="h-3.5 w-3.5 text-[#009E4F]" aria-hidden="true" />
                4-Digit PIN
              </label>
              <input
                id="login-pin"
                name="pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 4));
                  setError(null);
                }}
                placeholder="••••"
                className="w-full rounded-2xl border border-[#E5E9F0] bg-[#F3F5F8] px-4 py-3 text-sm tracking-widest text-[#171717] outline-none transition focus:border-[#009E4F] focus:bg-white"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-[#F9D601] bg-[#FFF9D6] px-3.5 py-2.5 text-xs font-semibold text-[#7A6200]">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#009E4F] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#007A3D]"
            >
              Sign In
            </button>
          </form>

          <div className="mt-5 space-y-2.5 rounded-[26px] border border-[#E5E9F0] bg-white p-5 shadow-[0_4px_14px_rgba(23,23,23,0.04)]">
            <p className="text-[11px] font-bold tracking-wider text-[#71717A] uppercase">
              Challenge Demo Credentials (Click to fill)
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acct) => {
                const active = phone === acct.phone && pin === acct.pin;
                return (
                  <button
                    key={acct.id}
                    type="button"
                    onClick={() => {
                      setPhone(acct.phone);
                      setPin(acct.pin);
                      setError(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
                      active
                        ? "border-[#009E4F] bg-[#E6F8EE] text-[#006B35]"
                        : "border-[#E5E9F0] bg-[#F3F5F8] text-[#171717] hover:border-[#009E4F]/50"
                    }`}
                  >
                    <span className="font-bold">
                      {acct.role === "farmer"
                        ? "Farmer"
                        : acct.role === "extension_officer"
                          ? "Extension Officer"
                          : "Agronomist"}{" "}
                      · {acct.displayName}
                    </span>
                    <span className="font-mono text-[11px] text-[#52525B]">
                      {acct.phone} / {acct.pin}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#009E4F]"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>Back to ScalarField Home</span>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
