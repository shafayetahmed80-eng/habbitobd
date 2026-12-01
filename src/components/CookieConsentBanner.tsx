"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cookie } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const COOKIE_KEY = "velora_cookie_consent_v1";

export function CookieConsentBanner() {
  const pathname = usePathname();
  const { settings } = useStore();
  const to = settings.themeOptions;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/invoice")) {
      return;
    }
    try {
      if (!localStorage.getItem(COOKIE_KEY)) {
        const timer = setTimeout(() => setVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [pathname]);

  function handleChoice(choice: "accepted" | "declined") {
    try {
      localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-14 z-[70] border-t border-[#222222] bg-[#040404] px-4 py-3.5 text-white shadow-2xl xl:bottom-0">
      <div className="velora-container flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3 text-xs text-neutral-300">
          <Cookie className="h-4 w-4 shrink-0 text-[var(--primary-color)]" />
          <p>
            {to.cookieMessage ||
              "We use essential cookies to keep your shopping bag, currency, and language preferences saved cleanly."}{" "}
            <Link
              href="/privacy-policy"
              className="underline hover:text-[var(--primary-color)]"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="rounded border border-neutral-700 px-3 py-1.5 text-xs font-medium text-neutral-300 transition hover:border-white hover:text-white"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="rounded bg-[var(--primary-color)] px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            {to.cookieButtonText || "Allow Cookies"}
          </button>
        </div>
      </div>
    </div>
  );
}
