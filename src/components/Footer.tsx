"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { settings, notify, t } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        notify("Subscribed to our newsletter!");
        setEmail("");
      } else {
        const data = await res.json();
        notify(data.error || "Please enter a valid email.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const socialEntries = [
    { key: "facebook", label: "Facebook", url: settings.socialLinks?.facebook },
    { key: "instagram", label: "Instagram", url: settings.socialLinks?.instagram },
    { key: "youtube", label: "YouTube", url: settings.socialLinks?.youtube },
    { key: "twitter", label: "X / Twitter", url: settings.socialLinks?.twitter },
    { key: "tiktok", label: "TikTok", url: settings.socialLinks?.tiktok },
  ].filter((s) => Boolean(s.url && s.url.trim()));

  return (
    <footer
      className="pb-16 pt-14 xl:pb-0"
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
                src={settings.themeOptions.logoUrl || "/images/habbito/brand/habbito-logo.jpg"}
                alt={settings.brandName}
                className="h-11 w-11 rounded-full border border-[#c99a63]/60 object-cover shadow-sm"
              />
              <div>
                <span className="block text-2xl font-extrabold uppercase tracking-[0.14em]">
                  {settings.brandName}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c99a63]">
                  {settings.brandTagline || "STYLE • COMFORT • ELEGANCE"}
                </span>
              </div>
            </Link>
            <p
              className="mt-4 max-w-sm text-sm leading-relaxed"
              style={{ color: "var(--footer-muted)" }}
            >
              {settings.footerAbout}
            </p>
            <div
              className="mt-5 space-y-2 text-sm"
              style={{ color: "var(--footer-muted)" }}
            >
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--primary-color)]" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[var(--primary-color)]" />
                <a
                  href={`tel:${settings.hotline}`}
                  className="font-medium hover:text-[var(--primary-color)]"
                  style={{ color: "var(--footer-text)" }}
                >
                  {settings.hotline}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[var(--primary-color)]" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[var(--primary-color)]"
                >
                  {settings.email}
                </a>
              </p>
            </div>
            {socialEntries.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {socialEntries.map((s) => (
                  <a
                    key={s.key}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded border px-2.5 py-1 text-[11px] font-semibold transition hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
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
            <h4 className="mb-4 text-sm font-semibold underline underline-offset-4">
              {t("footerInfo")}
            </h4>
            <ul
              className="space-y-2.5 text-sm"
              style={{ color: "var(--footer-muted)" }}
            >
              <li>
                <Link href="/about" className="hover:text-[var(--primary-color)]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[var(--primary-color)]">
                  Shop Catalog
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[var(--primary-color)]">
                  Blog &amp; Insights
                </Link>
              </li>
              <li>
                <Link
                  href="/galleries"
                  className="hover:text-[var(--primary-color)]"
                >
                  Lookbook Gallery
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-[var(--primary-color)]">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--primary-color)]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/store-locator"
                  className="hover:text-[var(--primary-color)]"
                >
                  Store Locator
                </Link>
              </li>
              <li>
                <Link
                  href="/coming-soon"
                  className="hover:text-[var(--primary-color)]"
                >
                  Upcoming Drop
                </Link>
              </li>
            </ul>
          </div>

          {/* My Account */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-sm font-semibold underline underline-offset-4">
              {t("footerAccount")}
            </h4>
            <ul
              className="space-y-2.5 text-sm"
              style={{ color: "var(--footer-muted)" }}
            >
              <li>
                <Link href="/account" className="hover:text-[var(--primary-color)]">
                  My Profile
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[var(--primary-color)]">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[var(--primary-color)]">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[var(--primary-color)]">
                  Compare Items
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="hover:text-[var(--primary-color)]"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  href="/return-policy"
                  className="hover:text-[var(--primary-color)]"
                >
                  Return Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-[var(--primary-color)]"
                >
                  Privacy &amp; Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h4 className="mb-3 text-sm font-semibold underline underline-offset-4">
              {t("footerNewsletter")}
            </h4>
            <p className="text-sm" style={{ color: "var(--footer-muted)" }}>
              Fulfill your habits — subscribe for upcoming Winter Drops &amp; get 10% off your first order with code{" "}
              <span className="font-semibold text-[#c99a63]">HABBITO10</span>.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="h-12 w-full rounded-md border border-[#e7e7e7] bg-white px-4 text-sm text-[#040404] placeholder:text-[#999999] focus:border-[var(--primary-color)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-fit items-center gap-2 rounded-md bg-[var(--primary-color)] px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-60"
              >
                <span>{submitting ? "Subscribing..." : "Subscribe Now"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Payment Methods & Owner Panel Shortcut */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 py-5 text-xs"
          style={{ color: "var(--footer-muted)" }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium" style={{ color: "var(--footer-text)" }}>
              Accepted Payments &amp; Pickup:
            </span>
            {[
              "Cash on Delivery (64 Districts)",
              "bKash · 01716-863259",
              "Nagad · 01716-863259",
              "Chattogram Outlet Pickup",
            ].map((m) => (
              <span
                key={m}
                className="rounded border px-2.5 py-1 font-medium"
                style={{
                  borderColor: "var(--footer-border)",
                  color: "var(--footer-text)",
                }}
              >
                {m}
              </span>
            ))}
          </div>
          <Link
            href="/admin"
            className="font-medium hover:text-[#c99a63]"
            style={{ color: "var(--footer-muted)" }}
          >
            Owner Admin Portal →
          </Link>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div
        className="py-4"
        style={{ backgroundColor: "var(--footer-bottom-bg)" }}
      >
        <div
          className="velora-container flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ color: "var(--footer-muted)" }}
        >
          <p>{settings.copyrightText}</p>
          <p>Built exclusively for full owner control · {settings.brandName}</p>
        </div>
      </div>
    </footer>
  );
}
