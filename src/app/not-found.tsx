import Link from "next/link";
import { ArrowLeft, Search, ShoppingBag } from "lucide-react";
import { StorefrontShell } from "@/components/StorefrontShell";

export default function NotFoundPage() {
  return (
    <StorefrontShell>
      <section className="py-20">
        <div className="velora-container">
          <div className="mx-auto max-w-xl rounded-2xl border border-[#ececec] bg-[#f8f5ef] p-10 text-center">
            <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-widest text-[var(--primary-color)] shadow-xs">
              Error 404
            </span>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-[#040404] sm:text-5xl">
              Page Not Found
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#686666]">
              The page or product you&apos;re looking for may have moved, sold
              out, or no longer exists. Explore our curated collections below.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-[#040404] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[var(--primary-color)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Home
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-[#d9d9d9] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#040404] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Browse Shop
              </Link>
              <Link
                href="/track-order"
                className="inline-flex items-center gap-2 rounded-full border border-[#d9d9d9] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#040404] transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
              >
                <Search className="h-3.5 w-3.5" />
                Track Order
              </Link>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
