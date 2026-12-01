"use client";

import { useState } from "react";
import {
  Bell,
  Code2,
  Globe,
  Palette,
  RotateCcw,
  Save,
  Settings,
  ShoppingBag,
  Upload,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  DEFAULT_THEME_OPTIONS,
  type StoreSettingDTO,
  type ThemeOptionsDTO,
} from "@/lib/types";

type ThemeSection =
  | "general"
  | "styles"
  | "ecommerce"
  | "popups"
  | "social"
  | "code";

const ACCENT_PRESETS = [
  { label: "Habbito Olive", hex: "#576335" },
  { label: "Obsidian Charcoal", hex: "#181a15" },
  { label: "Ninico Crimson", hex: "#d51243" },
  { label: "Walnut Gold", hex: "#b45309" },
  { label: "Studio Navy", hex: "#1d4ed8" },
];

export function AdminThemeSettingsTab({
  storeForm,
  setStoreForm,
  onSaved,
}: {
  storeForm: StoreSettingDTO;
  setStoreForm: React.Dispatch<React.SetStateAction<StoreSettingDTO>>;
  onSaved: () => void;
}) {
  const { notify } = useStore();
  const [section, setSection] = useState<ThemeSection>("general");
  const [saving, setSaving] = useState(false);

  const to: ThemeOptionsDTO = {
    ...DEFAULT_THEME_OPTIONS,
    ...(storeForm.themeOptions || {}),
  };

  function updateThemeOpt<K extends keyof ThemeOptionsDTO>(
    key: K,
    val: ThemeOptionsDTO[K]
  ) {
    setStoreForm((prev) => ({
      ...prev,
      themeOptions: {
        ...DEFAULT_THEME_OPTIONS,
        ...(prev.themeOptions || {}),
        [key]: val,
      },
    }));
  }

  function applyFooterPreset(theme: "light" | "dark") {
    setStoreForm((prev) => ({
      ...prev,
      footerTheme: theme,
      themeOptions: {
        ...DEFAULT_THEME_OPTIONS,
        ...(prev.themeOptions || {}),
        ...(theme === "dark"
          ? {
              footerBgColor: "#040404",
              footerTextColor: "#ffffff",
              footerMutedColor: "#a3a3a3",
              footerBorderColor: "#282828",
              footerBottomBgColor: "#111111",
            }
          : {
              footerBgColor: "#f8f8f8",
              footerTextColor: "#040404",
              footerMutedColor: "#686666",
              footerBorderColor: "#e0e0e0",
              footerBottomBgColor: "#ededed",
            }),
      },
    }));
  }

  async function uploadAsset(
    e: React.ChangeEvent<HTMLInputElement>,
    target: "logoUrl" | "faviconUrl" | "breadcrumbBgImage"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      updateThemeOpt(target, data.url);
      notify("Image uploaded!");
    } else {
      notify(data.error || "Upload failed.", "error");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: storeForm.brandName,
          brandTagline: storeForm.brandTagline,
          announcementText: storeForm.announcementText,
          announcementLinkText: storeForm.announcementLinkText,
          announcementLinkUrl: storeForm.announcementLinkUrl,
          primaryColor: storeForm.primaryColor,
          hotline: storeForm.hotline,
          email: storeForm.email,
          address: storeForm.address,
          footerAbout: storeForm.footerAbout,
          copyrightText: storeForm.copyrightText,
          defaultCurrency: storeForm.defaultCurrency,
          usdToBdtRate: Number(storeForm.usdToBdtRate),
          freeShippingThreshold: Number(storeForm.freeShippingThreshold),
          shippingFeeUsd: Number(storeForm.shippingFeeUsd),
          taxRatePercent: Number(storeForm.taxRatePercent || 0),
          enableReturns: storeForm.enableReturns,
          socialHandle: storeForm.socialHandle,
          socialLinks: storeForm.socialLinks || {},
          headerStyle: storeForm.headerStyle,
          footerTheme: storeForm.footerTheme,
          gaMeasurementId: storeForm.gaMeasurementId || null,
          enableCookieBanner: storeForm.enableCookieBanner,
          enableSalePopup: storeForm.enableSalePopup,
          enableNewsletterPopup: storeForm.enableNewsletterPopup,
          themeOptions: to,
          customCss: storeForm.customCss || "",
        }),
      });
      if (res.ok) {
        notify("Theme & store settings saved! Refresh storefront to apply SSR SEO.");
        onSaved();
      } else {
        const d = await res.json().catch(() => null);
        notify(d?.error || "Please verify settings fields.", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  function resetThemeStyles() {
    if (!confirm("Reset visual Theme Options (colors, grids, layout) to defaults?")) {
      return;
    }
    setStoreForm((prev) => ({
      ...prev,
      primaryColor: "#d51243",
      headerStyle: "collapsed",
      footerTheme: "light",
      themeOptions: { ...DEFAULT_THEME_OPTIONS },
      customCss: "",
    }));
    notify("Theme options reset in form — click Save to persist.");
  }

  const tabs: {
    key: ThemeSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: "general", label: "General & Identity", icon: Settings },
    { key: "styles", label: "Styles, Header & Footer", icon: Palette },
    { key: "ecommerce", label: "Shop & Storefront", icon: ShoppingBag },
    { key: "popups", label: "Popups & Cookies", icon: Bell },
    { key: "social", label: "Social & SEO", icon: Globe },
    { key: "code", label: "Tracking & Custom CSS", icon: Code2 },
  ];

  return (
    <form onSubmit={handleSave} className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#040404]">
            Theme Options &amp; Store Settings
          </h1>
          <p className="text-sm text-[#686666]">
            Full control over branding, colors, header/footer layout, catalog grid,
            popups, SEO metadata, social URLs, and custom CSS.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetThemeStyles}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#d9d9d9] bg-white px-4 py-2 text-xs font-semibold text-[#040404] hover:border-[#040404]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Theme Defaults
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary-color)] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Theme Settings"}
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#ececec] bg-white p-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = section === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSection(item.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[var(--primary-color)] text-white"
                  : "text-[#040404] hover:bg-[#f6f6f6]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Section Card */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6 sm:p-8">
        {section === "general" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Brand Name</label>
              <input
                type="text"
                required
                value={storeForm.brandName}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, brandName: e.target.value })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Tagline</label>
              <input
                type="text"
                required
                value={storeForm.brandTagline}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, brandTagline: e.target.value })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Custom Logo URL (Leave blank for text wordmark)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={to.logoUrl}
                  onChange={(e) => updateThemeOpt("logoUrl", e.target.value)}
                  placeholder="/uploads/logo.png"
                  className="h-11 flex-1 rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
                <label className="flex h-11 cursor-pointer items-center gap-1.5 rounded-md border border-[#e0e0e0] px-3 text-xs font-semibold hover:bg-[#f8f8f8]">
                  <Upload className="h-3.5 w-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadAsset(e, "logoUrl")}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Logo Height (px)
                </label>
                <input
                  type="number"
                  min={20}
                  max={120}
                  value={to.logoHeightPx}
                  onChange={(e) =>
                    updateThemeOpt("logoHeightPx", Number(e.target.value || 36))
                  }
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Favicon URL
                </label>
                <input
                  type="text"
                  value={to.faviconUrl}
                  onChange={(e) => updateThemeOpt("faviconUrl", e.target.value)}
                  placeholder="/favicon.ico"
                  className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                required
                value={storeForm.announcementText}
                onChange={(e) =>
                  setStoreForm({
                    ...storeForm,
                    announcementText: e.target.value,
                  })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Rotating Extra Announcement Messages (1 per line, optional)
              </label>
              <textarea
                rows={2}
                value={(to.announcementsList || []).join("\n")}
                onChange={(e) =>
                  updateThemeOpt(
                    "announcementsList",
                    e.target.value
                      .split("\n")
                      .map((l) => l.trim())
                      .filter(Boolean)
                  )
                }
                placeholder={"Free delivery across Dhaka above $100\nUse code WELCOME10 for 10% off your first order"}
                className="w-full rounded-md border border-[#e0e0e0] p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Announcement Link Label
              </label>
              <input
                type="text"
                required
                value={storeForm.announcementLinkText}
                onChange={(e) =>
                  setStoreForm({
                    ...storeForm,
                    announcementLinkText: e.target.value,
                  })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Announcement Link URL
              </label>
              <input
                type="text"
                required
                value={storeForm.announcementLinkUrl}
                onChange={(e) =>
                  setStoreForm({
                    ...storeForm,
                    announcementLinkUrl: e.target.value,
                  })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Hotline Number
              </label>
              <input
                type="text"
                required
                value={storeForm.hotline}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, hotline: e.target.value })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Support Email
              </label>
              <input
                type="email"
                required
                value={storeForm.email}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, email: e.target.value })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Store Address
              </label>
              <input
                type="text"
                required
                value={storeForm.address}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, address: e.target.value })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Footer Brand About Text
              </label>
              <textarea
                rows={2}
                required
                value={storeForm.footerAbout}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, footerAbout: e.target.value })
                }
                className="w-full rounded-md border border-[#e0e0e0] p-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Footer Copyright Text
              </label>
              <input
                type="text"
                required
                value={storeForm.copyrightText}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, copyrightText: e.target.value })
                }
                className="h-11 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
          </div>
        )}

        {section === "styles" && (
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-xs font-semibold">
                Primary Brand Accent Color &amp; Quick Presets
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="color"
                  value={storeForm.primaryColor}
                  onChange={(e) => {
                    const hex = e.target.value;
                    setStoreForm({ ...storeForm, primaryColor: hex });
                    updateThemeOpt("headerMenuHoverColor", hex);
                  }}
                  className="h-11 w-14 cursor-pointer rounded border border-[#e0e0e0]"
                />
                {ACCENT_PRESETS.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    onClick={() => {
                      setStoreForm({ ...storeForm, primaryColor: p.hex });
                      updateThemeOpt("headerMenuHoverColor", p.hex);
                    }}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      storeForm.primaryColor.toLowerCase() === p.hex
                        ? "border-[#040404] bg-[#f8f8f8]"
                        : "border-[#e5e5e5]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: p.hex }}
                    />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[#ececec] pt-5 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Homepage Niche Preset
                </label>
                <select
                  value={to.homePreset || "wooden"}
                  onChange={(e) =>
                    updateThemeOpt(
                      "homePreset",
                      e.target.value as ThemeOptionsDTO["homePreset"]
                    )
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-xs font-semibold"
                >
                  <option value="wooden">Wooden Craft (Default)</option>
                  <option value="fashion">Fashion Boutique</option>
                  <option value="furniture">Furniture Studio</option>
                  <option value="cosmetics">Cosmetics / Soft Rose</option>
                  <option value="grocery">Organic &amp; Pantry</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Header Layout Style
                </label>
                <select
                  value={storeForm.headerStyle}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      headerStyle: e.target.value as
                        | "collapsed"
                        | "default"
                        | "centered-logo",
                    })
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-xs font-semibold"
                >
                  <option value="collapsed">Collapsed (Categories Sidebar)</option>
                  <option value="centered-logo">Centered Brand Logo</option>
                  <option value="default">Minimal Classic</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Header Background Color
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={to.headerBgColor}
                    onChange={(e) =>
                      updateThemeOpt("headerBgColor", e.target.value)
                    }
                    className="h-10 w-12 rounded border border-[#e0e0e0]"
                  />
                  <input
                    type="text"
                    value={to.headerBgColor}
                    onChange={(e) =>
                      updateThemeOpt("headerBgColor", e.target.value)
                    }
                    className="h-10 flex-1 rounded border border-[#e0e0e0] px-2.5 text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Header Text &amp; Hover Color
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={to.headerTextColor}
                    onChange={(e) =>
                      updateThemeOpt("headerTextColor", e.target.value)
                    }
                    className="h-10 w-12 rounded border border-[#e0e0e0]"
                    title="Header Text"
                  />
                  <input
                    type="color"
                    value={to.headerMenuHoverColor}
                    onChange={(e) =>
                      updateThemeOpt("headerMenuHoverColor", e.target.value)
                    }
                    className="h-10 w-12 rounded border border-[#e0e0e0]"
                    title="Menu Hover"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-semibold">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.stickyHeader}
                  onChange={(e) => updateThemeOpt("stickyHeader", e.target.checked)}
                />
                Sticky Header on Scroll
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.collapsingHomeCategories}
                  onChange={(e) =>
                    updateThemeOpt("collapsingHomeCategories", e.target.checked)
                  }
                />
                Collapse Categories Sidebar on Homepage
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.bottomMobileMenu}
                  onChange={(e) =>
                    updateThemeOpt("bottomMobileMenu", e.target.checked)
                  }
                />
                Show Mobile Bottom Bar
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.bottomMobileMenuShowLabel}
                  onChange={(e) =>
                    updateThemeOpt("bottomMobileMenuShowLabel", e.target.checked)
                  }
                />
                Show Labels on Mobile Bottom Bar
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.preloaderEnabled}
                  onChange={(e) =>
                    updateThemeOpt("preloaderEnabled", e.target.checked)
                  }
                />
                Show Branded Page Preloader
              </label>
            </div>

            <div className="space-y-4 border-t border-[#ececec] pt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#576335]">
                Exclusive Homepage Hero — Studio Garment Rack
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Homepage Hero Mode
                  </label>
                  <select
                    value={to.heroMode || "hanger-rack"}
                    onChange={(e) =>
                      updateThemeOpt(
                        "heroMode",
                        e.target.value as "hanger-rack" | "classic-slider"
                      )
                    }
                    className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-xs font-semibold"
                  >
                    <option value="hanger-rack">
                      Interactive Studio Hanger Rack (New Arrivals)
                    </option>
                    <option value="classic-slider">
                      Classic Banner Slider + Promo Cards
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Default Studio Lighting
                  </label>
                  <select
                    value={to.heroStudioTheme || "stone-light"}
                    onChange={(e) =>
                      updateThemeOpt(
                        "heroStudioTheme",
                        e.target.value as "stone-light" | "obsidian-dark"
                      )
                    }
                    className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-xs font-semibold"
                  >
                    <option value="stone-light">
                      Warm Stone &amp; Olive Studio (Light)
                    </option>
                    <option value="obsidian-dark">
                      Obsidian Night Studio (Dark)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Hero Rack Badge Title
                  </label>
                  <input
                    type="text"
                    value={to.heroRackTitle || "NEW ARRIVALS // STUDIO RACK"}
                    onChange={(e) =>
                      updateThemeOpt("heroRackTitle", e.target.value)
                    }
                    className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-xs font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-[#ececec] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#040404]">
                  Footer Palette ({storeForm.footerTheme})
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => applyFooterPreset("light")}
                    className={`rounded border px-3 py-1 text-xs font-semibold ${
                      storeForm.footerTheme === "light"
                        ? "border-[#040404] bg-[#040404] text-white"
                        : "border-[#e0e0e0]"
                    }`}
                  >
                    Warm Light Preset
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFooterPreset("dark")}
                    className={`rounded border px-3 py-1 text-xs font-semibold ${
                      storeForm.footerTheme === "dark"
                        ? "border-[#040404] bg-[#040404] text-white"
                        : "border-[#e0e0e0]"
                    }`}
                  >
                    Editorial Dark Preset
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { key: "footerBgColor" as const, label: "Footer BG" },
                  { key: "footerTextColor" as const, label: "Text Color" },
                  { key: "footerMutedColor" as const, label: "Muted Text" },
                  { key: "footerBorderColor" as const, label: "Border" },
                  { key: "footerBottomBgColor" as const, label: "Bottom Bar" },
                ].map((item) => (
                  <div key={item.key}>
                    <label className="mb-1 block text-[11px] font-semibold">
                      {item.label}
                    </label>
                    <input
                      type="color"
                      value={to[item.key]}
                      onChange={(e) => updateThemeOpt(item.key, e.target.value)}
                      className="h-9 w-full rounded border border-[#e0e0e0]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[#ececec] pt-5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Breadcrumb Section Color
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={to.breadcrumbBgColor}
                    onChange={(e) =>
                      updateThemeOpt("breadcrumbBgColor", e.target.value)
                    }
                    className="h-10 w-12 rounded border border-[#e0e0e0]"
                  />
                  <input
                    type="text"
                    value={to.breadcrumbBgColor}
                    onChange={(e) =>
                      updateThemeOpt("breadcrumbBgColor", e.target.value)
                    }
                    className="h-10 flex-1 rounded border border-[#e0e0e0] px-2.5 text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Breadcrumb Background Image URL (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={to.breadcrumbBgImage}
                    onChange={(e) =>
                      updateThemeOpt("breadcrumbBgImage", e.target.value)
                    }
                    placeholder="/images/banners/banner-1.jpg"
                    className="h-10 flex-1 rounded border border-[#e0e0e0] px-2.5 text-xs"
                  />
                  <label className="flex h-10 cursor-pointer items-center gap-1 rounded border border-[#e0e0e0] px-3 text-xs font-semibold hover:bg-[#f8f8f8]">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => uploadAsset(e, "breadcrumbBgImage")}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {section === "ecommerce" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Default Shop List Layout
                </label>
                <select
                  value={to.defaultProductLayout}
                  onChange={(e) =>
                    updateThemeOpt(
                      "defaultProductLayout",
                      e.target.value as "grid" | "list"
                    )
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                >
                  <option value="grid">Grid View</option>
                  <option value="list">List View</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Shop Filter Sidebar Position
                </label>
                <select
                  value={to.shopSidebarLayout}
                  onChange={(e) =>
                    updateThemeOpt(
                      "shopSidebarLayout",
                      e.target.value as "left" | "right"
                    )
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                >
                  <option value="left">Left Sidebar</option>
                  <option value="right">Right Sidebar</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Products Per Row (Desktop)
                </label>
                <select
                  value={to.productsPerRow}
                  onChange={(e) =>
                    updateThemeOpt(
                      "productsPerRow",
                      Number(e.target.value) as 3 | 4 | 5
                    )
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                >
                  <option value={3}>3 Columns</option>
                  <option value={4}>4 Columns</option>
                  <option value={5}>5 Columns (Ninico Default)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Products Per Page
                </label>
                <select
                  value={to.productsPerPage}
                  onChange={(e) =>
                    updateThemeOpt("productsPerPage", Number(e.target.value))
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                >
                  {[12, 15, 20, 30].map((n) => (
                    <option key={n} value={n}>
                      {n} items
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Product Detail Gallery Style
                </label>
                <select
                  value={to.productGalleryStyle}
                  onChange={(e) =>
                    updateThemeOpt(
                      "productGalleryStyle",
                      e.target.value as "vertical" | "horizontal"
                    )
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                >
                  <option value="vertical">Vertical Left Thumbnails</option>
                  <option value="horizontal">Horizontal Bottom Thumbnails</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Header Categories Limit
                </label>
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={to.headerCategoriesLimit}
                  onChange={(e) =>
                    updateThemeOpt(
                      "headerCategoriesLimit",
                      Number(e.target.value || 10)
                    )
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 border-t border-[#ececec] pt-4 text-xs font-semibold">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.enableQuickView}
                  onChange={(e) =>
                    updateThemeOpt("enableQuickView", e.target.checked)
                  }
                />
                Enable Quick View Button
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.enableWishlist}
                  onChange={(e) =>
                    updateThemeOpt("enableWishlist", e.target.checked)
                  }
                />
                Enable Wishlist Buttons
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.enableCompare}
                  onChange={(e) =>
                    updateThemeOpt("enableCompare", e.target.checked)
                  }
                />
                Enable Compare Buttons
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={storeForm.enableReturns}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      enableReturns: e.target.checked,
                    })
                  }
                />
                Enable Customer Order Returns
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.sslcommerzEnabled}
                  onChange={(e) =>
                    updateThemeOpt("sslcommerzEnabled", e.target.checked)
                  }
                />
                SSLCommerz / Instant Local Sandbox
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={to.stripeEnabled}
                  onChange={(e) =>
                    updateThemeOpt("stripeEnabled", e.target.checked)
                  }
                />
                Stripe Card Instant Sandbox
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[#ececec] pt-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Store Currency
                </label>
                <div className="flex h-10 items-center rounded-md border border-[#e0e0e0] bg-[#f8f8f8] px-3 text-sm font-semibold text-[#040404]">
                  Bangladeshi Taka (BDT ৳ Only)
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Tax / VAT Rate (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={50}
                  value={storeForm.taxRatePercent}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      taxRatePercent: Number(e.target.value || 0),
                    })
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Free Shipping Threshold (৳ BDT)
                </label>
                <input
                  type="number"
                  required
                  value={storeForm.freeShippingThreshold}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      freeShippingThreshold: Number(e.target.value || 2000),
                    })
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Fallback Shipping Fee (৳ BDT)
                </label>
                <input
                  type="number"
                  step="10"
                  required
                  value={storeForm.shippingFeeUsd}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      shippingFeeUsd: Number(e.target.value || 120),
                    })
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Cart Drawer Footer Note
                </label>
                <input
                  type="text"
                  value={to.cartFooterNote}
                  onChange={(e) =>
                    updateThemeOpt("cartFooterNote", e.target.value)
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Bulk Discount Min Qty (0 = off)
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={to.bulkDiscountMinQty ?? 3}
                  onChange={(e) =>
                    updateThemeOpt("bulkDiscountMinQty", Number(e.target.value || 0))
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Bulk Tier Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={to.bulkDiscountPercent ?? 5}
                  onChange={(e) =>
                    updateThemeOpt("bulkDiscountPercent", Number(e.target.value || 0))
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {section === "popups" && (
          <div className="space-y-6">
            <div className="space-y-3 rounded-lg border border-[#ececec] bg-[#fafafa] p-4">
              <label className="flex items-center gap-2 text-xs font-bold text-[#040404]">
                <input
                  type="checkbox"
                  checked={storeForm.enableNewsletterPopup}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      enableNewsletterPopup: e.target.checked,
                    })
                  }
                />
                Enable Newsletter Welcome Popup
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={to.newsletterSubtitle}
                  onChange={(e) =>
                    updateThemeOpt("newsletterSubtitle", e.target.value)
                  }
                  placeholder="Badge Subtitle"
                  className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={to.newsletterTitle}
                  onChange={(e) =>
                    updateThemeOpt("newsletterTitle", e.target.value)
                  }
                  placeholder="Popup Heading"
                  className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={to.newsletterDesc}
                  onChange={(e) =>
                    updateThemeOpt("newsletterDesc", e.target.value)
                  }
                  placeholder="Popup Description"
                  className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs sm:col-span-2"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#ececec] bg-[#fafafa] p-4">
              <label className="flex items-center gap-2 text-xs font-bold text-[#040404]">
                <input
                  type="checkbox"
                  checked={storeForm.enableSalePopup}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      enableSalePopup: e.target.checked,
                    })
                  }
                />
                Enable Live Sale Notification Popup
              </label>
            </div>

            <div className="space-y-3 rounded-lg border border-[#ececec] bg-[#fafafa] p-4">
              <label className="flex items-center gap-2 text-xs font-bold text-[#040404]">
                <input
                  type="checkbox"
                  checked={storeForm.enableCookieBanner}
                  onChange={(e) =>
                    setStoreForm({
                      ...storeForm,
                      enableCookieBanner: e.target.checked,
                    })
                  }
                />
                Enable Cookie Consent Banner
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={to.cookieMessage}
                  onChange={(e) => updateThemeOpt("cookieMessage", e.target.value)}
                  placeholder="Cookie consent notice..."
                  className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs sm:col-span-2"
                />
                <input
                  type="text"
                  value={to.cookieButtonText}
                  onChange={(e) =>
                    updateThemeOpt("cookieButtonText", e.target.value)
                  }
                  placeholder="Button Label (Allow Cookies)"
                  className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {section === "social" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Instagram / Brand Handle
                </label>
                <input
                  type="text"
                  required
                  value={storeForm.socialHandle}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, socialHandle: e.target.value })
                  }
                  className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                />
              </div>
              {["facebook", "instagram", "youtube", "twitter", "tiktok"].map(
                (platform) => (
                  <div key={platform}>
                    <label className="mb-1 block text-xs font-semibold capitalize">
                      {platform} URL
                    </label>
                    <input
                      type="url"
                      value={storeForm.socialLinks?.[platform] || ""}
                      onChange={(e) =>
                        setStoreForm({
                          ...storeForm,
                          socialLinks: {
                            ...(storeForm.socialLinks || {}),
                            [platform]: e.target.value,
                          },
                        })
                      }
                      placeholder={`https://${platform}.com/habbitoclothing`}
                      className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                    />
                  </div>
                )
              )}
            </div>

            <div className="space-y-3 border-t border-[#ececec] pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#040404]">
                Search Engine Optimization (Metadata &amp; Robots)
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Custom SEO Page Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={to.seoTitle}
                    onChange={(e) => updateThemeOpt("seoTitle", e.target.value)}
                    placeholder="Defaults to Brand Name — Tagline"
                    className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    SEO Keywords (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={to.seoKeywords}
                    onChange={(e) =>
                      updateThemeOpt("seoKeywords", e.target.value)
                    }
                    placeholder="minimal decor, lifestyle, artisan craft"
                    className="h-10 w-full rounded-md border border-[#e0e0e0] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">
                    SEO Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={to.seoDescription}
                    onChange={(e) =>
                      updateThemeOpt("seoDescription", e.target.value)
                    }
                    placeholder="Defaults to Footer Brand About Text"
                    className="w-full rounded-md border border-[#e0e0e0] p-3 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={to.seoIndex}
                    onChange={(e) => updateThemeOpt("seoIndex", e.target.checked)}
                  />
                  Allow search engines to index this storefront (`index, follow`)
                </label>
              </div>
            </div>
          </div>
        )}

        {section === "code" && (
          <div className="space-y-5">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Google Analytics 4 Measurement ID
              </label>
              <input
                type="text"
                value={storeForm.gaMeasurementId || ""}
                onChange={(e) =>
                  setStoreForm({
                    ...storeForm,
                    gaMeasurementId: e.target.value || null,
                  })
                }
                placeholder="G-XXXXXXXXXX"
                className="h-11 w-full max-w-sm rounded-md border border-[#e0e0e0] px-3 text-sm"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold">
                  Custom Storefront CSS (Injected Globally)
                </label>
                {storeForm.customCss && (
                  <button
                    type="button"
                    onClick={() => setStoreForm({ ...storeForm, customCss: "" })}
                    className="text-[11px] font-semibold text-red-600 hover:underline"
                  >
                    Clear CSS
                  </button>
                )}
              </div>
              <textarea
                rows={8}
                value={storeForm.customCss || ""}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, customCss: e.target.value })
                }
                placeholder={`:root {\n  /* Example CSS override */\n}\n.velora-container {\n  /* Custom spacing */\n}`}
                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-3 font-mono text-xs"
              />
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
