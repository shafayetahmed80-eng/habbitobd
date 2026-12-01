"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { useStore } from "@/context/StoreContext";

function ResetPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { notify } = useStore();
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      notify("Passwords do not match.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (res.ok) {
        notify("Password reset successfully!");
        router.push("/login");
      } else {
        notify(data.error || "Reset failed.", "error");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="py-14">
      <div className="velora-container max-w-md">
        <div className="rounded-xl border border-[#ececec] bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f8f8] text-[var(--primary-color)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#040404]">
                Set New Password
              </h2>
              <p className="text-xs text-[#686666]">
                Choose a strong password for your account
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!searchParams.get("token") && (
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Reset Token *
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm font-mono"
                />
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold">
                New Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter password"
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-md bg-[var(--primary-color)] text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
            >
              {loading ? "Updating..." : "Reset Password"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#686666]">
            <Link href="/login" className="font-semibold hover:underline">
              ← Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb
          title="Reset Password"
          trail={[{ label: "Sign In", href: "/login" }]}
        />
        <Suspense
          fallback={
            <div className="velora-container max-w-md py-14">
              <div className="h-64 animate-pulse rounded-xl bg-[#f6f6f6]" />
            </div>
          }
        >
          <ResetPasswordInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
