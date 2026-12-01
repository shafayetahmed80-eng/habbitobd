"use client";

import { useEffect, useState } from "react";
import { Ruler, X } from "lucide-react";

type FitCategory = "tees-hoodies" | "bottoms" | "shirts";

const CHARTS: Record<
  FitCategory,
  {
    label: string;
    note: string;
    headers: string[];
    rowsInches: [string, number, number, number][];
  }
> = {
  "tees-hoodies": {
    label: "Oversized Tees & Hoodies",
    note: "Habbito signature drop-shoulder streetwear cut. Choose your true size for relaxed drape.",
    headers: ["Size", "Chest (Round)", "Length", "Shoulder / Sleeve"],
    rowsInches: [
      ["M", 42, 28, 20.5],
      ["L", 44, 29, 21.5],
      ["XL", 46, 30, 22.5],
      ["XXL", 48, 31, 23.5],
    ],
  },
  bottoms: {
    label: "Piphen Sweatpants & Bottoms",
    note: "Wide-leg relaxed baggy fit with elastic drawstring waist (stretches +2 inches comfortably).",
    headers: ["Size", "Waist (Relaxed)", "Outseam Length", "Thigh Width"],
    rowsInches: [
      ["M", 30, 39.5, 25],
      ["L", 32, 40.5, 26],
      ["XL", 34, 41.5, 27.5],
      ["XXL", 36, 42.5, 29],
    ],
  },
  shirts: {
    label: "Cuban Shirts & Polos",
    note: "Balanced smart-casual streetwear block tailored for warm Bangladesh weather.",
    headers: ["Size", "Chest (Round)", "Length", "Sleeve"],
    rowsInches: [
      ["M", 40, 27.5, 9],
      ["L", 42, 28.5, 9.5],
      ["XL", 44, 29.5, 10],
      ["XXL", 46, 30.5, 10.5],
    ],
  },
};

export function SizeGuideModal({
  open,
  onClose,
  categorySlug = "",
  onSelectSize,
}: {
  open: boolean;
  onClose: () => void;
  categorySlug?: string;
  onSelectSize?: (size: string) => void;
}) {
  const defaultTab: FitCategory =
    categorySlug.includes("sweatpants") ||
    categorySlug.includes("cargo") ||
    categorySlug.includes("chino") ||
    categorySlug.includes("trousers")
      ? "bottoms"
      : categorySlug.includes("shirt") || categorySlug.includes("polo")
      ? "shirts"
      : "tees-hoodies";

  const [tab, setTab] = useState<FitCategory>(defaultTab);
  const [unit, setUnit] = useState<"in" | "cm">("in");

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab, open]);

  if (!open) return null;

  const chart = CHARTS[tab];
  const formatVal = (valIn: number) =>
    unit === "in" ? `${valIn}"` : `${Math.round(valIn * 2.54)} cm`;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[#d9d2c3] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ece7dc] bg-[#181a15] px-6 py-4 text-[#e6dfd3]">
          <div className="flex items-center gap-2.5">
            <Ruler className="h-4 w-4 text-[#c99a63]" />
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider">
                Habbito Streetwear Size Guide
              </h3>
              <p className="text-[11px] text-[#a8a499]">
                M, L, XL &amp; XXL Measurement Standard · 7-Day Size Exchange
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#323828] bg-[#22261c] text-[#e6dfd3] transition hover:border-[#c99a63] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Category Tabs + Unit Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CHARTS) as FitCategory[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                    tab === key
                      ? "border-[#576335] bg-[#576335] text-[#e6dfd3]"
                      : "border-[#dfd9ca] bg-[#faf8f4] text-[#181a15] hover:border-[#576335]"
                  }`}
                >
                  {CHARTS[key].label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg border border-[#dfd9ca] bg-[#faf8f4] p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setUnit("in")}
                className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                  unit === "in"
                    ? "bg-[#181a15] text-[#e6dfd3]"
                    : "text-[#62635c]"
                }`}
              >
                Inches
              </button>
              <button
                type="button"
                onClick={() => setUnit("cm")}
                className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                  unit === "cm"
                    ? "bg-[#181a15] text-[#e6dfd3]"
                    : "text-[#62635c]"
                }`}
              >
                CM
              </button>
            </div>
          </div>

          <p className="rounded-lg border border-[#e5dfd2] bg-[#f7f5f0] px-4 py-2.5 text-xs text-[#4b4d45]">
            {chart.note}
          </p>

          {/* Measurement Table */}
          <div className="overflow-x-auto rounded-xl border border-[#e5dfd2]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7f5f0] text-[11px] font-bold uppercase tracking-wider text-[#181a15]">
                <tr>
                  {chart.headers.map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                  {onSelectSize && <th className="px-4 py-3 text-right">Pick</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece7dc]">
                {chart.rowsInches.map(([sz, c1, c2, c3]) => (
                  <tr
                    key={sz}
                    className="transition hover:bg-[#faf8f4]"
                  >
                    <td className="px-4 py-3 font-extrabold text-[#576335]">
                      {sz}
                    </td>
                    <td className="px-4 py-3 font-mono">{formatVal(c1)}</td>
                    <td className="px-4 py-3 font-mono">{formatVal(c2)}</td>
                    <td className="px-4 py-3 font-mono">{formatVal(c3)}</td>
                    {onSelectSize && (
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSize(sz);
                            onClose();
                          }}
                          className="rounded-md bg-[#181a15] px-2.5 py-1 text-[11px] font-bold text-[#e6dfd3] transition hover:bg-[#576335] cursor-pointer"
                        >
                          Select {sz}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-[#686a61]">
            Need help choosing between two sizes? WhatsApp us at{" "}
            <strong className="text-[#181a15]">01716-863259</strong> or message{" "}
            <strong className="text-[#181a15]">@habbitoclothing</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
