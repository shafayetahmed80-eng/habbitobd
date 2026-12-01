"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 360);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll back to top"
      title="Back to top"
      className="fixed bottom-[116px] right-4 z-[60] flex h-10 w-10 items-center justify-center rounded-full border border-[#c99a63]/50 bg-white text-[#181a15] shadow-lg transition hover:border-[#576335] hover:bg-[#576335] hover:text-[#e6dfd3] xl:bottom-[68px] xl:right-6"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
