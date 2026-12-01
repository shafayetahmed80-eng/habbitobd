"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { useStore } from "@/context/StoreContext";

interface PolicySection {
  heading: string;
  body: string;
}

export function PolicyPageClient({
  title,
  updatedDate,
  intro,
  sections,
}: {
  title: string;
  updatedDate: string;
  intro: string;
  sections: PolicySection[];
}) {
  const { settings } = useStore();

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={[]} />
      <main className="flex-1">
        <Breadcrumb title={title} />
        <section className="py-12">
          <div className="velora-container max-w-3xl">
            <div className="rounded-xl border border-[#ececec] bg-white p-7 sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-color)]">
                Last Updated: {updatedDate}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#555555]">
                {intro.replaceAll("{BRAND}", settings.brandName)}
              </p>

              <div className="mt-8 space-y-6 border-t border-[#f0f0f0] pt-6">
                {sections.map((sec, idx) => (
                  <div key={idx}>
                    <h2 className="text-base font-bold text-[#040404]">
                      {idx + 1}. {sec.heading}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#686666]">
                      {sec.body
                        .replaceAll("{BRAND}", settings.brandName)
                        .replaceAll("{EMAIL}", settings.email)
                        .replaceAll("{HOTLINE}", settings.hotline)
                        .replaceAll("{ADDRESS}", settings.address)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f8f8f8] p-4 text-xs text-[#686666]">
                <span>
                  Questions? Contact <strong>{settings.email}</strong> or call{" "}
                  <strong>{settings.hotline}</strong>
                </span>
                <Link
                  href="/contact"
                  className="font-semibold text-[var(--primary-color)] underline"
                >
                  Contact Support →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
