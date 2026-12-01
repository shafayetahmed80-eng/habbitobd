"use client";

import { Printer } from "lucide-react";

export function PrintInvoiceButton({ label }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-md bg-[var(--primary-color)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:opacity-90"
    >
      <Printer className="h-4 w-4" />
      <span>{label || "Print / Save PDF Invoice"}</span>
    </button>
  );
}
