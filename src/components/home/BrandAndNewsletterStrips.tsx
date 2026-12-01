"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
}

export function BrandPartnersStrip({ brands }: { brands: BrandItem[] }) {
  if (!brands || brands.length === 0) return null;

  return (
    <section className="border-t border-[#ece7dc] bg-white py-10">
      <div className="velora-container">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#576335]">
            <span className="h-px w-6 bg-[#c99a63]" />
            <span>HABBITO LABELS &amp; STUDIO LINES</span>
          </div>
          <Link
            href="/shop"
            className="text-xs font-bold text-[#576335] hover:underline"
          >
            Browse All Labels →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/shop?brand=${encodeURIComponent(b.slug)}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-[#e5dfd2] bg-[#faf8f4] px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-[#576335] hover:bg-white hover:shadow-sm"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-tight text-[#181a15] group-hover:text-[#576335]">
                  {b.name}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8a867b]">
                  Signature Capsule
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#c99a63] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#576335]" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InlineNewsletterBanner() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        notify("Welcome to Habbito Club! Use code HABBITO10 for 10% off.");
        setEmail("");
      } else {
        notify(data.error || "Please enter a valid email.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function copyPromo() {
    navigator.clipboard?.writeText("HABBITO10").catch(() => {});
    setCopied(true);
    notify("Copied promo code HABBITO10!");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="border-t border-[#e5dfd2] bg-white py-12">
      <div className="velora-container">
        <div className="relative overflow-hidden rounded-2xl border border-[#2b2f24] bg-[#181a15] px-6 py-9 text-[#e6dfd3] sm:px-10">
          <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#c99a63]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>HABBITO INSIDERS CLUB</span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Unlock 10% Off Your Next Drop
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#b9b4a8] sm:text-sm">
                Early access to Winter Contrast Hoodies, Limited Acid-Wash Batches &amp; Member-Only Combo Deals.
              </p>
              <button
                type="button"
                onClick={copyPromo}
                className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#c99a63]/50 bg-[#23261d] px-3.5 py-1.5 text-xs font-bold text-[#c99a63] transition hover:bg-[#576335] hover:text-white cursor-pointer"
              >
                <span>Code: HABBITO10</span>
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>

            <form
              onSubmit={handleJoin}
              className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end"
            >
              <div className="relative flex-1 sm:max-w-xs">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="h-12 w-full rounded-xl border border-[#3a3f30] bg-[#22251d] pl-10 pr-4 text-sm text-white placeholder:text-[#8f8b80] focus:border-[#c99a63] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="h-12 rounded-xl bg-[#576335] px-6 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#c99a63] hover:text-[#181a15] cursor-pointer"
              >
                {submitting ? "Joining..." : "Claim 10% Off"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
