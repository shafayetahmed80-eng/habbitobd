"use client";

import { CheckCircle2, Quote, Star } from "lucide-react";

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
    <section className="bg-[#f2eee4] py-16 border-t border-[#e3ddd0]">
      <div className="velora-container">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#576335]">
              <span className="h-px w-6 bg-[#c99a63]" />
              <span>05 // COMMUNITY &amp; INBOX PROOF</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181a15] sm:text-3xl">
              REAL FEEDBACK FROM{" "}
              <span className="font-light italic text-[#576335]">
                HABBITO REGULARS
              </span>
            </h2>
          </div>

          <span className="rounded-full border border-[#d6cebd] bg-white px-4 py-1.5 text-xs font-bold text-[#181a15]">
            ★ 4.9 / 5.0 Verified Satisfaction
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e3ddd0] bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-1 hover:border-[#c99a63] hover:shadow-lg"
            >
              <div>
                <div className="mb-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < item.rating
                            ? "fill-[#c99a63] text-[#c99a63]"
                            : "text-neutral-300"
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-[#576335]/30" />
                </div>
                <p className="text-sm leading-relaxed text-[#2c2e26]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-[#f0ece3] pt-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-[#181a15]">
                    {item.name}
                  </p>
                  <p className="text-[11px] font-medium text-[#686a61]">
                    {item.role} · {item.city}
                  </p>
                </div>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#576335]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
