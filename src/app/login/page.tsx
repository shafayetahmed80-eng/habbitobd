"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, notify } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshUser();
        notify(`Welcome back, ${data.user.name}!`);
        if (data.user.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/account");
        }
      } else {
        notify(data.error || "Sign in failed.", "error");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="Sign In" />
        <section className="py-14">
          <div className="velora-container max-w-md">
            <div className="rounded-xl border border-[#ececec] bg-white p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f8f8] text-[var(--primary-color)]">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#040404]">
                    Login to Your Account
                  </h2>
                  <p className="text-xs text-[#686666]">
                    Customer portal &amp; Store Owner access
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-semibold">Password</label>
                    <Link
                      href="/forgot-password"
                      className="text-[11px] font-semibold text-[var(--primary-color)] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm focus:border-[var(--primary-color)] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-md bg-[var(--primary-color)] text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                >
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-[#686666]">
                New here?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[var(--primary-color)] hover:underline"
                >
                  Create an account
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
