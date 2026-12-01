"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Mail, Sparkles, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const DISMISS_KEY = "velora_newsletter_popup_dismissed";

export function NewsletterPopup() {
  const pathname = usePathname();
  const { settings, notify, t } = useStore();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/invoice") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/register")
    ) {
      return;
    }
    try {
      if (localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      return;
    }
    const timer = setTimeout(() => setOpen(true), 4500);
    return () => clearTimeout(timer);
  }, [pathname]);

  function dismiss() {
    setOpen(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  }

  async function handleSubmit(e: React.FormEvent) {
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
        notify("Subscribed! Use code WELCOME10 at checkout.");
        dismiss();
      } else {
        const d = await res.json();
        notify(d.error || "Please enter a valid email.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[82] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={dismiss}
      />
      <div className="relative z-10 grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-xl bg-white shadow-2xl md:grid-cols-12">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close newsletter popup"
          className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#040404] shadow hover:bg-[var(--primary-color)] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="hidden items-center justify-center bg-[#f3eee7] p-6 md:col-span-5 md:flex">
          <img
            src="/images/hero/hero-2.svg"
            alt="Newsletter welcome"
            className="h-56 w-full rounded-lg object-cover shadow-sm"
          />
        </div>

        <div className="p-7 md:col-span-7 md:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-color)]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--primary-color)]">
            <Sparkles className="h-3 w-3" />
            {settings.themeOptions.newsletterSubtitle || `${settings.brandName} Newsletter`}
          </span>
          <h3 className="mt-3 text-2xl font-bold text-[#040404]">
            {settings.themeOptions.newsletterTitle || t("newsletterPopupTitle")}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#686666]">
            {settings.themeOptions.newsletterDesc || t("newsletterPopupDesc")}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999999]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-md border border-[#e0e0e0] pl-10 pr-4 text-sm focus:border-[var(--primary-color)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-md bg-[var(--primary-color)] text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
            >
              {submitting ? "..." : t("subscribeNow")}
            </button>
          </form>

          <button
            type="button"
            onClick={dismiss}
            className="mt-4 block w-full text-center text-xs text-[#999999] hover:text-[#040404]"
          >
            {t("noThanks")}
          </button>
        </div>
      </div>
    </div>
  );
}
