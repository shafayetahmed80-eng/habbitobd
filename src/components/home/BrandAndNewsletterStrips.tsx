"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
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
    <section className="border-t border-[#1f1b16]/8 bg-white py-12">
      <div className="velora-container">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#576335]">Labels</p>
            <h2 className="mt-1 text-xl font-medium tracking-[-0.02em] text-[#1f1b16]">
              Habbito studio lines
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-medium text-[#576335] hover:underline"
          >
            Browse all labels
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`/shop?brand=${encodeURIComponent(b.slug)}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-[#1f1b16]/8 bg-[#faf8f4] px-4 py-4 transition-colors duration-150 hover:border-[#576335] hover:bg-white"
            >
              <p className="truncate text-sm font-medium text-[#1f1b16] transition-colors duration-150 group-hover:text-[#576335]">
                {b.name}
              </p>
              <ArrowUpRight className="h-4 w-4 shrink-0 stroke-[1.5] text-[#7b7266] transition-colors duration-150 group-hover:text-[#576335]" />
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
        notify("Subscribed to Habbito Insiders Club.");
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
    notify("Copied promo code HABBITO10");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="border-t border-[#1f1b16]/8 bg-white py-14">
      <div className="velora-container">
        <div className="rounded-2xl border border-[#efe9de]/10 bg-[#161513] px-6 py-9 text-[#efe9de] sm:px-10">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#c99a63]">
                Habbito Insiders Club
              </p>
              <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#efe9de] sm:text-3xl">
                Get 10% off your first drop
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#aaa398]">
                Receive release notices for winter fleece batches, acid-wash restocks, and combo bundles
              </p>
              <button
                type="button"
                onClick={copyPromo}
                className="mt-4 inline-flex h-8 items-center gap-2 rounded-lg border border-[#efe9de]/15 bg-[#1c1a18] px-3 font-mono text-xs font-medium text-[#c99a63] transition-colors duration-150 hover:border-[#c99a63]/50 cursor-pointer"
              >
                <span>Code: HABBITO10</span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 stroke-[1.5]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 stroke-[1.5]" />
                )}
              </button>
            </div>

            <form
              onSubmit={handleJoin}
              className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end"
            >
              <div className="relative flex-1 sm:max-w-xs">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[1.5] text-[#8a847a]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="h-11 w-full rounded-lg border border-[#efe9de]/15 bg-[#1c1a18] pl-10 pr-4 text-sm text-[#efe9de] placeholder:text-[#8a847a] focus:border-[#c99a63] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="h-11 rounded-lg bg-[#576335] px-5 text-sm font-medium text-[#efe9de] transition-colors duration-150 hover:bg-[#677540] cursor-pointer"
              >
                {submitting ? "Subscribing" : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
