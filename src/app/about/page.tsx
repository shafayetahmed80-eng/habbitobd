import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/store-queries";
import { StorefrontShell } from "@/components/StorefrontShell";
import { Breadcrumb } from "@/components/Breadcrumb";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [settings, teamMembers] = await Promise.all([
    getStoreSettings(),
    prisma.teamMember.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <StorefrontShell>
      <Breadcrumb title="About Our Story" />
      <section className="py-14">
        <div className="velora-container space-y-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="grid grid-cols-2 gap-4 lg:col-span-6">
              <img
                src="/images/blog/blog-1.svg"
                alt="Our curated interior space"
                className="h-72 w-full rounded-lg bg-[#f3eee7] object-cover"
              />
              <img
                src="/images/blog/blog-2.svg"
                alt="Craftsmanship materials"
                className="mt-6 h-72 w-full rounded-lg bg-[#efe9df] object-cover"
              />
            </div>

            <div className="lg:col-span-6">
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary-color)]">
                About {settings.brandName}
              </span>
              <h2 className="mt-2 text-3xl font-bold text-[#040404]">
                Minimal Design, Honest Craft &amp; Complete Ownership
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#686666]">
                {settings.footerAbout} Every piece in our store is chosen for
                lasting materials—FSC timber, European flax linen, vegetable-tanned
                leather, and clean botanical extracts—without noisy markups or
                clutter.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-[#040404]">
                {[
                  "Curated small-batch lifestyle, wooden craft & fashion goods",
                  "All prices displayed transparently in Bangladeshi Taka (BDT ৳) with nationwide Cash on Delivery",
                  "100% independent store built directly for your own brand ownership",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--primary-color)]/10 text-[var(--primary-color)]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  Explore Shop
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-md border border-[#e0e0e0] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#040404]"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 rounded-xl bg-[#f8f8f8] p-8 text-center md:grid-cols-4">
            {[
              { value: "100%", label: "Independent Brand Ownership" },
              { value: "24–48h", label: "Fast Dhaka Dispatch" },
              { value: "14 Days", label: "Hassle-Free Returns" },
              { value: "24/7", label: "Owner Admin Control" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-[var(--primary-color)] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-[#686666]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Meet With Team */}
          {teamMembers.length > 0 && (
            <div>
              <div className="mb-8 text-center">
                <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary-color)]">
                  Our Studio Team
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[#040404] sm:text-3xl">
                  Meet With Team
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {teamMembers.map((m) => (
                  <div
                    key={m.id}
                    className="overflow-hidden rounded-xl border border-[#ececec] bg-white transition hover:shadow-md"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#f3eee7]">
                      <img
                        src={m.avatarUrl}
                        alt={m.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-color)]">
                        {m.role}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#040404]">
                        {m.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#686666]">
                        {m.bio}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}
