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
    <div className="fixed inset-x-0 bottom-14 z-[70] border-t border-[#efe9de]/10 bg-[#161513] px-4 py-3 text-[#efe9de] xl:bottom-0">
      <div className="velora-container flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-xs text-[#aaa398]">
          <Cookie className="h-4 w-4 shrink-0 stroke-[1.5] text-[#8a847a]" />
          <p>
            {to.cookieMessage ||
              "We use essential cookies to save your bag, currency, and language preferences."}{" "}
            <Link
              href="/privacy-policy"
              className="text-[#efe9de] underline underline-offset-4 hover:text-[#c99a63]"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="h-8 rounded-lg border border-[#efe9de]/15 px-3 text-xs font-medium text-[#aaa398] transition-colors duration-150 hover:border-[#efe9de]/35 hover:text-[#efe9de] cursor-pointer"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="h-8 rounded-lg bg-[var(--primary-color)] px-3.5 text-xs font-medium text-[#efe9de] transition-opacity duration-150 hover:opacity-90 cursor-pointer"
          >
            {to.cookieButtonText || "Accept"}
          </button>
        </div>
      </div>
    </div>
  );
}
