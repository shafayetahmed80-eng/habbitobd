"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function ComingSoonClient() {
  const { settings, notify } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [time, setTime] = useState({ d: 18, h: 9, m: 42, s: 15 });

  useEffect(() => {
    const target = Date.now() + 18 * 86400000 + 9 * 3600000;
    const id = setInterval(() => {
      const diff = Math.max(0, target - Date.now());
      setTime({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  async function handleNotify(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        notify("You're on the early-access launch list!");
        setEmail("");
      } else {
        notify("Please enter a valid email.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#040404] px-4 py-16 text-white">
      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-950/90 p-8 text-center shadow-2xl sm:p-12">
        <Link href="/" className="text-3xl font-bold tracking-tight text-white">
          {settings.brandName.toLowerCase()}
          <span className="text-[var(--primary-color)]">.</span>
        </Link>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--primary-color)]">
          Seasonal Capsule Drop
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-5xl">
          We Are Coming Soon
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-neutral-400">
          Our limited winter timber &amp; organic linen studio collection is
          preparing for launch. Leave your email for VIP early access.
        </p>

        <div className="mt-8 flex justify-center gap-3 sm:gap-4">
          {[
            { label: "Days", v: time.d },
            { label: "Hours", v: time.h },
            { label: "Minutes", v: time.m },
            { label: "Seconds", v: time.s },
          ].map((b) => (
            <div
              key={b.label}
              className="flex h-20 w-20 flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900"
            >
              <span className="text-2xl font-bold text-white">
                {String(b.v).padStart(2, "0")}
              </span>
              <span className="text-[11px] text-neutral-400">{b.label}</span>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleNotify}
          className="mx-auto mt-8 flex max-w-md flex-col gap-2.5 sm:flex-row"
        >
          <div className="relative flex-1">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email for early access"
              className="h-12 w-full rounded-md border border-neutral-700 bg-neutral-900 pl-10 pr-4 text-sm text-white placeholder:text-neutral-500 focus:border-[var(--primary-color)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[var(--primary-color)] px-6 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90"
          >
            <span>{submitting ? "..." : "Notify Me"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <Link
          href="/"
          className="mt-8 inline-block text-xs font-semibold text-neutral-400 underline underline-offset-4 hover:text-white"
        >
          ← Back to Storefront
        </Link>
      </div>
    </div>
  );
}
