"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { ProductDTO } from "@/lib/types";

const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Cox's Bazar"];
const HIDE_KEY = "velora_salepopup_closed";

export function SalePopup() {
  const pathname = usePathname();
  const { formatPrice, t } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/invoice") ||
      pathname.startsWith("/checkout")
    ) {
      return;
    }
    try {
      if (sessionStorage.getItem(HIDE_KEY)) {
        setClosed(true);
        return;
      }
    } catch {
      // ignore
    }

    fetch("/api/products?limit=8")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items?.length) setProducts(d.items);
      })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    if (closed || products.length === 0) return;

    const firstShow = setTimeout(() => setVisible(true), 7000);
    const cycle = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((prev) => (prev + 1) % products.length);
        setVisible(true);
      }, 900);
    }, 15000);

    return () => {
      clearTimeout(firstShow);
      clearInterval(cycle);
    };
  }, [closed, products.length]);

  if (
    closed ||
    !visible ||
    products.length === 0 ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/invoice")
  ) {
    return null;
  }

  const p = products[idx];
  const city = CITIES[idx % CITIES.length];
  const mins = ((idx * 3 + 2) % 14) + 1;

  return (
    <div className="fixed bottom-20 left-4 z-[65] hidden max-w-xs items-center gap-3 rounded-lg border border-[#e7e7e7] bg-white p-3 pr-8 shadow-xl transition-all sm:flex xl:bottom-5">
      <button
        type="button"
        onClick={() => {
          setClosed(true);
          try {
            sessionStorage.setItem(HIDE_KEY, "1");
          } catch {
            // ignore
          }
        }}
        aria-label="Dismiss sale notification"
        className="absolute right-2 top-2 rounded p-0.5 text-[#999999] hover:text-[#040404]"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <Link
        href={`/product/${p.slug}`}
        className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-[#f6f6f6] p-1"
      >
        <img
          src={p.primaryImage}
          alt={p.name}
          className="h-full w-full object-contain"
        />
      </Link>

      <div className="min-w-0 text-xs">
        <p className="flex items-center gap-1 text-[11px] text-[#686666]">
          <ShoppingBag className="h-3 w-3 text-[var(--primary-color)]" />
          <span>
            {t("justPurchased")} · {t("fromCity")} <strong>{city}</strong>
          </span>
        </p>
        <Link
          href={`/product/${p.slug}`}
          className="mt-0.5 block truncate font-semibold text-[#040404] hover:text-[var(--primary-color)]"
        >
          {p.name}
        </Link>
        <p className="mt-0.5 text-[11px] text-[#999999]">
          <span className="font-semibold text-[var(--primary-color)]">
            {formatPrice(p.salePriceUsd ?? p.priceUsd)}
          </span>{" "}
          · {mins} {t("minutesAgo")}
        </p>
      </div>
    </div>
  );
}
