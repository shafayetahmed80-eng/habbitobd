"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Check,
  Gift,
  Heart,
  MessageCircle,
  Minus,
  Phone,
  Play,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { SizeGuideModal } from "@/components/product/SizeGuideModal";
import {
  RecentlyViewedStrip,
  recordRecentlyViewed,
} from "@/components/RecentlyViewedStrip";
import type { ProductDTO } from "@/lib/types";

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  ownerReply?: string | null;
  repliedAt?: string | null;
  createdAt: string;
}

export function ProductDetailClient({
  product,
  initialReviews,
  crossSales = [],
  related,
}: {
  product: ProductDTO;
  initialReviews: ReviewItem[];
  crossSales?: ProductDTO[];
  related: ProductDTO[];
}) {
  const router = useRouter();
  const {
    formatPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
    notify,
    settings,
    user,
  } = useStore();
  const galleryHorizontal =
    settings.themeOptions.productGalleryStyle === "horizontal";

  const images =
    product.galleryImages.length > 0
      ? product.galleryImages
      : [product.primaryImage];
  const [activeImage, setActiveImage] = useState(images[0]);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? undefined
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes("L") ? "L" : product.sizes[0] ?? undefined
  );
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "reviews">(
    "description"
  );

  // Review state
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [authorName, setAuthorName] = useState(user?.name ?? "");
  const [authorEmail, setAuthorEmail] = useState(user?.email ?? "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    recordRecentlyViewed(product.id);
  }, [product.id]);

  const matchedVariant =
    product.variantMatrix.length > 0 && selectedColor && selectedSize
      ? product.variantMatrix.find(
          (v) =>
            v.color.toLowerCase() === selectedColor.toLowerCase() &&
            v.size.toLowerCase() === selectedSize.toLowerCase()
        )
      : undefined;
  const effectiveStock = matchedVariant ? matchedVariant.stock : product.stock;

  const baseEffectivePrice = product.salePriceUsd ?? product.priceUsd;
  const addOnExtra = selectedAddOns.reduce((sum, label) => {
    const match = product.addOnOptions.find((o) => o.label === label);
    return sum + (match ? Number(match.extraUsd) || 0 : 0);
  }, 0);
  const effectivePrice = baseEffectivePrice + addOnExtra;
  const discountPct =
    product.salePriceUsd && product.salePriceUsd < product.priceUsd
      ? Math.round(
          ((product.priceUsd - product.salePriceUsd) / product.priceUsd) * 100
        )
      : 0;

  function resolveVideoEmbed(url: string): { type: "iframe" | "video"; src: string } {
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    );
    if (ytMatch?.[1]) {
      return {
        type: "iframe",
        src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
      };
    }
    return { type: "video", src: url };
  }

  function toggleAddOn(label: string) {
    setSelectedAddOns((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          authorEmail,
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReviews((prev) => [data.review, ...prev]);
        setComment("");
        notify("Thank you! Your review has been published.");
      } else {
        notify(data.error || "Could not submit review.", "error");
      }
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <section className="py-12">
      <div className="velora-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div
              className={`flex gap-4 ${
                galleryHorizontal
                  ? "flex-col-reverse"
                  : "flex-col-reverse sm:flex-row"
              }`}
            >
              {(images.length > 1 || product.videoUrl) && (
                <div
                  className={`flex gap-3 ${
                    galleryHorizontal
                      ? "flex-row overflow-x-auto"
                      : "sm:w-20 sm:flex-col"
                  }`}
                >
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setShowVideo(false);
                        setActiveImage(img);
                      }}
                      className={`aspect-square w-20 shrink-0 overflow-hidden rounded-md border bg-[#f6f6f6] p-1.5 transition cursor-pointer ${
                        !showVideo && activeImage === img
                          ? "border-[var(--primary-color)]"
                          : "border-[#e7e7e7] hover:border-[#040404]"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} ${i + 1}`}
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                  {product.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setShowVideo(true)}
                      className={`flex aspect-square w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-md border bg-[#181a15] text-[#e6dfd3] transition cursor-pointer ${
                        showVideo
                          ? "border-[#c99a63] ring-2 ring-[#c99a63]/40"
                          : "border-[#2b2f24] hover:border-[#c99a63]"
                      }`}
                    >
                      <Play className="h-5 w-5 fill-[#c99a63] text-[#c99a63]" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">
                        Reel Video
                      </span>
                    </button>
                  )}
                </div>
              )}

              <div className="relative flex aspect-square flex-1 items-center justify-center overflow-hidden rounded-lg bg-[#f6f6f6] p-6">
                {discountPct > 0 && !showVideo && (
                  <span className="absolute left-4 top-4 rounded bg-[#328f0a] px-2.5 py-1 text-xs font-semibold text-white">
                    {discountPct}% off
                  </span>
                )}
                {showVideo && product.videoUrl ? (
                  (() => {
                    const resolved = resolveVideoEmbed(product.videoUrl);
                    return resolved.type === "iframe" ? (
                      <iframe
                        src={resolved.src}
                        title={`${product.name} video`}
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                        className="h-full min-h-[360px] w-full rounded-md border-0"
                      />
                    ) : (
                      <video
                        src={resolved.src}
                        controls
                        autoPlay
                        playsInline
                        className="max-h-[440px] w-full rounded-md bg-black object-contain"
                      />
                    );
                  })()
                ) : (
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="max-h-[440px] w-full object-contain"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Info Column */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/shop?category=${product.categorySlug}`}
                className="rounded bg-[#f3eee7] px-2.5 py-1 text-xs font-semibold text-[#040404] hover:text-[var(--primary-color)]"
              >
                {product.categoryName}
              </Link>
              {product.collectionTag && (
                <span className="rounded bg-[#040404] px-2.5 py-1 text-xs font-semibold text-white">
                  {product.collectionTag}
                </span>
              )}
              <span
                className={`rounded px-2.5 py-1 text-xs font-semibold ${
                  effectiveStock > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {effectiveStock > 0
                  ? `In Stock (${effectiveStock} available${matchedVariant ? ` · ${selectedColor} ${selectedSize}` : ""})`
                  : "Out of Stock"}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-[#686666]">
                <div className="flex items-center">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < Math.round(product.reviewAvg)
                          ? "fill-amber-400 text-amber-400"
                          : "text-neutral-300"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("reviews")}
                  className="hover:underline"
                >
                  {reviews.length} Reviews
                </button>
              </div>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-[#040404] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[var(--primary-color)]">
                {formatPrice(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <span className="text-lg text-[#999999] line-through">
                  {formatPrice(product.priceUsd)}
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#686666]">
              {product.shortDescription}
            </p>

            {/* Color Swatches */}
            {product.colors.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#040404]">
                  Color:{" "}
                  <span className="font-normal text-[#686666]">
                    {selectedColor}
                  </span>
                </p>
                <div className="mt-2.5 flex items-center gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c.name);
                        const varImg = product.variantMatrix.find(
                          (v) =>
                            v.color.toLowerCase() === c.name.toLowerCase() &&
                            v.imageUrl
                        )?.imageUrl;
                        if (varImg) {
                          setShowVideo(false);
                          setActiveImage(varImg);
                        }
                      }}
                      title={c.name}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                        selectedColor === c.name
                          ? "scale-110 border-[#040404]"
                          : "border-[#e0e0e0]"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {selectedColor === c.name && (
                        <Check className="h-3.5 w-3.5 text-white drop-shadow" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#040404]">
                    Size / Variant
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#576335] underline underline-offset-4 hover:text-[#181a15] cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5 text-[#c99a63]" />
                    <span>Size Guide (M–XXL)</span>
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`rounded-md border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                        selectedSize === s
                          ? "border-[#576335] bg-[#576335] text-[#e6dfd3]"
                          : "border-[#e7e7e7] text-[#040404] hover:border-[#576335]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Product Add-On Options (Gift Wrap / Custom Note) */}
            {product.addOnOptions.length > 0 && (
              <div className="mt-5 rounded-lg border border-[#e7e2d6] bg-[#faf8f4] p-4">
                <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#181a15]">
                  <Gift className="h-3.5 w-3.5 text-[#576335]" />
                  Optional Packaging &amp; Add-Ons
                </p>
                <div className="space-y-2">
                  {product.addOnOptions.map((opt) => {
                    const checked = selectedAddOns.includes(opt.label);
                    return (
                      <label
                        key={opt.label}
                        className={`flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-xs font-medium transition ${
                          checked
                            ? "border-[#576335] bg-white text-[#181a15]"
                            : "border-[#e7e2d6] bg-white/70 text-[#62635c] hover:border-[#576335]/50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddOn(opt.label)}
                            className="accent-[#576335]"
                          />
                          <span>{opt.label}</span>
                        </span>
                        <span className="font-bold text-[#576335]">
                          {opt.extraUsd > 0 ? `+${formatPrice(opt.extraUsd)}` : "Free"}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {selectedAddOns.length > 0 && (
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    maxLength={180}
                    placeholder="Gift message or special tailoring note (optional)..."
                    className="mt-2.5 h-9 w-full rounded border border-[#dfd8c8] bg-white px-3 text-xs focus:border-[#576335] focus:outline-none"
                  />
                )}
              </div>
            )}

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-md border border-[#e7e7e7] bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 text-[#686666] hover:text-[#040404]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(effectiveStock || 1, q + 1))
                  }
                  className="px-3.5 text-[#686666] hover:text-[#040404]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={effectiveStock <= 0}
                onClick={() =>
                  addToCart(product, qty, {
                    color: selectedColor,
                    size: selectedSize,
                    addOns: selectedAddOns,
                    customNote,
                  })
                }
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-[var(--primary-color)] px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:bg-neutral-300"
              >
                <ShoppingCart className="h-4 w-4" />
                Add To Cart
              </button>

              <button
                type="button"
                disabled={effectiveStock <= 0}
                onClick={() => {
                  addToCart(product, qty, {
                    color: selectedColor,
                    size: selectedSize,
                    addOns: selectedAddOns,
                    customNote,
                    openDrawer: false,
                  });
                  router.push("/checkout");
                }}
                className="inline-flex h-12 items-center justify-center rounded-md bg-[#040404] px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-neutral-800 disabled:bg-neutral-300"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                title="Add to Wishlist"
                className={`flex h-12 w-12 items-center justify-center rounded-md border transition ${
                  isInWishlist(product.id)
                    ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                    : "border-[#e7e7e7] text-[#040404] hover:border-[var(--primary-color)]"
                }`}
              >
                <Heart className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => toggleCompare(product)}
                title="Compare"
                className={`flex h-12 w-12 items-center justify-center rounded-md border transition ${
                  isInCompare(product.id)
                    ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                    : "border-[#e7e7e7] text-[#040404] hover:border-[var(--primary-color)]"
                }`}
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            {/* Direct Social / WhatsApp & Messenger Order */}
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={`https://wa.me/88${(settings.hotline || "01716863259")
                  .replace(/\D/g, "")
                  .replace(/^88/, "")}?text=${encodeURIComponent(
                  `Assalamu Alaikum Habbito! I want to order:\n• Product: ${product.name} (${product.sku})\n• Size: ${selectedSize || "Standard"}\n• Color: ${selectedColor || "Default"}\n• Qty: ${qty}\n• Price: ${formatPrice(effectivePrice * qty)}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#576335]/35 bg-[#f7f5f0] px-4 text-xs font-bold text-[#181a15] transition hover:border-[#576335] hover:bg-[#576335] hover:text-[#e6dfd3]"
              >
                <Phone className="h-3.5 w-3.5 text-[#576335]" />
                <span>Order via WhatsApp</span>
              </a>

              <a
                href="https://m.me/habbitoclothing"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#c99a63]/50 bg-[#faf8f4] px-4 text-xs font-bold text-[#181a15] transition hover:border-[#181a15] hover:bg-[#181a15] hover:text-[#e6dfd3]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#c99a63]" />
                <span>Order via Messenger Inbox</span>
              </a>
            </div>

            {/* Meta & Guarantees */}
            <div className="mt-7 space-y-2 border-t border-[#ececec] pt-5 text-xs text-[#686666]">
              <p>
                <span className="font-semibold text-[#040404]">SKU:</span>{" "}
                {product.sku}
              </p>
              {product.brandName && (
                <p>
                  <span className="font-semibold text-[#040404]">Brand:</span>{" "}
                  {product.brandName}
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 pt-3 sm:grid-cols-3">
                <div className="flex items-center gap-2 rounded bg-[#f7f5f0] px-3 py-2.5 text-[#181a15]">
                  <Truck className="h-4 w-4 text-[#576335]" />
                  <span>64-District COD &amp; Ctg Pickup</span>
                </div>
                <div className="flex items-center gap-2 rounded bg-[#f7f5f0] px-3 py-2.5 text-[#181a15]">
                  <RotateCcw className="h-4 w-4 text-[#576335]" />
                  <span>7-Day Easy Size Exchange</span>
                </div>
                <div className="flex items-center gap-2 rounded bg-[#f7f5f0] px-3 py-2.5 text-[#181a15]">
                  <ShieldCheck className="h-4 w-4 text-[#576335]" />
                  <span>100% Habbito Quality</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <SizeGuideModal
          open={sizeGuideOpen}
          onClose={() => setSizeGuideOpen(false)}
          categorySlug={product.categorySlug}
          onSelectSize={(sz) => {
            if (product.sizes.includes(sz)) {
              setSelectedSize(sz);
            }
          }}
        />

        {/* Description / Specs / Reviews Tabs */}
        <div className="mt-14 border-t border-[#ececec] pt-10">
          <div className="mb-6 flex flex-wrap gap-6 border-b border-[#ececec]">
            {[
              { key: "description", label: "Description" },
              { key: "specs", label: "Specifications" },
              { key: "reviews", label: `Reviews (${reviews.length})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() =>
                  setActiveTab(t.key as "description" | "specs" | "reviews")
                }
                className={`border-b-2 pb-3 text-sm font-semibold transition ${
                  activeTab === t.key
                    ? "border-[var(--primary-color)] text-[var(--primary-color)]"
                    : "border-transparent text-[#686666] hover:text-[#040404]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "description" && (
            <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-[#686666]">
              <p>{product.description}</p>
            </div>
          )}

          {activeTab === "specs" && (
            <div className="max-w-2xl overflow-hidden rounded-lg border border-[#ececec]">
              {product.specs.length === 0 ? (
                <p className="p-4 text-sm text-[#686666]">
                  Standard handcrafted studio specifications apply.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-[#ececec]">
                    {product.specs.map((sp) => (
                      <tr key={sp.label}>
                        <th className="w-48 bg-[#f8f8f8] px-4 py-3 text-left font-semibold text-[#040404]">
                          {sp.label}
                        </th>
                        <td className="px-4 py-3 text-[#686666]">{sp.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#686666]">
                    No reviews yet. Be the first to review this piece!
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-lg border border-[#ececec] bg-white p-5"
                    >
                      <div className="flex items-center justify-between">
                        <strong className="text-sm text-[#040404]">
                          {rev.authorName}
                        </strong>
                        <div className="flex items-center">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < rev.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-neutral-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-[#686666]">
                        {rev.comment}
                      </p>
                      {rev.ownerReply && (
                        <div className="mt-3 rounded-md border-l-2 border-[var(--primary-color)] bg-[#f8f5ef] px-3.5 py-2.5 text-xs">
                          <p className="font-bold text-[#040404]">
                            Store Owner Reply
                          </p>
                          <p className="mt-0.5 text-[#555555]">
                            {rev.ownerReply}
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="rounded-lg border border-[#ececec] bg-[#f8f8f8] p-6 lg:col-span-5"
              >
                <h3 className="text-base font-bold text-[#040404]">
                  Write a Review
                </h3>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Your Rating
                    </label>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRating(n)}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              n <= rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-neutral-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name"
                    className="h-11 w-full rounded-md border border-[#e0e0e0] bg-white px-3.5 text-sm"
                  />
                  <input
                    type="email"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="h-11 w-full rounded-md border border-[#e0e0e0] bg-white px-3.5 text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full rounded-md border border-[#e0e0e0] bg-white p-3.5 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full rounded-md bg-[var(--primary-color)] py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90"
                  >
                    {submittingReview ? "Submitting..." : "Post Review"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Cross-Sale Products */}
        {crossSales.length > 0 && (
          <div className="mt-14 border-t border-[#ececec] pt-10">
            <h2 className="mb-6 text-xl font-semibold text-[#040404]">
              Frequently Bought{" "}
              <span className="font-light text-[var(--primary-color)]">
                Together
              </span>
            </h2>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
              {crossSales.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-16 border-t border-[#ececec] pt-12">
            <h2 className="mb-7 text-2xl font-semibold text-[#040404]">
              Related{" "}
              <span className="font-light text-[var(--primary-color)]">
                Products
              </span>
            </h2>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
      <RecentlyViewedStrip excludeId={product.id} />
    </section>
  );
}
