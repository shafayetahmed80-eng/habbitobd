"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshUser();
        notify("Account created successfully!");
        router.push("/account");
      } else {
        notify(data.error || "Registration failed.", "error");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title="Create Account" />
        <section className="py-14">
          <div className="velora-container max-w-md">
            <div className="rounded-xl border border-[#ececec] bg-white p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f8f8] text-[var(--primary-color)]">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#040404]">
                    Create Customer Account
                  </h2>
                  <p className="text-xs text-[#686666]">
                    Track orders &amp; save favorites
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name *"
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars) *"
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-md bg-[var(--primary-color)] text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                >
                  {loading ? "Creating..." : "Create Account"}
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-[#686666]">
                Already registered?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[var(--primary-color)] hover:underline"
                >
                  Sign in here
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
