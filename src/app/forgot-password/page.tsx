"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, KeyRound } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { useStore } from "@/context/StoreContext";

export default function ForgotPasswordPage() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resetPath, setResetPath] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setResetPath(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone: phone.trim() || undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        if (data.resetPath) {
          setResetPath(data.resetPath);
        }
        notify("Recovery request processed.");
      } else {
        notify(data.error || "Could not process request.", "error");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb
          title="Forgot Password"
          trail={[{ label: "Sign In", href: "/login" }]}
        />
        <section className="py-14">
          <div className="velora-container max-w-md">
            <div className="rounded-xl border border-[#ececec] bg-white p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f8f8] text-[var(--primary-color)]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#040404]">
                    Recover Your Password
                  </h2>
                  <p className="text-xs text-[#686666]">
                    Enter your registered email and phone to verify identity
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="customer@habbitobd.com"
                    className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Registered Phone Number (Offline Verification)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1812-554433"
                    className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-md bg-[var(--primary-color)] text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                >
                  {loading ? "Checking..." : "Send Reset Link"}
                </button>
              </form>

              {message && (
                <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                  <p>{message}</p>
                  {resetPath && (
                    <Link
                      href={resetPath}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded bg-[var(--primary-color)] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      Continue to Set New Password
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              )}

              <p className="mt-5 text-center text-xs text-[#686666]">
                Remembered your password?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[var(--primary-color)] hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
