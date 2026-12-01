import type { MetadataRoute } from "next";
import { getStoreSettings } from "@/lib/store-queries";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://habbitobd.com";
  const settings = await getStoreSettings();
  const allowIndex = settings.themeOptions.seoIndex ?? true;

  return {
    rules: allowIndex
      ? [
          {
            userAgent: "*",
            allow: "/",
            disallow: ["/admin", "/api/", "/checkout", "/account"],
          },
        ]
      : [
          {
            userAgent: "*",
            disallow: "/",
          },
        ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
