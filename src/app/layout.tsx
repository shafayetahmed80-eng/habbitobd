import type { Metadata } from "next";
import Script from "next/script";
import { Jost } from "next/font/google";
import "./globals.css";
import { getCategoryTree, getStoreSettings } from "@/lib/store-queries";
import { StoreProvider } from "@/context/StoreContext";

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jost",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  const to = settings.themeOptions;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://habbitobd.com";
  const title =
    to.seoTitle?.trim() || `${settings.brandName} — ${settings.brandTagline}`;
  const description = to.seoDescription?.trim() || settings.footerAbout;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    ...(to.seoKeywords?.trim()
      ? {
          keywords: to.seoKeywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
        }
      : {}),
    openGraph: {
      type: "website",
      siteName: settings.brandName,
      title,
      description,
      url: siteUrl,
      images: [
        {
          url: "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
          width: 1200,
          height: 630,
          alt: `${settings.brandName} — ${settings.brandTagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/habbito/products/habitto-streetwear-shoot-4.jpg"],
    },
    robots: {
      index: to.seoIndex ?? true,
      follow: to.seoIndex ?? true,
    },
    ...(to.faviconUrl?.trim() ? { icons: { icon: to.faviconUrl.trim() } } : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    getCategoryTree(),
  ]);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://habbitobd.com";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: settings.brandName,
    url: siteUrl,
    slogan: settings.brandTagline,
    telephone: settings.hotline,
    email: settings.email,
    image: "/images/habbito/brand/habbito-logo.jpg",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Khaja Road, Khorompara Mor, Bahaddarhat",
      addressLocality: "Chattogram",
      postalCode: "4212",
      addressCountry: "BD",
    },
    openingHours: "Mo-Su 10:30-23:00",
    sameAs: [
      settings.socialLinks?.facebook ||
        "https://www.facebook.com/habbitoclothing/",
      settings.socialLinks?.instagram || "https://www.instagram.com/habbito__",
    ],
  };

  return (
    <html lang="en" className={jost.variable}>
      <body className="min-h-screen bg-white text-[#181a15] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {settings.gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${settings.gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${settings.gaMeasurementId}');`}
            </Script>
          </>
        )}
        <StoreProvider initialSettings={settings} initialCategories={categories}>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
