"use client";

import { useState } from "react";
import { Clock, ExternalLink, MapPin, Navigation, Phone } from "lucide-react";

interface LocationRow {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
  imageUrl: string;
  mapQuery: string;
}

const PIN_POSITIONS: Record<string, { x: number; y: number; coords: string }> = {
  "Banani Flagship Studio": { x: 51, y: 48, coords: "23.7937° N, 90.4066° E" },
  "Dhanmondi Concept Corner": { x: 46, y: 55, coords: "23.7465° N, 90.3760° E" },
  "Chattogram Nasirabad Gallery": { x: 74, y: 74, coords: "22.3620° N, 91.8215° E" },
  "Sylhet Zindabazar Lounge": { x: 76, y: 27, coords: "24.8949° N, 91.8687° E" },
};

export function StoreLocatorClient({
  locations,
}: {
  locations: LocationRow[];
}) {
  const [selected, setSelected] = useState<LocationRow | null>(
    locations[0] ?? null
  );

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {locations.map((loc) => {
          const active = selected?.id === loc.id;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => setSelected(loc)}
              className={`group flex flex-col overflow-hidden rounded-xl border text-left transition sm:flex-row ${
                active
                  ? "border-[var(--primary-color)] bg-[#f8f8f8] shadow-sm"
                  : "border-[#ececec] bg-white hover:border-[#040404]"
              }`}
            >
              <div className="h-44 w-full shrink-0 overflow-hidden bg-[#f3eee7] sm:h-auto sm:w-44">
                <img
                  src={loc.imageUrl}
                  alt={loc.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--primary-color)]">
                    {loc.city}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-[#040404]">
                    {loc.name}
                  </h3>
                  <div className="mt-3 space-y-1.5 text-xs text-[#686666]">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary-color)]" />
                      <span>{loc.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--primary-color)]" />
                      <span>{loc.phone}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--primary-color)]" />
                      <span>{loc.hours}</span>
                    </p>
                  </div>
                </div>
                <span className="mt-4 inline-block text-xs font-semibold text-[#040404] underline underline-offset-4">
                  {active ? "Selected on Showroom Map ↓" : "Focus on Map"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="overflow-hidden rounded-xl border border-[#ececec] bg-[#f8f8f8] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase text-[var(--primary-color)]">
                Interactive Showroom Map
              </p>
              <h4 className="text-base font-bold text-[#040404]">
                {selected.name} — {selected.address}, {selected.city}
              </h4>
            </div>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                selected.mapQuery
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#040404] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--primary-color)]"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>Get Directions</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Interactive Architectural Showroom Map */}
          <div className="relative h-80 w-full overflow-hidden rounded-lg border border-[#e5e5e5] bg-[#f4f1ec]">
            {/* Minimal Cartographic Grid SVG */}
            <svg
              viewBox="0 0 1000 400"
              className="h-full w-full"
              preserveAspectRatio="xMidYMid slice"
            >
              <rect width="1000" height="400" fill="#f3efe8" />
              {/* Subtle river & road geometry */}
              <path
                d="M0,120 Q280,150 480,220 T1000,310"
                fill="none"
                stroke="#e2ddd3"
                strokeWidth="22"
              />
              <path
                d="M180,0 Q340,190 480,220 T690,400"
                fill="none"
                stroke="#e7e2d9"
                strokeWidth="12"
              />
              <path
                d="M0,260 L1000,140"
                stroke="#ffffff"
                strokeWidth="6"
                opacity="0.85"
              />
              <path
                d="M460,0 L540,400"
                stroke="#ffffff"
                strokeWidth="7"
                opacity="0.85"
              />
              <path
                d="M720,0 L780,400"
                stroke="#ffffff"
                strokeWidth="4"
                opacity="0.7"
              />
              <circle cx="480" cy="210" r="95" fill="none" stroke="#e4dfd6" strokeWidth="2" />
              <circle cx="480" cy="210" r="175" fill="none" stroke="#e4dfd6" strokeWidth="1.5" strokeDasharray="6 6" />
            </svg>

            {/* Interactive Branch Pins */}
            {locations.map((loc, i) => {
              const pos = PIN_POSITIONS[loc.name] ?? {
                x: 24 + ((i * 19) % 60),
                y: 30 + ((i * 23) % 50),
                coords: loc.city,
              };
              const isSelected = selected.id === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelected(loc)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                >
                  <div
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md transition ${
                      isSelected
                        ? "scale-110 bg-[var(--primary-color)] text-white ring-4 ring-[var(--primary-color)]/20"
                        : "bg-white text-[#040404] hover:bg-[#040404] hover:text-white"
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="whitespace-nowrap">{loc.name}</span>
                  </div>
                </button>
              );
            })}

            {/* Bottom-Left Selected Card Overlay */}
            <div className="absolute bottom-3 left-3 hidden rounded-lg border border-[#e7e7e7] bg-white/95 px-4 py-2.5 text-xs shadow-sm backdrop-blur sm:block">
              <p className="font-bold text-[#040404]">{selected.name}</p>
              <p className="text-[#686666]">
                {PIN_POSITIONS[selected.name]?.coords ?? selected.city} ·{" "}
                {selected.hours}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
