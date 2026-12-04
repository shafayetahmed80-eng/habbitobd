"use client";

import { Check, Star } from "lucide-react";

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  rating: number;
}

export function TestimonialsSection({
  testimonials,
}: {
  testimonials: TestimonialItem[];
}) {
  if (testimonials.length === 0) return null;

  return (
    <section className="border-t border-[#1f1b16]/8 bg-[#faf8f4] py-16">
      <div className="velora-container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#576335]">Community</p>
            <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
              Feedback from Habbito regulars
            </h2>
          </div>

          <span className="font-mono text-xs text-[#5e554a] tabular-nums">
            4.9 / 5.0 average
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#1f1b16]/8 bg-white p-6"
            >
              <div>
                <div className="mb-3 flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 stroke-[1.5] ${
                        i < item.rating
                          ? "fill-[#c99a63] text-[#c99a63]"
                          : "text-[#d4cdbd]"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#1f1b16]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#1f1b16]/6 pt-4">
                <div>
                  <p className="text-sm font-medium text-[#1f1b16]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#7b7266]">
                    {item.role} · {item.city}
                  </p>
                </div>
                <Check className="h-4 w-4 shrink-0 stroke-[1.5] text-[#576335]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
