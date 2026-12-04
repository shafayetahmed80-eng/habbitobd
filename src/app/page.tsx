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
        <MotionReveal delayMs={40}>
          <section className="border-t border-[#1f1b16]/8 bg-white py-16">
            <div className="velora-container">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#576335]">Journal</p>
                  <h2 className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[#1f1b16] sm:text-3xl">
                    Fabric notes and styling guide
                  </h2>
                </div>

                <Link
                  href="/blog"
                  className="inline-flex h-9 items-center gap-1.5 text-xs font-medium text-[#576335] hover:underline"
                >
                  <span>Read all stories</span>
                  <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {posts.slice(0, 3).map((post) => (
                  <article
                    key={post.id}
                    className="group overflow-hidden rounded-2xl border border-[#1f1b16]/8 bg-[#faf8f4] transition-colors duration-150 hover:border-[#1f1b16]/16"
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block aspect-[16/10] overflow-hidden bg-[#161513]"
                    >
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover object-top"
                      />
                    </Link>
                    <div className="p-5">
                      <span className="text-xs font-medium text-[#576335]">
                        {post.category}
                      </span>
                      <h3 className="mt-1.5 line-clamp-2 text-base font-medium leading-snug text-[#1f1b16] transition-colors duration-150 group-hover:text-[#576335]">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5e554a]">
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
      <section className="border-t border-[#1f1b16]/8 bg-[#faf8f4] py-12">
        <div className="velora-container">
          <div className="grid grid-cols-1 gap-6 rounded-2xl border border-[#1f1b16]/8 bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Truck,
                title: "Nationwide cash on delivery",
                desc: "Inspect at your door across Bangladesh · Free over ৳2,000",
              },
              {
                icon: MapPin,
                title: "Free Outlet 01 pickup",
                desc: "Same-day collection at Bahaddarhat, Chattogram",
              },
              {
                icon: RotateCcw,
                title: "7-day size exchange",
                desc: "Simple size swaps across M, L, XL and XXL",
              },
              {
                icon: MessageCircle,
                title: `Direct support · ${settings.hotline}`,
                desc: "WhatsApp, Messenger, bKash and Nagad assistance",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f7f4ee] text-[#5e554a]">
                    <Icon className="h-4 w-4 stroke-[1.5]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-[#1f1b16]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#5e554a]">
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
