"use client";

import { useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function PaymentProofSubmitter({
  orderNumber,
  customerEmail,
  paymentMethod,
  initialTxId,
  initialProofUrl,
}: {
  orderNumber: string;
  customerEmail: string;
  paymentMethod: string;
  initialTxId: string | null;
  initialProofUrl: string | null;
}) {
  const { notify } = useStore();
  const [txId, setTxId] = useState(initialTxId || "");
  const [proofUrl, setProofUrl] = useState(initialProofUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedOnce, setSavedOnce] = useState(Boolean(initialTxId || initialProofUrl));

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload-proof", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setProofUrl(data.url);
        notify("Screenshot uploaded!");
      } else {
        notify(data.error || "Upload failed.", "error");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/orders/payment-proof", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          customerEmail,
          paymentTxId: txId.trim() || undefined,
          paymentProofUrl: proofUrl || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSavedOnce(true);
        notify("Payment proof updated successfully!");
      } else {
        notify(data.error || "Failed to update payment proof.", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="mt-6 rounded-xl border border-dashed border-[#c99a63] bg-[#faf8f4] p-5 text-left"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#181a15]">
          {paymentMethod} Payment Verification Proof
        </p>
        {savedOnce && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Reference Recorded
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-[#62635c]">
        Missed submitting your Transaction ID or screenshot at checkout? Submit or update it below for instant order verification.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          type="text"
          value={txId}
          onChange={(e) => setTxId(e.target.value)}
          placeholder="TxID (e.g. TXN8K29LM)"
          className="h-10 rounded border border-[#dfd8c8] bg-white px-3 text-xs uppercase focus:border-[#576335] focus:outline-none"
        />
        <label className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded border border-[#dfd8c8] bg-white px-3 text-xs font-semibold text-[#181a15] hover:border-[#576335]">
          <Upload className="h-3.5 w-3.5 text-[#576335]" />
          <span>{uploading ? "Uploading..." : proofUrl ? "Proof Ready ✓" : "Upload Screenshot"}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded bg-[#576335] px-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#181a15] cursor-pointer"
        >
          {saving ? "Saving..." : "Submit Proof"}
        </button>
      </div>
    </form>
  );
}
