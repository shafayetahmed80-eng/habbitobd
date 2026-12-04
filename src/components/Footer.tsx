"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { settings, t } = useStore();

  const socialEntries = [
    { key: "facebook", label: "Facebook", url: settings.socialLinks?.facebook },
    { key: "instagram", label: "Instagram", url: settings.socialLinks?.instagram },
    { key: "youtube", label: "YouTube", url: settings.socialLinks?.youtube },
    { key: "twitter", label: "X", url: settings.socialLinks?.twitter },
    { key: "tiktok", label: "TikTok", url: settings.socialLinks?.tiktok },
  ].filter((s) => Boolean(s.url && s.url.trim()));

  return (
    <footer
      className="pb-16 pt-16 xl:pb-0"
      style={{
        backgroundColor: "var(--footer-bg)",
        color: "var(--footer-text)",
      }}
    >
      <div className="velora-container">
        <div
          className="grid grid-cols-1 gap-10 border-b pb-12 md:grid-cols-2 lg:grid-cols-12"
          style={{ borderColor: "var(--footer-border)" }}
        >
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3"
              style={{ color: "var(--footer-text)" }}
            >
              <img
                src={
                  settings.themeOptions.logoUrl ||
                  "/images/habbito/brand/habbito-logo.jpg"
                }
                alt={settings.brandName}
                className="h-9 w-9 rounded-full border border-[#efe9de]/15 object-cover"
              />
              <span className="text-lg font-medium tracking-tight">
                {settings.brandName}
              </span>
            </Link>

            <p
              className="mt-4 max-w-sm text-sm leading-relaxed"
              style={{ color: "var(--footer-muted)" }}
            >
              {settings.footerAbout}
            </p>

            <div
              className="mt-5 space-y-2.5 text-sm"
              style={{ color: "var(--footer-muted)" }}
            >
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5]" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 stroke-[1.5]" />
                <a
                  href={`tel:${settings.hotline}`}
                  className="font-mono tabular-nums hover:text-[#efe9de]"
                  style={{ color: "var(--footer-text)" }}
                >
                  {settings.hotline}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 stroke-[1.5]" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#efe9de]"
                >
                  {settings.email}
                </a>
              </p>
            </div>

            {socialEntries.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socialEntries.map((s) => (
                  <a
                    key={s.key}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 hover:border-[#c99a63]/50"
                    style={{
                      borderColor: "var(--footer-border)",
                      color: "var(--footer-text)",
                    }}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Information */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-sm font-medium">{t("footerInfo")}</h4>
            <ul
              className="space-y-2.5 text-sm"
              style={{ color: "var(--footer-muted)" }}
            >
              <li>
                <Link href="/about" className="hover:text-[#efe9de]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[#efe9de]">
                  Shop Catalog
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[#efe9de]">
                  Blog &amp; Insights
                </Link>
              </li>
              <li>
                <Link href="/galleries" className="hover:text-[#efe9de]">
                  Lookbook Gallery
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-[#efe9de]">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#efe9de]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/store-locator" className="hover:text-[#efe9de]">
                  Store Locator
                </Link>
              </li>
              <li>
                <Link href="/coming-soon" className="hover:text-[#efe9de]">
                  Upcoming Drop
                </Link>
              </li>
            </ul>
          </div>

          {/* My Account */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-sm font-medium">{t("footerAccount")}</h4>
            <ul
              className="space-y-2.5 text-sm"
              style={{ color: "var(--footer-muted)" }}
            >
              <li>
                <Link href="/account" className="hover:text-[#efe9de]">
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[#efe9de]">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#efe9de]">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#efe9de]">
                  Compare Items
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#efe9de]">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-[#efe9de]">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#efe9de]">
                  Privacy &amp; Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Delivery & Payments (cleanly consolidated without duplicate newsletter) */}
          <div className="lg:col-span-4">
            <h4 className="mb-4 text-sm font-medium">
              Delivery, Payments &amp; Hours
            </h4>
            <div
              className="space-y-3 rounded-xl border p-5 text-sm"
              style={{ borderColor: "var(--footer-border)" }}
            >
              <div className="flex items-center justify-between gap-4 border-b pb-2.5" style={{ borderColor: "var(--footer-border)" }}>
                <span style={{ color: "var(--footer-muted)" }}>Outlet 01 Hours</span>
                <span className="font-mono text-xs tabular-nums">10:30 AM – 11:00 PM</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b pb-2.5" style={{ borderColor: "var(--footer-border)" }}>
                <span style={{ color: "var(--footer-muted)" }}>Cash on Delivery</span>
                <span className="text-xs">64 Districts Bangladesh</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b pb-2.5" style={{ borderColor: "var(--footer-border)" }}>
                <span style={{ color: "var(--footer-muted)" }}>bKash &amp; Nagad</span>
                <span className="font-mono text-xs tabular-nums">{settings.hotline}</span>
              </div>
              <div className="flex items-center justify-between gap-4 pt-0.5">
                <span style={{ color: "var(--footer-muted)" }}>Outlet Pickup</span>
                <span className="text-xs">Free same-day in Bahaddarhat</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div
        className="py-4"
        style={{ backgroundColor: "var(--footer-bottom-bg)" }}
      >
        <div
          className="velora-container flex flex-wrap items-center justify-between gap-4 text-xs xl:pr-56"
          style={{ color: "var(--footer-muted)" }}
        >
          <p>{settings.copyrightText}</p>
          <Link
            href="/admin"
            className="font-medium hover:text-[#efe9de]"
            style={{ color: "var(--footer-muted)" }}
          >
            Owner Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
