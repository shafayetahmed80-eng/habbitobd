import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  RotateCcw,
  Truck,
} from "lucide-react";
import { getHomePageData } from "@/lib/store-queries";
import { StorefrontShell } from "@/components/StorefrontShell";
import { HomeHero } from "@/components/home/HomeHero";
import { MotionReveal } from "@/components/home/MotionReveal";
import { EditorialBentoCategories } from "@/components/home/EditorialBentoCategories";
import { PopularProductsSection } from "@/components/home/PopularProductsSection";
import { TrendingCarouselSection } from "@/components/home/TrendingCarouselSection";
import { ExclusiveComboAndCraftSection } from "@/components/home/ExclusiveComboAndCraftSection";
import { FlashDealSection } from "@/components/home/FlashDealSection";
import { ReelsAndShowroomSection } from "@/components/home/ReelsAndShowroomSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import {
  BrandPartnersStrip,
  InlineNewsletterBanner,
} from "@/components/home/BrandAndNewsletterStrips";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const {
    settings,
    categories,
    slides,
    banners,
    products,
    flashSale,
    posts,
    gallery,
    testimonials,
    brands,
  } = await getHomePageData();

  const preset = settings.themeOptions.homePreset || "fashion";
  const presetSurfaceClass =
    preset === "cosmetics"
      ? "bg-[#f7efec]"
      : preset === "wooden"
      ? "bg-[#faf6ef]"
      : preset === "furniture"
      ? "bg-[#f4f5f2]"
      : preset === "grocery"
      ? "bg-[#f3f8f4]"
      : "bg-white";

  return (
    <StorefrontShell isHome>
      <div data-home-preset={preset} className={presetSurfaceClass}>
      {/* 1. HERO: Exclusive Studio Garment Hanger Rack + Kinetic Ticker */}
      <HomeHero
        categories={categories}
        slides={slides}
        banners={banners}
        products={products}
      />

      {/* 2. EDITORIAL BENTO STREETWEAR PILLARS */}
      <MotionReveal>
        <EditorialBentoCategories categories={categories} />
      </MotionReveal>

      {/* 3. CURATED NEW SEASON STREETWEAR LINEUP */}
      <MotionReveal delayMs={60}>
        <PopularProductsSection products={products} />
      </MotionReveal>

      {/* 3B. TRENDING CAROUSEL SLIDER */}
      <MotionReveal delayMs={70}>
        <TrendingCarouselSection products={products} />
      </MotionReveal>

      {/* 4. EXCLUSIVE 100/100 COMBO DROPS + INTERACTIVE GARMENT CRAFT HOTSPOTS */}
      <MotionReveal delayMs={80}>
        <ExclusiveComboAndCraftSection products={products} />
      </MotionReveal>

      {/* 5. FLASH DROP COUNTDOWN & BATCH TRACKER */}
      {flashSale && (
        <MotionReveal delayMs={60}>
          <FlashDealSection flashSale={flashSale} />
        </MotionReveal>
      )}

      {/* 6. @HABBITOCLOTHING VERTICAL REELS + BAHADDARHAT FLAGSHIP OUTLET 01 */}
      <MotionReveal delayMs={80}>
        <ReelsAndShowroomSection products={products} gallery={gallery} />
      </MotionReveal>

      {/* 7. VERIFIED CUSTOMER & MESSENGER REVIEW WALL */}
      <MotionReveal delayMs={60}>
        <TestimonialsSection testimonials={testimonials} />
      </MotionReveal>

      {/* 7B. HABBITO LABELS & BRAND LINEUP STRIP */}
      <BrandPartnersStrip brands={brands} />

      {/* 8. STREETWEAR JOURNAL & FABRIC GUIDES */}
      {posts.length > 0 && (
        <MotionReveal delayMs={60}>
          <section className="py-14 bg-white border-t border-[#ece7dc]">
            <div className="velora-container">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[#576335]">
                    <span className="h-px w-6 bg-[#c99a63]" />
                    <span>06 // HABBITO EDITORIAL</span>
                  </div>
                  <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181a15] sm:text-3xl">
                    FABRIC NOTES &amp;{" "}
                    <span className="font-light italic text-[#576335]">
                      STYLING JOURNAL
                    </span>
                  </h2>
                </div>

                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#576335] hover:underline"
                >
                  <span>Read All Stories</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {posts.slice(0, 3).map((post) => (
                  <article
                    key={post.id}
                    className="group overflow-hidden rounded-2xl border border-[#e7e2d6] bg-[#faf8f4] transition duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block aspect-[16/10] overflow-hidden bg-[#181a15]"
                    >
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <div className="p-5">
                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#576335]">
                        {post.category}
                      </span>
                      <h3 className="mt-1.5 line-clamp-2 text-base font-extrabold leading-snug text-[#181a15] transition group-hover:text-[#576335]">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#62635c]">
                        {post.excerpt}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </MotionReveal>
      )}

      {/* 8B. INLINE INSIDER CLUB NEWSLETTER BANNER */}
      <InlineNewsletterBanner />

      {/* 9. BANGLADESH STREETWEAR TRUST & SERVICE PROMISE BAR */}
      <section className="border-t border-[#e5dfd2] bg-[#faf8f4] py-10">
        <div className="velora-container">
          <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#e0d9ca] bg-white px-6 py-7 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Truck,
                title: "Nationwide Cash on Delivery",
                desc: "পণ্য হাতে পেয়ে চেক করে মূল্য পরিশোধ · Free over ৳2,000",
              },
              {
                icon: MapPin,
                title: "Free Outlet 01 Pickup",
                desc: "Same-day collection at Bahaddarhat, Chattogram",
              },
              {
                icon: RotateCcw,
                title: "7-Day Easy Size Exchange",
                desc: "Hassle-free M, L, XL & XXL fit exchange",
              },
              {
                icon: MessageCircle,
                title: `Direct Support · ${settings.hotline}`,
                desc: "Instant WhatsApp, Messenger & bKash/Nagad assistance",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#576335]/10 text-[#576335]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#181a15]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#62635c]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </div>
    </StorefrontShell>
  );
}
