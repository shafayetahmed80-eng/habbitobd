"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

interface GalleryItem {
  id: string;
  imageUrl: string;
  caption: string;
  linkUrl: string;
}

export function GalleryLightboxClient({ items }: { items: GalleryItem[] }) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIdx(null);
      else if (e.key === "ArrowRight")
        setActiveIdx((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      else if (e.key === "ArrowLeft")
        setActiveIdx((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, items.length]);

  const current = activeIdx !== null ? items[activeIdx] : null;

  return (
    <>
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#e0e0e0] bg-[#fafafa] p-16 text-center text-sm text-[#686666]">
          No lookbook photos available right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-xl border border-[#ececec] bg-white shadow-xs"
            >
              <button
                type="button"
                onClick={() => setActiveIdx(idx)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#f6f6f6]"
              >
                <img
                  src={item.imageUrl}
                  alt={item.caption}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#040404] opacity-0 shadow transition group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>
              </button>
              <div className="flex items-center justify-between gap-3 p-4">
                <p className="line-clamp-2 text-xs font-medium text-[#040404]">
                  {item.caption}
                </p>
                <Link
                  href={item.linkUrl || "/shop"}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[var(--primary-color)] hover:underline"
                >
                  Shop
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {current && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            onClick={() => setActiveIdx(null)}
          />
          <div className="relative z-10 w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#040404] shadow hover:bg-[var(--primary-color)] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative flex max-h-[70vh] items-center justify-center bg-[#111111]">
              <img
                src={current.imageUrl}
                alt={current.caption}
                className="max-h-[70vh] w-full object-contain"
              />
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIdx(
                        (prev) =>
                          ((prev ?? 0) - 1 + items.length) % items.length
                      )
                    }
                    className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#040404] shadow hover:bg-[var(--primary-color)] hover:text-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveIdx((prev) => ((prev ?? 0) + 1) % items.length)
                    }
                    className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#040404] shadow hover:bg-[var(--primary-color)] hover:text-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
              <div>
                <p className="text-sm font-bold text-[#040404]">
                  {current.caption}
                </p>
                <p className="text-xs text-[#686666]">
                  Look {(activeIdx ?? 0) + 1} of {items.length}
                </p>
              </div>
              <Link
                href={current.linkUrl || "/shop"}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-color)] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Explore Piece
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
