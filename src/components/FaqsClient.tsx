"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface Faq {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export function FaqsClient({ faqs }: { faqs: Faq[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className="overflow-hidden rounded-lg border border-[#ececec] bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary-color)]">
                  {faq.category}
                </span>
                <p className="mt-0.5 text-base font-semibold text-[#040404]">
                  {faq.question}
                </p>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#686666] transition ${
                  isOpen ? "rotate-180 text-[var(--primary-color)]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#f2f2f2] bg-[#fafafa] px-6 py-4 text-sm leading-relaxed text-[#686666]">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
