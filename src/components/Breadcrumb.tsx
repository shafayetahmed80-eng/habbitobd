"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Breadcrumb({
  title,
  trail,
}: {
  title: string;
  trail?: { label: string; href?: string }[];
}) {
  const { settings } = useStore();
  const to = settings.themeOptions;
  const bgImage = to.breadcrumbBgImage?.trim();

  return (
    <section
      className="relative overflow-hidden border-b border-[#ececec] py-9"
      style={{
        backgroundColor: to.breadcrumbBgColor || "#f8f8f8",
        ...(bgImage
          ? {
              backgroundImage: `linear-gradient(rgba(255,255,255,0.82), rgba(255,255,255,0.86)), url(${bgImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : {}),
      }}
    >
      <div className="velora-container relative z-10">
        <div className="flex items-center gap-2 text-xs font-medium text-[#686666]">
          <Link href="/" className="hover:text-[var(--primary-color)]">
            Home
          </Link>
          {trail?.map((item, i) => (
            <span key={i} className="inline-flex items-center gap-2">
              <ChevronRight className="h-3.5 w-3.5" />
              {item.href ? (
                <Link
                  href={item.href}
                  className="hover:text-[var(--primary-color)]"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-[#040404]">{item.label}</span>
              )}
            </span>
          ))}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-[#040404]">{title}</span>
        </div>
        <h1 className="mt-2.5 text-3xl font-bold text-[#040404] sm:text-4xl">
          {title}
        </h1>
      </div>
    </section>
  );
}
