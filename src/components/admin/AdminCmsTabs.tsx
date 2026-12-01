"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText, Image as ImageIcon, MessageSquareQuote, Plus, Trash2, Upload } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface HeroSlideRow {
  id: string;
  subtitle: string;
  title: string;
  highlightWord: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

interface PromoBannerRow {
  id: string;
  tag: string;
  title: string;
  ctaUrl: string;
  imageUrl: string;
  placement: string;
  sortOrder: number;
  isActive: boolean;
}

interface BlogPostRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  isPublished: boolean;
  createdAt: string;
}

interface TestimonialRow {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  rating: number;
  isActive: boolean;
}

export function AdminBannersTab() {
  const { notify } = useStore();
  const [slides, setSlides] = useState<HeroSlideRow[]>([]);
  const [banners, setBanners] = useState<PromoBannerRow[]>([]);

  const [slideForm, setSlideForm] = useState({
    subtitle: "New Season",
    title: "Minimal Home Essentials",
    highlightWord: "Minimal",
    ctaText: "Shop Now",
    ctaUrl: "/shop",
    imageUrl: "/images/hero/hero-1.svg",
  });

  const [bannerForm, setBannerForm] = useState({
    tag: "Featured",
    title: "Handcrafted Oak Decor",
    ctaUrl: "/shop?category=wooden-crafts",
    imageUrl: "/images/banners/promo-1.svg",
  });

  const load = useCallback(async () => {
    const [sRes, bRes] = await Promise.all([
      fetch("/api/admin/slides").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/banners").then((r) => (r.ok ? r.json() : null)),
    ]);
    if (sRes?.slides) setSlides(sRes.slides);
    if (bRes?.banners) setBanners(bRes.banners);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function uploadToField(
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (url: string) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = await res.json();
    if (res.ok && d.url) {
      cb(d.url);
      notify("Image uploaded!");
    } else {
      notify(d.error || "Upload failed.", "error");
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
      {/* Hero Sliders */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[var(--primary-color)]" />
          <h2 className="text-lg font-bold">Hero Slider Manager</h2>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/slides", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...slideForm,
                sortOrder: slides.length + 1,
                isActive: true,
              }),
            });
            if (res.ok) {
              notify("Hero slide added!");
              load();
            } else {
              notify("Failed to add slide.", "error");
            }
          }}
          className="mb-6 space-y-3 rounded-lg bg-[#f8f8f8] p-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={slideForm.subtitle}
              onChange={(e) =>
                setSlideForm({ ...slideForm, subtitle: e.target.value })
              }
              placeholder="Subtitle (e.g. Accessories)"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <input
              type="text"
              value={slideForm.highlightWord}
              onChange={(e) =>
                setSlideForm({ ...slideForm, highlightWord: e.target.value })
              }
              placeholder="Highlight word (in crimson)"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
          </div>
          <input
            type="text"
            required
            value={slideForm.title}
            onChange={(e) =>
              setSlideForm({ ...slideForm, title: e.target.value })
            }
            placeholder="Main Hero Headline"
            className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={slideForm.ctaText}
              onChange={(e) =>
                setSlideForm({ ...slideForm, ctaText: e.target.value })
              }
              placeholder="Button text"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <input
              type="text"
              required
              value={slideForm.ctaUrl}
              onChange={(e) =>
                setSlideForm({ ...slideForm, ctaUrl: e.target.value })
              }
              placeholder="Link (/shop)"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              value={slideForm.imageUrl}
              onChange={(e) =>
                setSlideForm({ ...slideForm, imageUrl: e.target.value })
              }
              className="h-10 flex-1 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded border border-[#e0e0e0] bg-white px-3 text-xs font-semibold">
              <Upload className="h-3.5 w-3.5" />
              Upload
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  uploadToField(e, (url) =>
                    setSlideForm((p) => ({ ...p, imageUrl: url }))
                  )
                }
                className="hidden"
              />
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded bg-[var(--primary-color)] px-4 py-2 text-xs font-semibold uppercase text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Hero Slide
          </button>
        </form>

        <div className="space-y-3">
          {slides.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#ececec] p-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={s.imageUrl}
                  alt={s.title}
                  className="h-12 w-20 rounded bg-[#f5f2ed] object-cover"
                />
                <div>
                  <p className="text-xs font-semibold text-[var(--primary-color)]">
                    {s.subtitle}
                  </p>
                  <p className="text-sm font-bold text-[#040404]">{s.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/slides", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: s.id, isActive: !s.isActive }),
                    });
                    load();
                  }}
                  className={`rounded px-2.5 py-1 text-xs font-semibold ${
                    s.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  {s.isActive ? "Active" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/slides?id=${s.id}`, {
                      method: "DELETE",
                    });
                    notify("Slide deleted.", "info");
                    load();
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promo Banners */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[var(--primary-color)]" />
          <h2 className="text-lg font-bold">Promo Banners (Hero Right)</h2>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/banners", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...bannerForm,
                placement: "HERO_SIDE",
                sortOrder: banners.length + 1,
                isActive: true,
              }),
            });
            if (res.ok) {
              notify("Promo banner added!");
              load();
            } else {
              notify("Failed to add banner.", "error");
            }
          }}
          className="mb-6 space-y-3 rounded-lg bg-[#f8f8f8] p-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={bannerForm.tag}
              onChange={(e) =>
                setBannerForm({ ...bannerForm, tag: e.target.value })
              }
              placeholder="Tag (e.g. Popular)"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <input
              type="text"
              required
              value={bannerForm.ctaUrl}
              onChange={(e) =>
                setBannerForm({ ...bannerForm, ctaUrl: e.target.value })
              }
              placeholder="Link (/shop)"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
          </div>
          <input
            type="text"
            required
            value={bannerForm.title}
            onChange={(e) =>
              setBannerForm({ ...bannerForm, title: e.target.value })
            }
            placeholder="Banner Headline"
            className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              value={bannerForm.imageUrl}
              onChange={(e) =>
                setBannerForm({ ...bannerForm, imageUrl: e.target.value })
              }
              className="h-10 flex-1 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded border border-[#e0e0e0] bg-white px-3 text-xs font-semibold">
              <Upload className="h-3.5 w-3.5" />
              Upload
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  uploadToField(e, (url) =>
                    setBannerForm((p) => ({ ...p, imageUrl: url }))
                  )
                }
                className="hidden"
              />
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded bg-[#040404] px-4 py-2 text-xs font-semibold uppercase text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Promo Banner
          </button>
        </form>

        <div className="space-y-3">
          {banners.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#ececec] p-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={b.imageUrl}
                  alt={b.title}
                  className="h-12 w-20 rounded bg-[#f5f2ed] object-cover"
                />
                <div>
                  <p className="text-xs font-semibold text-[var(--primary-color)]">
                    {b.tag}
                  </p>
                  <p className="text-sm font-bold text-[#040404]">{b.title}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/banners", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: b.id, isActive: !b.isActive }),
                    });
                    load();
                  }}
                  className={`rounded px-2.5 py-1 text-xs font-semibold ${
                    b.isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  {b.isActive ? "Active" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/banners?id=${b.id}`, {
                      method: "DELETE",
                    });
                    notify("Banner deleted.", "info");
                    load();
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminContentTab() {
  const { notify } = useStore();
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);

  const [postForm, setPostForm] = useState({
    title: "",
    category: "Lifestyle",
    excerpt: "",
    content: "",
    coverImage: "/images/blog/blog-1.svg",
    authorName: "Habbito Editorial",
  });

  const [testForm, setTestForm] = useState({
    name: "",
    role: "Verified Buyer",
    city: "Dhaka",
    quote: "",
    rating: "5",
  });

  const load = useCallback(async () => {
    const [bRes, tRes] = await Promise.all([
      fetch("/api/admin/blog").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/testimonials").then((r) => (r.ok ? r.json() : null)),
    ]);
    if (bRes?.posts) setPosts(bRes.posts);
    if (tRes?.testimonials) setTestimonials(tRes.testimonials);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
      {/* Blog Manager */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-[var(--primary-color)]" />
          <h2 className="text-lg font-bold">Blog Posts Manager</h2>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/blog", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(postForm),
            });
            if (res.ok) {
              notify("Blog article published!");
              setPostForm({
                title: "",
                category: "Lifestyle",
                excerpt: "",
                content: "",
                coverImage: "/images/blog/blog-1.svg",
                authorName: "Habbito Editorial",
              });
              load();
            } else {
              notify("Please fill all required blog fields.", "error");
            }
          }}
          className="mb-6 space-y-3 rounded-lg bg-[#f8f8f8] p-4"
        >
          <input
            type="text"
            required
            value={postForm.title}
            onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
            placeholder="Article Title *"
            className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={postForm.category}
              onChange={(e) =>
                setPostForm({ ...postForm, category: e.target.value })
              }
              placeholder="Category"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <input
              type="text"
              required
              value={postForm.coverImage}
              onChange={(e) =>
                setPostForm({ ...postForm, coverImage: e.target.value })
              }
              placeholder="/images/blog/blog-1.svg"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
          </div>
          <input
            type="text"
            required
            value={postForm.excerpt}
            onChange={(e) =>
              setPostForm({ ...postForm, excerpt: e.target.value })
            }
            placeholder="Short excerpt *"
            className="h-10 w-full rounded border border-[#e0e0e0] bg-white px-3 text-xs"
          />
          <textarea
            rows={3}
            required
            value={postForm.content}
            onChange={(e) =>
              setPostForm({ ...postForm, content: e.target.value })
            }
            placeholder="Article content *"
            className="w-full rounded border border-[#e0e0e0] bg-white p-3 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded bg-[var(--primary-color)] px-4 py-2 text-xs font-semibold uppercase text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Publish Post
          </button>
        </form>

        <div className="divide-y divide-[#f2f2f2]">
          {posts.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-[#040404]">{p.title}</p>
                <p className="text-xs text-[#686666]">
                  {p.category} · {p.authorName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/blog", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        id: p.id,
                        isPublished: !p.isPublished,
                      }),
                    });
                    load();
                  }}
                  className={`rounded px-2.5 py-1 text-xs font-semibold ${
                    p.isPublished
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  {p.isPublished ? "Published" : "Draft"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/blog?id=${p.id}`, {
                      method: "DELETE",
                    });
                    notify("Article deleted.", "info");
                    load();
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials Manager */}
      <div className="rounded-xl border border-[#ececec] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquareQuote className="h-5 w-5 text-[var(--primary-color)]" />
          <h2 className="text-lg font-bold">Customer Testimonials</h2>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/testimonials", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...testForm,
                rating: Number(testForm.rating),
                sortOrder: testimonials.length + 1,
              }),
            });
            if (res.ok) {
              notify("Testimonial added!");
              setTestForm({
                name: "",
                role: "Verified Buyer",
                city: "Dhaka",
                quote: "",
                rating: "5",
              });
              load();
            } else {
              notify("Please fill all required fields.", "error");
            }
          }}
          className="mb-6 space-y-3 rounded-lg bg-[#f8f8f8] p-4"
        >
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={testForm.name}
              onChange={(e) =>
                setTestForm({ ...testForm, name: e.target.value })
              }
              placeholder="Customer Name *"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <input
              type="text"
              required
              value={testForm.city}
              onChange={(e) =>
                setTestForm({ ...testForm, city: e.target.value })
              }
              placeholder="City"
              className="h-10 rounded border border-[#e0e0e0] bg-white px-3 text-xs"
            />
            <select
              value={testForm.rating}
              onChange={(e) =>
                setTestForm({ ...testForm, rating: e.target.value })
              }
              className="h-10 rounded border border-[#e0e0e0] bg-white px-2 text-xs"
            >
              {[5, 4, 3].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={testForm.quote}
            onChange={(e) =>
              setTestForm({ ...testForm, quote: e.target.value })
            }
            placeholder="Customer feedback quote *"
            className="w-full rounded border border-[#e0e0e0] bg-white p-3 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded bg-[#040404] px-4 py-2 text-xs font-semibold uppercase text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Testimonial
          </button>
        </form>

        <div className="divide-y divide-[#f2f2f2]">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-3 py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-[#040404]">
                  {t.name}{" "}
                  <span className="text-xs font-normal text-[#686666]">
                    ({t.city})
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-[#686666]">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/testimonials?id=${t.id}`, {
                    method: "DELETE",
                  });
                  notify("Testimonial removed.", "info");
                  load();
                }}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
